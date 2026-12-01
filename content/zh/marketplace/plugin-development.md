# 构建插件

Soha 提供两套官方 SDK 和六种工程形态的作者模板。Go SDK 用于子进程基础设施槽位，UI SDK 用于沙箱 Web 扩展，Template v2 用于生成一致的发布 manifest 和签名流程。

## 官方双 SDK

### Go SDK

Go SDK 是面向 Go 1.27.4 的独立、仅依赖标准库模块：

```go
import sdk "github.com/opensoha/soha/plugin-sdk/go"
```

它通过私有子进程传输，为一个 supervisor 会话实现 `soha.plugin-rpc/v1`。supervisor 启动已验证的可执行文件，通过子进程私有 stdin 管道写入新的 bootstrap，然后通过以下一种传输连接：

- 位于归属私有目录、权限为 `0700` 的 Unix socket。
- 监听字面回环地址并固定 TLS 1.3 的 TCP。

握手会校验启动密钥、插件 ID、版本、主协议版本以及精确的槽位和能力集合。握手完成前不会接受任何 action。

最小 action server 如下：

```go
package main

import (
    "context"
    "encoding/json"
    "io"
    "log"
    "os"
    "os/signal"
    "syscall"

    sdk "github.com/opensoha/soha/plugin-sdk/go"
)

func main() {
    ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
    defer stop()

    server, err := sdk.NewServer(sdk.ServerOptions{
        Identity: sdk.Identity{
            PluginID: "example.echo", Version: "1.0.0",
            ProtocolMajor: sdk.ProtocolMajor, Capabilities: []string{"echo"},
        },
    })
    if err != nil {
        log.Fatal(err)
    }
    err = server.RegisterAction("echo", func(_ context.Context, meta json.RawMessage, body io.ReadWriter) (json.RawMessage, error) {
        _, err := io.Copy(body, body)
        return meta, err
    })
    if err != nil {
        log.Fatal(err)
    }
    if err := server.Serve(ctx, os.Stdin); err != nil {
        log.Fatal(err)
    }
}
```

使用 `Ping` 或 `HealthCheck` 检查存活进程。使用 `Open` 发起调用；双向 action 需要并发读写，并在最后一个请求字节后调用 `CloseSend`。关闭未完成的调用会发出取消信号。默认调用截止时间为五分钟；调用方提供的截止时间上限为 24 小时。

`Client.Drain` 执行有序退出：关闭准入，等待活动 handler 返回，并在 drain 期间保持流式响应可读。超时的 drain 可以再次等待。如果 handler 不响应取消，supervisor 负责回收和强制终止进程。

线格式为四字节大端 JSON 长度，后接一个 JSON 对象。帧上限为 96 KiB，流分块上限为 32 KiB，元数据上限为 64 KiB，每个会话最多 64 个活动流。稳定的公开错误码会保留；任意 handler 错误和 panic 会转为 `action_failed`。

把选定的槽位常量加入 `Identity.Slots`，并且只注册实际提供的槽位实现：

| 槽位 | 注册方法 |
| --- | --- |
| `storage.driver` | `RegisterStorageDriver` |
| `ai.auth-provider` | `RegisterAIAuthProvider` |
| `observe.signal-provider` | `RegisterObserveSignalProvider` |
| `identity.credential-broker` | `RegisterIdentityCredentialBroker` |
| `network.proxy-engine` | `RegisterNetworkProxyEngine` |

测试使用 `sdktest.Start(t.Context(), server, expectedIdentity)`。它通过内存双工连接执行生产握手、分发、分帧、流控和生命周期。用 `t.Cleanup` 注册 `harness.Close`，调用 `Client.Drain`，并读取 `Done` 断言优雅退出。

槽位契约和 manifest 声明见[插件槽位与 DSH 桥接](./plugin-slots-and-dsh.md)。

### UI SDK

`@opensoha/plugin-ui-sdk` 把静态插件页面连接到 Web 或 Wails 宿主。它没有运行时依赖，Template v2 固定使用 `0.1.0-rc.1`。

宿主必须为每个已验证发布和每次激活创建新的 iframe，且属性必须精确为：

```html
<iframe sandbox="allow-scripts"></iframe>
```

绝不能添加 `allow-same-origin`。插件文档运行在不透明来源中，宿主会拒绝其他 sandbox 集合。

宿主侧：

