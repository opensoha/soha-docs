# Soha 市场

Soha 市场用于发现和安装扩展资产。它的目标不是把任意第三方代码注入 `soha` core 进程，而是用声明式 manifest、外部进程和受控 API 把 Skills、MCP presets、Connectors、AI provider adapters、Agent profiles 和 Gateway policy packs 装配进控制平面。

## 插件类型

- `skill`：AI 工作流、操作契约、guardrails、capability refs。
- `mcp-preset`：MCP server、tool、resource、prompt 的装配定义。
- `connector`：飞书、企微、GitLab、Jira、Slack、PagerDuty、Sentry 等外部系统接入。
- `ai-provider-adapter`：OpenAI-compatible、Anthropic、Gemini、OpenRouter、本地模型网关或企业内部模型网关。
- `agent-profile`：Agent Runtime provider、toolset、skill binding 模板。
- `gateway-policy-pack`：可复用的 access policy、approval rule、redaction policy、rate / budget preset。

## 标准扩展面

可执行插件可以声明五个封闭基础设施槽位中的一个或多个：`storage.driver`、`ai.auth-provider`、`observe.signal-provider`、`identity.credential-broker` 和 `network.proxy-engine`。`capabilities.mcpPresets`、`capabilities.skills`、`capabilities.dshHooks` 和 `assets.dshHooks` 下的声明式 AI 贡献会桥接到 AI Workbench 与 DSH 扩展记录。

面向桌面的插件使用 `bundleMode: "dynamic"` 提供已验证的热挂载 Web UI 和描述文件，或使用 `bundleMode: "packaged"` 提供企业签名的 `soha-app` 自定义包。相关契约已冻结；桌面宿主运行时执行属于桌面双轨发布。

## Core 侧职责

Soha core 负责：

- 插件 marketplace metadata 查询。
- 安装记录、版本、enabled / disabled 状态。
- manifest 快照、checksum / signature 校验状态。
- 声明权限、secret 引用和已安装 assets。
- RBAC、tool grants、access policies、skill bindings、approval、audit、secret management。

插件负责声明自己需要什么，不负责授予自己权限。

## API 面

插件 MVP 使用公开 API：

```text
GET    /api/v1/plugins/marketplace
GET    /api/v1/plugins/marketplace/{pluginID}
GET    /api/v1/plugins/installed
GET    /api/v1/plugins/updates
POST   /api/v1/plugins/repository/refs
POST   /api/v1/plugins/repository/preview
POST   /api/v1/plugins/repository/install
GET    /api/v1/plugins/{pluginID}
GET    /api/v1/plugins/{pluginID}/manifest
POST   /api/v1/plugins/install
POST   /api/v1/plugins/{pluginID}/enable
POST   /api/v1/plugins/{pluginID}/disable
POST   /api/v1/plugins/{pluginID}/upgrade
POST   /api/v1/plugins/{pluginID}/repository/upgrade
POST   /api/v1/plugins/{pluginID}/repository/rollback
PUT    /api/v1/plugins/{pluginID}/config
POST   /api/v1/plugins/{pluginID}/actions
DELETE /api/v1/plugins/{pluginID}
```

## 继续阅读

- [插件槽位与 DSH 桥接](./plugin-slots-and-dsh.md)
- [构建插件](./plugin-development.md)
- [安装插件](./installing-plugins.md)
- [从仓库安装](./installing-from-repositories.md)
- [受控插件来源](./controlled-plugin-sources.md)
- [发布插件仓库](./publishing-plugin-repositories.md)
- [插件权限模型](./plugin-permissions.md)
- [API 与 Contracts](../api/contracts.md)
