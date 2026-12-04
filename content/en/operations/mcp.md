# MCP

## Positioning

MCP is not placed directly inside handlers or Kubernetes resource services. soha reserves MCP at the infrastructure and integration boundary so external tools can be connected without bypassing authorization, audit, or request tracing.

## Current Extension Point

- infrastructure: `internal/infrastructure/mcp`
- application facade: `internal/application/integration`
- API surface: `GET /api/v1/mcp/capabilities`

## Registration Model

1. Define adapter metadata in the MCP registry
2. Expose adapter capabilities through the integration service
3. Route calls through access checks and audit recording
4. Keep each adapter's credential and permission boundary isolated from cluster credentials

## Isolation Rules

- MCP adapters never read raw request headers directly
- API middleware provides principal and request context
- access service must evaluate adapter scope before invocation
- audit service records adapter usage and deny decisions
- adapter configuration must stay separate from Kubernetes kubeconfig metadata

## Documentation Expectation

Every new MCP adapter should document:

- capability name and scope
- required credentials or external endpoints
- authorization boundary
- audit fields emitted
- failure and timeout behavior

## AI Gateway Runtime MCP Surface and Official Skills

- **Runtime capability surface**: AI Gateway MCP exposes 198 runtime tools and 28 official skills covering Kubernetes (including TLS certificates and read-only FinOps), Delivery, Docker, Virtualization, Network Access (VPN, endpoint onboarding/response, managed proxy instances), Workspace App Hosting (publishing and governance), signed plugin administration (`plugin-administration`), encrypted control-plane backups (`platform-backup-operator`), Portal Inbox, and Heya Assistant Mesh.
- **Permissions and approval gates**: Every runtime tool and official skill binds exclusively to `active`, assignable permission keys from `contracts/auth/permission-catalog.json`. Mutating governance actions (plugin install/lifecycle/upgrade/rollback, App Hosting approval/suspend/unsuspend, backup creation, TLS certificate retry, and operation cancellations) enforce `requiresApproval: true`.
- **Scope boundary**: 3D Space Map (`/space`) is explicitly Web-only and does not expose MCP tools.
