# Product Information Architecture

## Primary Navigation

### Workbenches

- Portal Home (`/portal`): internal app launcher, inbox, and notifications
- 3D Space Workbench (`/space/office`): interactive 3D office, machine room, assistant visits, and network views (Web-only)
- K8s Platform Workbench (`/`): multi-cluster inventory, workloads, networking, storage, Helm, and CRDs
- Compute Workbench (`/compute`): unified virtualization (KubeVirt / Proxmox VE) and Docker host / Compose management
- Delivery Workbench (`/delivery/overview`): overview, application center, workflow center, testing center, delivery records, artifact center, template center, and infrastructure across Kubernetes, Helm, Kustomize, GitOps, Compose, VM, and App package targets
- AI Workbench (`/ai-workbench/overview`): Chat / Heya investigation, AI Gateway, MCP / Skills, and Heya Assistant Mesh
- Monitoring Workbench (`/monitoring-workbench`): unified Explore, dashboards, alerts, notifications, healing, and on-call
- Internal & Security Workbench (`/internal-workbench/overview`): app catalog and app hosting, SSO federation (OIDC / SAML / MFA), Outpost, Wi-Fi / WireGuard VPN / ZTNA access, and Software Library
- System & Settings (`/settings/overview`): access control (users, roles, teams, policies, scope grants), runtime configuration, plugins, audit, and operation logs

### Global Governance & Entry Points

- Access control and identity federation
- System and plugin marketplace
- Runtime and login settings
- Public docs (`/docs/` redirects to `https://docs.opensoha.com/` by default)

## MVP Page List

### K8s Workbench

- fleet summary cards
- namespace distribution
- recent events list
- recent audit list

### Delivery Workbench

- Overview (`/delivery/overview`)
- Application Center (`/applications`, with single-path release readiness bar and adaptive service runtime views)
- Workflow Center (`/workflows`, dynamic workflow recipes and automatic triggers)
- Testing Center (`/delivery/testing`: Test Plans, Test Runs, and Quality Gates)
- Delivery Records (`/execution-history`: Delivery Batches, Releases, Builds, and Execution Tasks)
- Artifact Center (`/delivery/release-bundles`: Release Bundles, Artifact Inventory, and Channel Distribution)
- Template Center (`/delivery/templates`: Build Templates, Deployment Templates, Workflow Templates, and Blueprints)
- Infrastructure (`/delivery/infrastructure`: Environment Catalog, Registries, and Controlled Runner Pool)

### Compute Workbench (Virtualization & Docker)

- compute overview and host inventory
- virtual machine inventory, KubeVirt / Proxmox VE cluster catalog, image catalog, flavor catalog, and operation records
- Docker host inventory, Compose projects, containers, services, port mappings, runtime logs, shell access, and volume browser

### Internal & Security Workbench

- internal app catalog, App Hosting, and Outpost ForwardAuth
- identity providers (OIDC / SAML / federated login) and unified MFA step-up
- network access workbench (Wi-Fi/wired admission, WireGuard VPN, ZTNA, and mihomo policy)
- S3-compatible object-storage Software Library

### Portal Home & 3D Space Workbench

- application portal, inbox, and control-plane backup entry
- 3D office, machine room, assistant visits, and corporate network views

### AI Workbench

- Chat / Heya conversational investigation and automation entry
- AI Gateway, MCP presets / tool grants, and skills management
- Heya Assistant Mesh assets, inquiries, delegations, and inheritance governance

### Monitoring Workbench

- service and health overview
- unified Explore for metrics, traces, logs, and events
- dashboards
- alerts and events
- operations and configuration for providers, data sources, integrations, rules, notifications,
  healing, and on-call

### Clusters

- cluster inventory list
- cluster detail summary
- namespace counts and capability tags

### Workloads

- cluster selector
- namespace dropdown
- deployment list page
- pod list page
- controller list pages
- dedicated detail pages with tabs

## Priority Order

1. K8s Workbench
2. Virtualization Workbench
3. Delivery Workbench
4. AI Workbench
5. Monitoring Workbench
6. Global governance pages
7. Remaining implementation gaps

## Placeholder Modules

The following modules are reserved in the platform contract, but are not enabled as real workbenches yet:

- CMDB
