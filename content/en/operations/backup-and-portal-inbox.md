---
title: Encrypted Backups & Portal Inbox
description: Configure AES-256-GCM control-plane backups and atomic restore alongside the unified Portal Inbox and onboarding checklist.
---

# Encrypted Control-Plane Backups & Portal Inbox

Soha includes built-in encrypted control-plane backup and restore workflows together with a unified five-domain Portal Inbox and first-sign-in onboarding checklist.

## Control-Plane Encrypted Backups

- **Encryption and targets**: Backup archives are encrypted with AES-256-GCM and support scheduled or manual snapshots targeting local directories or S3-compatible object storage.
- **Atomic restore**: Restore operations verify archive integrity and decryption keys before applying state changes atomically.
- **Secret redaction**: Configuration reads redact `secretAccessKey` and `encryptionPassphrase` across HTTP responses, CLI output, and MCP payloads.

### Permissions, CLI, and MCP Surface

- **Permissions**: `settings.backup.view` governs configuration and backup record reads; `settings.backup.manage` governs updates, snapshot creation, restore, and deletion.
- **CLI (`soha backup`)**: `soha backup config get|set`, `soha backup list|get|create|restore|delete`.
- **AI Gateway / MCP (Skill: `platform-backup-operator`)**: Exposes `backup.config.read`, `backup.records.list`, and approval-gated `backup.create`. Destructive `restore` and `delete` operations remain explicit CLI/Web actions.

## Unified Portal Inbox and Onboarding Checklist

- **Portal Inbox (`/portal/inbox`)**: Aggregates actionable approvals and pending requests across workbenches, filtered strictly by the authenticated principal's permissions.
- **First-sign-in onboarding**: Tracks real readiness signals (authentication providers, clusters, backups, gateway, and onboarding status) without fabricated placeholders.
- **CLI and MCP surface**:
  - `soha portal inbox list|approve|reject` and `soha portal onboarding status|dismiss`.
  - AI Gateway / MCP exposes read-only `portal.inbox.list` (`ai.gateway.invoke` + `identity.portal.view`).