```js
import { preparePluginFrame, attachPluginFrame, buildHostPluginContext } from "@opensoha/plugin-ui-sdk";

const activation = preparePluginFrame(verifiedEntryURL);
const hostContext = buildHostPluginContext({
  theme: resolvedMode,
  ...topBarPreferences,
  css: getComputedStyle(document.documentElement),
});
const bridge = attachPluginFrame({
  frame,
  documentNonce: activation.documentNonce,
  pluginId: "example.panel",
  version: "1.0.0",
  context: hostContext,
  actions: ["demo.ping"],
  getActiveVersion: () => activeVersion,
  invoke: async (actionId, payload, signal) => hostBridge.invoke(actionId, payload, signal),
});
```

`preparePluginFrame` 返回激活 URL 和 64 字符小写十六进制 `documentNonce`。直接加载已验证入口，不得重定向；激活密钥保留在 URL fragment 中。`attachPluginFrame` 绑定精确的子窗口、不透明来源、document nonce、challenge 和新的 `MessageChannel`。后续加载会关闭之前的绑定。停用、升级或卸载插件时显式释放 bridge。

用解析后的明暗模式和顶栏偏好生成新的 `buildHostPluginContext` 快照。任一输入变化时调用 `bridge.updateContext`；插件保持挂载期间，语言、palette、圆角和协商的 `--soha-*` token 会持续同步。

插件页面：

```js
import { connectPlugin } from "@opensoha/plugin-ui-sdk";

const bridge = connectPlugin({
  pluginId: "example.panel",
  version: "1.0.0",
  autoApplyTheme: true,
  onContext(context) {
    document.documentElement.lang = context.locale;
  },
});

const result = await bridge.invokePluginAction("demo.ping", { value: 1 });
```

第一次 `onContext` 回调表示就绪。主题、语言、调色板和 token 更新通过文档持有的端口到达。`applyPluginTheme` 设置 `data-soha-theme`、`data-soha-locale`、`color-scheme`、协商后的 `--soha-*` 自定义属性及派生调色板值。支持的语言为 `en-US` 和 `zh-CN`；主题为 light 和 dark。

`invokePluginAction` 受 RBAC 控制。宿主在执行时检查用户当前授权、插件身份、活动版本、允许的 action 和请求编号。错误使用稳定错误码：

`action_denied`、`action_failed`、`stale_version`、`busy`、`invalid_payload`、`request_timeout`、`channel_closed` 和 `channel_not_ready`。

错误带有 `isStaleVersion` 时，请用户重新打开插件，让宿主加载并认证活动发布。

## 六态 Template v2

使用 CLI 生成独立的 Template v2 作者仓库：

```bash
soha plugin init \
  --id example.my-plugin \
  --mode fullstack \
  --slot storage.driver \
  --name 'My Soha Plugin' \
  --publisher example \
  --version 0.1.0 \
  --dir ./my-plugin
```

