# 插件槽位与 DSH 桥接

Soha 插件可以通过一组封闭的五个标准槽位扩展基础设施。manifest 声明它希望提供的槽位；由 Core 决定槽位是否可用，并执行运行时边界。声明槽位不等于获得访问权限。

## 标准基础设施槽位

`capabilities.slots[]` 只接受以下值：

| 槽位 | 基础设施面 | Go SDK 注册方法 | 流方向 |
| --- | --- | --- | --- |
| `storage.driver` | 对象存储驱动 | `RegisterStorageDriver` | 读写 |
| `ai.auth-provider` | AI 供应商认证 | `RegisterAIAuthProvider` | 读写 |
| `observe.signal-provider` | 可观测信号提供方 | `RegisterObserveSignalProvider` | 写 |
| `identity.credential-broker` | 身份凭据代理 | `RegisterIdentityCredentialBroker` | 仅元数据 |
| `network.proxy-engine` | 网络代理引擎 | `RegisterNetworkProxyEngine` | 读写 |

数组元素必须唯一。manifest Schema 会拒绝集合之外的值。Template v2 还要求 `capabilities.slots` 存在时至少包含一项；纯声明式插件可以省略该字段。

```json
{
  "capabilities": {
    "slots": ["storage.driver", "network.proxy-engine"]
  }
}
```

对于可执行插件，发布制品还必须携带宿主用于该槽位的组件协议。在开始服务前，在插件进程中注册槽位实现。宿主仍会检查请求信封、当前授权、插件身份和活动版本。

## DSH 能力桥接

声明式 AI 贡献会在安装和激活时桥接到扩展注册表。Soha 将它们投影为 AI Workbench 与 DSH 可发现的扩展记录：

| manifest 贡献 | 扩展点 |
| --- | --- |
| `capabilities.mcpPresets` | `ai.mcpPresets` |
| `capabilities.skills` | `ai.skillPacks` |
| `capabilities.dshHooks` | `ai.dshHooks` |
| `assets.dshHooks` | `ai.dshHooks` |

桥接按扩展点和贡献 ID 去重。它让声明的资产可被发现，但不会绕过激活、RBAC、tool grants、策略或审批检查。已安装但停用的插件仍不会对 workbench 可用。

```json
{
  "capabilities": {
    "slots": ["storage.driver"],
    "skills": ["example.skills"],
    "mcpPresets": ["example.mcp"],
    "dshHooks": ["example.activate"]
  },
  "assets": {
    "dshHooks": ["example.legacy-activate"]
  }
}
```

Template v2 作者 manifest 使用顶层 `skills`、`mcpPresets`、`dshHooks` 和 `extensions`，同时保留 `assets` 和 `extensionPoints` 兼容字段。上面的 Core 桥接读取 `capabilities` 与 `assets` 字段；发布前要用 Core 插件 Schema 校验生成的发布 manifest。

## 桌面打包模式

面向桌面的插件声明两种打包模式之一。存在顶层 `bundleMode` 时，`runtime.bundleMode` 和 `components.desktop.bundleMode` 必须与其一致。

| 模式 | 交付方式 | 重新打包 |
| --- | --- | --- |
| `dynamic` | 从已验证发布中热挂载轻量 Web UI 和桌面描述文件。 | 无需重新打包 `soha-app`。 |
| `packaged` | 为目标桌面平台构建签名的企业自定义包。 | 需要企业 `soha-app` 打包流水线。 |

```json
{
  "bundleMode": "dynamic",
  "runtime": { "mode": "executable-package-v1", "bundleMode": "dynamic" },
  "components": {
    "desktop": { "bundleMode": "dynamic", "targets": ["macos", "windows", "linux"] }
  }
}
```

两种模式的 manifest 和模板契约现已冻结。桌面宿主的运行时执行，包括已验证的热挂载和打包制品校验，会在桌面双轨发布中落地。不要把 manifest 声明本身当作某个桌面构建已经执行该模式的证明。

## 继续阅读

- [构建插件](./plugin-development.md)
- [从仓库安装](./installing-from-repositories.md)
- [插件权限模型](./plugin-permissions.md)
