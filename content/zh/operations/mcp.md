# MCP

## 定位

MCP 不会直接放入 HTTP 处理器或 Kubernetes 资源服务内部。`soha` 在基础设施层与集成边界预留 MCP，以便在不绕过鉴权、审计和请求追踪的前提下接入外部工具。

## 当前扩展点

- 基础设施层：`internal/infrastructure/mcp`（保留适配器注册表供 Copilot 数据源校验与展示）
- 治理应用层：`internal/application/aigateway`（统一承载 RBAC、ToolGrant、AccessPolicy 与审批流）
- API 入口：`GET /api/v1/ai-gateway/capabilities` 与 `/api/v1/ai-gateway/mcp`（旧版静态 `GET /api/v1/mcp/capabilities` 已从 Core 运行时移除，仅在 OpenAPI `0.2.x` 中保留 `deprecated: true` 墓碑）

## 注册模型

1. 在 MCP 注册表中定义适配器元数据
2. 通过集成服务暴露适配器能力
3. 将调用统一路由经过访问权限校验与审计记录
4. 将每个适配器的凭据与权限边界同集群凭据保持隔离

## 隔离规则

- MCP 适配器不得直接读取原始请求头
- 由 API 中间件统一提供身份主体与请求上下文
- 访问控制服务必须在调用前评估适配器的权限作用域
- 审计服务统一记录适配器的调用情况与拒绝决策
- 适配器配置必须与 Kubernetes `kubeconfig` 元数据分开保存

## 文档规范要求

每新增一个 MCP 适配器，都应补充以下说明：

- 能力名称与作用域
- 所需凭据或外部端点
- 授权边界
- 输出的审计字段
- 失败与超时行为

## AI Gateway 运行时 MCP 能力面与官方 Skills

- **运行时能力规模与角色化编排（候选 Skills `0.1.5` / 能力目录 `0.1.2`）**：AI Gateway MCP 当前注册 198 个 `stable-runtime` 运行时工具（外加 2 个预留命名空间，活跃目录已清空过期 `baseline-approved` 规划项）、28 个官方 Skill、9 个角色化 MCP Preset 与 9 个 Agent Profile，覆盖 Kubernetes（含 TLS 证书与只读 FinOps）、Delivery、Docker、Virtualization、Network Access（VPN/终端入网与联动/受管代理）、Workspace App Hosting（发布与治理）、签名插件管理（`plugin-administration`）、控制面加密备份（`platform-backup-operator`）、门户待办与 Heya Assistant Mesh。
- **内置 MCP Presets（9）**：`k8s-readonly`、`cloud-governance`、`local-runtime-diagnosis`、`local-environment-provisioning`、`network-access-readonly`、`platform-readonly-governance`、`platform-ops`、`delivery-engineer`、`ai-knowledge-ops`。
- **内置 Agent Profiles（9）**：`k8s-sre-readonly`、`cloud-governance-admin`、`local-agent-runtime`、`local-environment-provisioner`、`network-access-readonly`、`platform-readonly-governance`、`platform-ops-operator`、`delivery-engineer`、`ai-knowledge-ops`。
- **权限与审批门禁**：所有运行时工具与官方 Skill 均绑定 `contracts/auth/permission-catalog.json` 中的活跃（`active`）可分配权限键；插件安装/启停/升级/回滚、App Hosting 审批/停用恢复、控制面备份创建、TLS 证书重试及各类运行取消操作均默认启用 `requiresApproval: true`。
- **范围边界**：3D 空间工作台（`/space`）明确为 Web 专属可视化工作台，不暴露 MCP 工具。
