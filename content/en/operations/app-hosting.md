---
title: Workspace App Hosting
description: Publish, approve, roll back, and govern static sites and dynamic Node/Python apps with Soha Workspace App Hosting.
---

# Workspace App Hosting

Workspace App Hosting gives workspace members zero-ops fixed HTTPS subdomains behind enterprise SSO for internal dashboards, reports, and interactive utilities. Formal CI/CD production pipelines remain owned by the Delivery Workbench.

## Supported Application Kinds

- **Static sites (`static`)**: Package a built output directory (`dist/`, `build/`, or `out/` with a root `index.html`) and optionally enable SPA fallback (`--spa`). Static assets are served immutably from controlled object storage.
- **Dynamic HTTP services (`dynamic`)**: Include a root `soha-host.json` declaring `template` (`node` or `python`) and `database` (boolean, optional `schemaVersion: 1 | 2`).
  - Node apps require root `server.js`, `package.json`, and `package-lock.json`.
  - Python apps require root `app.py` and `requirements.txt`.
  - Services must listen on `PORT=8080`, expose a read-only `GET /healthz`, and persist business state in the managed `DATABASE_URL` rather than ephemeral container storage.

## Visibility and Governance

- Newly created applications default to `private` (owner only). Authors can explicitly widen scope to `selected` (chosen teams or users) or request `organization` visibility.
- Under `organizationVisibilityPolicy = require_approval`, requesting `organization` visibility creates a `pendingVisibilityApproval` record while keeping effective access at the previous scope until an administrator approves. Under `disabled`, organization-wide sharing is rejected.
- Platform administrators can inspect the global ledger, approve or reject visibility requests, suspend or unsuspend apps, transfer ownership, inspect revision logs, and review runtime usage.

## Permission Boundaries

| Action | Active Permission Key |
| --- | --- |
| View accessible hosted apps, revisions, logs, and runtime usage | `apphosting.apps.view` |
| Create, deploy, share, manage collaborators, offline/online, rollback | `apphosting.apps.publish` |
| Inspect global app ledger, approvals, and governance settings | `apphosting.admin.view` |
| Decide visibility approvals, suspend/unsuspend, transfer ownership, update settings | `apphosting.admin.manage` |

## CLI and AI Gateway / MCP Surface

- **CLI (`soha host`)**:
  - Publishing lifecycle: `soha host deploy <dir>`, `soha host list|get|visibility|maintainers|offline|online|revisions|rollback|delete`.
  - Governance operations: `soha host settings`, `soha host approvals list|approve|reject`, `soha host suspend|unsuspend|transfer|logs|runtime-usage|portal`.
- **AI Gateway / MCP (Skill: `app-hosting-publisher`)**:
  - Exposes 18 runtime tools (`apphosting.apps.*`, `apphosting.audience.search`, `apphosting.workspace.publish`, `apphosting.approvals.{list,decide}`, `apphosting.apps.{suspend,unsuspend}`, `apphosting.revisions.logs.read`, `apphosting.runtime_usage.read`).
  - Administrative governance mutations (`decide`, `suspend`, `unsuspend`) enforce `requiresApproval: true`. External bundle uploads stay on streaming `soha host deploy` so compiled assets are never read into model prompts.
