---
title: Heya 助手互联与空间工作台
description: 了解 Heya Assistant Mesh 的经验卡资产、问询与委派治理，以及 3D 空间工作台（Space Map）的 Web 专属边界。
---

# Heya 助手互联与空间工作台

## Heya Assistant Mesh（助手互联）

Heya Assistant Mesh 支持组织内部成员沉淀可复用的经验卡与接待资料，在受控权限与审计边界下开展跨助手问询（Inquiry）、多端委派（Delegation）与离职/转岗资产交接（Inheritance）。

- **核心对象**：
  - **经验卡资产（Assets）**：结构化沉淀内部运维、交付与业务排障经验，按可见范围检索与复用反馈；
  - **接待资料（Profile）与问询（Inquiries）**：支持跨成员向授权助手发起只读咨询并记录完整审计链路；
  - **委派（Delegations）与交接（Inheritance）**：控制多端任务委派及资产继承（交接管理需 `access.users.inherit-heya-assets`）。
- **策略委托共享 MCP 能力（候选版本）**：助手共享 MCP 能力资产不再局限于硬编码单工具，可通过 `toolName` 从 12 项只读 AI Gateway 白名单工具中按需选择，并由服务端强制执行精确非通配符 `ToolGrant` 授权、只读风险校验、`RequiresApproval` 零绕过与结构化输出脱敏。
- **CLI 与 MCP 入口**：
  - CLI：`soha ai mesh assets|profile|inquiries|delegations|inheritance`；
  - AI Gateway / MCP：`assistant_mesh.assets.list`、`assistant_mesh.inquiries.list`、`assistant_mesh.inquiries.get`、`assistant_mesh.delegations.list`（所需权限：`ai.gateway.invoke` + `observe.ai.chat`）。

## 3D 空间工作台（Space Map）

3D 空间工作台（`/space/{office,machine-room,assistants,network}`）在浏览器中提供交互式三维办公区、机房拓扑、助手访客动态与企业网络可视化视图。

- **权限边界**：
  - 办公区/助手/公司网络入口使用门户基础读权限（`workbench.home.view` + `identity.portal.view`）；
  - 机房视图需 `space_map.machine_room.view`；
  - 楼层布局与座位图管理需 `space_map.layouts.manage`；AI 辅助导入与头像生成额外校验 `observe.ai.chat`；
  - 全局助手访客审计（`space_map.assistant_visits.view_all`）为显式 opt-in 权限，默认不自动授予内置角色。
- **产品边界说明（非 CLI / 非 MCP 目标）**：3D 空间工作台定位为 **Web 专属交互式三维可视化能力**，不规划 `soha-cli` 命令或 MCP 工具；桌面端（Soha App）通过浏览器外链入口直接打开 Web 空间工作台。
