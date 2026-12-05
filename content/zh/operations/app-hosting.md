---
title: 工作区应用托管
description: 使用 Soha Workspace App Hosting 发布、审批、回滚与治理静态站点及 Node/Python 动态应用。
---

# 工作区应用托管（Workspace App Hosting）

Workspace App Hosting 为组织成员提供固定 HTTPS 子域名与企业 SSO 保护下的自助应用发布通道，适用于内部看板、统计报表和轻量交互工具；正式 CI/CD 生产发布仍归属持续交付工作台（Delivery Workbench）。

## 支持的应用形态

- **静态站点（`static`）**：直接打包构建产物目录（如 `dist/`、`build/`、`out/`，根目录含 `index.html`），并可按需开启 SPA 路由回退（`--spa`）。静态文件托管于受控对象存储，不可在运行时写入本地磁盘。
- **动态应用（`dynamic`）**：根目录提供 `soha-host.json`，声明 `template`（`node` 或 `python`）与 `database`（布尔值，启用时按需指定 `schemaVersion: 1 | 2`）。
  - Node 模板要求根目录含 `server.js`、`package.json`、`package-lock.json`；
  - Python 模板要求根目录含 `app.py`、`requirements.txt`；
  - 动态容器须监听 `PORT=8080` 并提供只读 `GET /healthz`，持久业务状态写入托管 `DATABASE_URL`，不得依赖易失本地文件。

## 可见性与审批治理

- 新建应用默认可见范围为 `private`（仅本人可见），按需调整为 `selected`（指定部门或成员）或 `organization`（全组织可见）。
- 当平台可见性策略设为 `require_approval` 时，申请 `organization` 可见会生成待审批记录（`pendingVisibilityApproval`），在管理员审批通过前仍保持原有可见范围；当策略设为 `disabled` 时拒绝全组织公开。
- 管理员可在内网工作台执行停用（suspend）、恢复（unsuspend）、所有权移交（transfer）、可见性审批、查看构建日志与运行时用量。

## 权限边界

| 能力 | 所需活跃权限 |
| --- | --- |
| 查看本人/有权限的托管应用、版本与日志 | `apphosting.apps.view` |
| 创建、部署、修改可见性/协作者、上下线、回滚 | `apphosting.apps.publish` |
| 查看全局应用台账、可见性审批与管理员设置 | `apphosting.admin.view` |
| 审批可见性、停用/恢复应用、移交所有权、更新治理设置 | `apphosting.admin.manage` |

## CLI 与 AI Gateway / MCP 入口

- **命令行（`soha host`）**：
  - 发布与日常维护：`soha host deploy <dir>`、`soha host list|get|visibility|maintainers|offline|online|revisions|rollback|delete`；
  - 运维治理：`soha host settings`、`soha host approvals list|approve|reject`、`soha host suspend|unsuspend|transfer|logs|runtime-usage|portal`。
- **AI Gateway / MCP（Skill：`app-hosting-publisher`）**：
  - 覆盖 18 个运行时工具（`apphosting.apps.*`、`apphosting.audience.search`、`apphosting.workspace.publish`、`apphosting.approvals.{list,decide}`、`apphosting.apps.{suspend,unsuspend}`、`apphosting.revisions.logs.read`、`apphosting.runtime_usage.read`）。
  - 其中审批决策与管理员停用/恢复工具默认启用 `requiresApproval: true` 审批拦截；大体积二进制包上传由本地 `soha host deploy` 流式完成，避免将静态构建内容读入模型上下文。
