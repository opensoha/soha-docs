---
title: 控制面加密备份与门户待办
description: 配置与执行 Soha 控制面 AES-256-GCM 定时/手动加密备份与原子恢复，以及使用五域统一门户待办和首登清单。
---

# 控制面加密备份与门户待办

Soha 提供内置控制面加密备份恢复能力与五域统一门户待办收件箱，帮助管理员保障控制面数据安全并在统一入口处理审批与首登引导。

## 控制面加密备份与恢复

- **加密与存储**：备份归档采用 AES-256-GCM 加密，支持按计划（Cron）自动执行或由管理员手动触发，归档可写入本地路径或兼容对象存储（S3/MinIO 等）。
- **原子恢复**：恢复流程先校验归档完整性与解密口令，再执行原子替换，避免半恢复状态损坏控制面元数据。
- **凭据脱敏**：配置查询接口与 MCP 工具永远脱敏对象存储密钥（`secretAccessKey`）及加密口令（`encryptionPassphrase`），不在日志、CLI 回执或模型输出中回显明文。

### 权限、CLI 与 MCP 入口

- **权限**：只读配置与备份列表使用 `settings.backup.view`；修改配置、创建备份、恢复与删除使用 `settings.backup.manage`。
- **CLI（`soha backup`）**：`soha backup config get|set`、`soha backup list|get|create|restore|delete`。
- **AI Gateway / MCP（Skill：`platform-backup-operator`）**：提供 `backup.config.read`、`backup.records.list` 及需审批的 `backup.create`（破坏性 `restore` / `delete` 保留在显式 CLI 或 Web 控制台人工确认路径）。

## 五域统一门户待办（Portal Inbox）与首登清单

- **统一待办收件箱（`/portal/inbox`）**：聚合跨工作台的待处理审批与请求，按当前登录主体权限与范围过滤，支持查看详情并在具备对应业务审批权时直接决策。
- **首登引导清单（Onboarding Checklist）**：面向首次登录的管理员与成员提供基于真实信号的环境就绪检查（如认证源、集群、备份、网关与终端接入状态）。
- **CLI 与 MCP 入口**：
  - `soha portal inbox list|approve|reject`、`soha portal onboarding status|dismiss`；
  - AI Gateway / MCP 提供只读工具 `portal.inbox.list`（权限：`ai.gateway.invoke` + `identity.portal.view`）。