`--variant` 是 `--mode` 的别名，位置参数目标目录是 `--dir` 的别名。如果从[模板仓库](https://github.com/opensoha/soha-plugin-template)开始，`python3 plugin.py init ./my-plugin --variant fullstack --slot storage.driver --id example.my-plugin --name 'My Soha Plugin' --publisher example --version 0.1.0` 会生成相同的作者目录，无需 CLI。

| 形态 | 内容 | 工具链 |
| --- | --- | --- |
| `manifest-only` | 顶层 `skills`、`mcpPresets`、`dshHooks`、`extensions`；无可执行组件 | Schema 测试使用 Node.js 22+ |
| `backend-only` | 带 `configSchema` 和 `capabilities.slots[]` 的 Go 子进程 starter | Go 1.27.4+ |
| `web-only` | 使用 `@opensoha/plugin-ui-sdk` 的沙箱 iframe UI | Node.js 22+ 和 npm |
| `fullstack` | 同一签名发布中的 Backend、Web 和槽位声明 | Go 与 Node.js/npm |
| `app-dynamic` | `bundleMode: "dynamic"`，热挂载 Web UI 和桌面描述文件 | Node.js 22+ 和 npm |
| `app-bundled` | `bundleMode: "packaged"`，原生桌面脚手架和三目标清单 | Node.js 22+ 和原生构建器 |

旧形态名称继续可用：`manifest` 映射到 `manifest-only`，`go` 映射到 `backend-only`，`web` 映射到 `web-only`，`go+web` 映射到 `fullstack`。`--mode` 是 `--variant` 的别名。

可选 `--slot` 接受五个标准槽位。含后端的形态默认使用 `storage.driver`。脚手架会把槽位映射到对应子进程协议和 `x-soha-test-connection-action`，不再预设对象存储。

构建生成的组件：

```bash
(cd backend && GOWORK=off go mod tidy)
(cd web && npm install --ignore-scripts)
python3 plugin.py build --platform linux/amd64 --platform linux/arm64
```

Go 构建使用 `GOWORK=off`，禁用 CGO 和 VCS stamping，并注入根 manifest 的 ID 和版本。Web 归档根目录有 `index.html`，且只包含公开资产。桌面形态还会构建确定性的发布归档：

```bash
python3 plugin.py build \
  --desktop-platform macos/arm64 \
  --desktop-platform windows/amd64 \
  --desktop-platform linux/amd64
```

## 签名并验证发布

先构建。构建会把 SHA-256 摘要和字节长度写入根 manifest，并把确切字节放入 `release/`。提交最终 manifest 和作者源码，再把发布标签指向该提交。

先校验 manifest，再一次性生成 Ed25519 密钥。私钥必须放在作者仓库和发布目录之外：

```bash
soha plugin verify --manifest plugin.manifest.json
soha plugin sign --generate-key --out-dir ../soha-plugin-keys
```

密钥命令会写入权限为 `0600` 的私钥、候选公钥 `soha-plugin-publisher.pem` 及其 base64 形式。在干净工作树中对当前提交签名并验证：

```bash
repository=https://git.example.com/owner/repository
commit=$(git rev-parse HEAD)
soha plugin sign --manifest plugin.manifest.json --assets-dir release \
  --repository "$repository" --commit "$commit" \
  --private-key ../soha-plugin-keys/soha-plugin-signing-key.pem \
  --out-dir release
soha plugin verify --manifest plugin.manifest.json --assets-dir release \
  --public-key ../soha-plugin-keys/soha-plugin-publisher.pem
```

验证器使用从下载渠道之外另行提供的受信公钥。它校验确切声明字节，并核对签名中的仓库、提交、插件 ID、版本、清单原始字节摘要和完整组件清单是否与固定检出相符。随后验证每个声明制品的字节。可以用 `--assets-dir` 从其他下载目录验证。

把声明的制品、签名输出和发布者公钥附加到该标签对应的发布记录：

- `soha-plugin-attestation.json`
- `soha-plugin-attestation.sig`（64 字节原始签名）
- `soha-plugin-publisher.pem`（用于信任确认的候选公钥）

Template v2 还提供等价的 Python 命令（`python3 plugin.py verify`、`python3 plugin.py sign` 和 `python3 plugin.py verify --trusted-key`），供直接从模板仓库工作的作者使用。模板提供 GitHub Actions、Gitea Actions 和 GitLab CI 发布模板。将 `SOHA_PLUGIN_PRIVATE_KEY` 和 `SOHA_PLUGIN_PUBLIC_KEY` 配置为受保护密钥。平台无法推导规范的小写 HTTPS 地址时，设置 `SOHA_REPOSITORY_URL`。每个工作流都要求重建结果与已提交 manifest 逐字节一致，然后对 tag 提交签名。

## 统一 CLI 面

CLI 作者命令面如下：

| 命令 | 用途 |
| --- | --- |
| `soha plugin init` | 生成六种 Template v2 形态之一，并为含后端的形态选择标准槽位 |
| `soha plugin verify` | 校验 manifest 和发布制品清单；提供 `--public-key` 时验证离线 Ed25519 声明 |
| `soha plugin sign` | 生成 Ed25519 发布者密钥，或不连接 Soha 对已构建、已提交发布签名 |

使用 `soha plugin init --help`、`soha plugin sign --help` 或 `soha plugin verify --help` 查看当前 CLI 构建的确切参数。`--json` 可输出机器可读的 init、sign 或 verify 结果。这些命令是离线作者操作；安装、启用和升级仍是独立的服务端授权操作。

## 继续阅读

- [发布插件仓库](./publishing-plugin-repositories.md)
- [受控插件来源](./controlled-plugin-sources.md)
- [插件权限模型](./plugin-permissions.md)
