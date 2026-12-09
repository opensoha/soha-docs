# Delivery DevOps Workbench Architecture

## Purpose and Positioning

The Soha Delivery DevOps Workbench gives engineering, QA, release, and platform teams a unified full-stack delivery operating surface centered on the **Application -> Environment -> Service** path.

Rather than wrapping only Kubernetes workloads or exposing disconnected pipelines, it connects the application catalog, environment guardrails, multi-form services (Kubernetes workloads, Helm, Kustomize, GitOps/progressive delivery, Docker Compose, virtual machines, and non-container app/file packages), dynamic workflow orchestration, a first-class Testing Center, an immutable Artifact Center, and isolated execution planes inside one traceable evidence chain.

## Core Design Principles

- **Frozen control-plane kernel with dynamic flows**: The control plane always freezes an auditable `DeliveryPlan` / `DeliveryBatch` and `ExecutionTask` record while allowing `schemaVersion=2` workflow recipes to trim stages dynamically (for example, fast two-stage build -> deploy in `dev`, while server-enforced `FloorPolicy` protects `prod` without bypass).
- **Single-path release experience**: Everyday delivery starts from Application -> Environment -> Service and answers four questions in one view: active deployed version, candidate version and missing gates, next release or test action, and recovery path after failure. Global hubs handle cross-application search and governance.
- **Three-state separation of truth**: **Execution status**, **target effective status**, and **business verification status** are modeled separately. A zero exit code never automatically implies target convergence or production promotion readiness.
- **Observed target proof**: The Testing Center strictly distinguishes `promotion_eligible` from `diagnostic_only`. Only test runs proven to hit the candidate artifact digest without mid-run drift (ABA) satisfy production promotion gates.
- **Orthogonal target model and server-computed actions**: Deployment targets separate **slot source** (`local`, `cross_env_reference`, `unconfigured`), **executor kind**, and **ownership mode** (`managed`, `observe_only`, `externally_controlled`). The server returns `allowedActions` based on live RBAC and ownership so read-only or cross-environment targets never expose misleading write buttons.
- **Control-plane and execution-plane isolation**: Long-running builds, test runs, Compose syncs, VM deployments, and external channel dispatches run asynchronously through `ExecutionTask` workers or standalone `soha-agent` runners, never inline inside HTTP handlers.

## Eight Conjunction-Free Top-Level Navigation Entries

The delivery sidebar converges onto eight top-level entries with full legacy bookmark compatibility and single-permission tab landing:

| Entry | Route | Scope |
| --- | --- | --- |
| Overview | `/delivery/overview` | Cross-application delivery posture, pending gates, and incident clues |
| Application Center | `/applications` | Daily delivery entry: app directory, environment switch, readiness bar, and adaptive service views |
| Workflow Center | `/workflows` | Dynamic workflow templates, DAG editor, automatic triggers, and batch runs |
| Testing Center | `/delivery/testing` | First-class three-view testing surface: Test Plans, Test Runs, and Quality Gates |
| Delivery Records | `/execution-history` | Delivery batches, release records, build records, execution tasks, and diagnostics |
| Artifact Center | `/delivery/release-bundles` | Release bundles (multi-file manifest and signatures), artifact inventory (`sha256` trace and authorized download), and channel distribution |
| Template Center | `/delivery/templates` | Versioned build, deployment, and workflow templates, clearly separated from scaffolding blueprints |
| Infrastructure | `/delivery/infrastructure` | Platform environment catalog (`FloorPolicy`), image registries, controlled runner pool, and signing keys |

> Compatibility guarantee: Legacy deep links (`/delivery/analysis`, `/releases`, `/build-templates`, `/deployment-templates`, `/workflow-templates`, `/delivery/blueprints`, `/delivery/environments`, `/registries`) remain valid and preserve query parameters. Callers holding only a single view permission land directly on the permitted tab without a 403 error.

## Dynamic Workflows and Non-Bypassable FloorPolicy

### Dynamic Stage Recipes (`schemaVersion=2`)

- Workflow recipes support `schemaVersion=2` while keeping `schemaVersion=1` templates and historical runs intact. Stages (`build`, `test_plan`, `preflight`, `approval`, `deploy`, `health`) can be composed per environment.
- Omitting `health` allows a deployment to complete cleanly upon apply completion while `compileDeliveryDAG` still persists a frozen `DeliveryPlan` and target snapshot for audit and rollback.

### Two-Tier Merged FloorPolicy

`FloorPolicy` is declared on the **platform environment catalog** (`delivery_environments.floor_policy`) and on **application-environment bindings** (`application_environments.release_policy.floorPolicy`), merged as a union, and enforced server-side during plan preview, plan confirmation, and execution:

| Field | Scope | Semantics |
| --- | --- | --- |
| `requirePreflight` | Platform / Application Environment | Disallows skipping dry-run or configuration preflight |
| `requireApproval` | Platform / Application Environment | Enforces human approval (mandatory by default on production environments) |
| `requireSignedBundle` | Platform / Application Environment | Requires an Ed25519 signature verified against `delivery_signing_keys` |
| `requiredTestPlanKeys` | Platform Environment | Declares required test plans by stable cross-application `plan_key` (for example `smoke`), resolved and frozen to concrete `id + version` per application environment |
| `requiredTestPlanIds` | Application Environment | Declares exact application-scoped test plan IDs |
| `allowedTestSourceEnvIds` | Application Environment | Explicitly lists upstream test environments whose `promotion_eligible` evidence may satisfy promotion gates for the same candidate digest |

The server separates tightened policy errors from missing evidence errors:

- `floor_policy_tightened`: Environment policy tightened after plan creation or approval; requires regenerating the delivery plan.
- `floor_policy_evidence_missing`: Policy is unchanged, but required test or signature evidence is missing; guides the operator to run the missing check.
- The legacy direct write endpoint `POST /api/v1/releases/trigger` enforces `FloorPolicy` checks and blocks bypassing protected or approval-gated environments.

## Orthogonal Service Model and Adaptive Service Views

### Three Orthogonal Axes and Deterministic Endpoint Resolution

Each environment target combines three independent axes and receives server-computed `allowedActions`:

1. **Slot source**: `local`, `cross_env_reference` (never exposes takeover actions), or `unconfigured`.
2. **Executor kind**: `deployment_image`, `manifest_ssa` (YAML, Kustomize, GitOps, Argo Rollouts, Operator), `helm_release`, `docker_compose`, `vm_package`, or `artifact_publish`.
3. **Ownership mode**: `managed`, `observe_only` (read-only until handed off through the dedicated `PUT .../ownership` CAS API with live cluster `UID` check), or `externally_controlled`.

`${{ envRef.* }}` variable resolution and test runners share one deterministic endpoint resolver across Kubernetes (`Service`, `Ingress`, `Gateway API`), Docker Compose ports/domains, VM hosts, and App channels. Zero-endpoint workloads (such as standalone `CronJob` workloads) report no endpoint explicitly, and multi-endpoint services require selecting an explicit endpoint name (`${{ envRef.<env>.<svc>.endpoints.<name> }}`).

### Adaptive Service Detail Tabs

Every service page shows a single-path **release readiness bar** backed by authoritative server runtime observation and read-only governance evaluation, paired with executor-adaptive tabs (preserving legacy `?serviceTab=` query compatibility):

| Service Form | Default Tabs | Key Capabilities |
| --- | --- | --- |
| Kubernetes / Helm / GitOps / Operator | `Pods`, `Metrics`, `Related Resources`, `Configuration`, `Build`, `Tests`, `Records` | Live Pod cards, logs and terminal, relation graph, and RBAC-gated native workload actions driven by `allowedActions` |
| Docker Compose | `Containers`, `Configuration`, `Build`, `Tests`, `Records` | Container states, image digests, restart counts, exposed ports/domains, RBAC-gated logs/terminal handles, and frozen config file mounts |
| Virtual Machine (`vm_package`) | `Host Instances`, `Configuration`, `Build`, `Tests`, `Records` | Dual-channel (`ssh_relay` / `vm_agent`) host matrix, per-host three-state truth (`switched`, `unchanged`, `unknown`), redacted command diff preview, and targeted recovery actions |
| App / File Package (`artifact_publish`) | `Channel Versions`, `Configuration`, `Build`, `Tests`, `Records` | Active channel versions, `pending_channel_ack` badge, selected file `sha256` inventory, signature badge, and authorized downloads |

## First-Class Testing Center and Observed Target Proof

The Testing Center (`/delivery/testing`) manages `delivery_test_plans` and `delivery_test_runs` across both standalone executions and workflow `test_plan` stages:

- **Supported test kinds**: `unit`, `api`, `ui`, `smoke`, `performance`, `security`, and `manual_checklist` (enforcing `submittedBy != approver`).
- **Report parsing and sandbox**: Parses JUnit XML (with XXE rejection) and Soha JSON reports; zero-case or all-skipped runs cannot produce `promotion_eligible`; HTML/Allure previews run inside a strict CSP sandbox.
- **Shared upload tickets and bundle isolation**: Upload tickets live in the shared `execution` layer with `execution_attempt`, task-state, and size checks; `test_plan` tasks never mutate immutable `ReleaseBundle` records.
- **Anti-mismatch target proof (`observed_target_proof`)**:
  - The server samples running Ready Pod container `ImageID` digests along with Deployment/Helm `generation`, `observedGeneration`, resource `UID`, and `referenceId`, matching per `(service, target, container)` and rejecting mid-run ABA redeployments.
  - If an environment actually serves `v1` while the operator selects candidate bundle `v2`, even a 100% green test run is downgraded to `diagnostic_only` and rejected by production gates. Manually submitted inline report text is also restricted to `diagnostic_only`.

## Non-Container Immutable Artifacts and Cryptographic Signing

`BuildSourceConfig.artifactOutputSpec` removes single-format OCI assumptions across the build and delivery pipeline:

- **`oci_image`**: Preserves full compatibility with Dockerfile, platform build templates, Buildpacks, and GitLab external pipelines.
- **`file_artifact` and `app_package`**: Supports binaries, static bundles, and multi-platform installers without a Dockerfile or container spec, freezing an immutable `packageFiles[]` manifest and deterministic `manifestDigest`.
- **Anti-forgery upload and 2 GiB streaming/chunked transfer**: Runners upload via short-lived tickets using O(1) single-stream or chunked multipart storage transfers. Server callback validation verifies persisted objects and computed `sha256` digests; forged digests, missing uploads, or path traversal are marked `failed (invalid_artifact)` and never mark the bundle `ready`.
- **Controlled runner identity and wiped signing leases**: Administrators register trusted runner identities (`delivery_runner_identities`) binding `agentId` and trusted labels. Tasks requiring signing `SecretLease` credentials dispatch only to registered runners; standalone `soha-agent` writes temporary credentials with mode `0600` and zero-overwrites them upon exit or cancellation.
- **Ed25519 verification and reverse provenance**: Public keys in `delivery_signing_keys` verify bundle signatures cryptographically. Operators can promote the exact `manifestDigest` across environments/channels without rebuilding and trace any distributed file `sha256` back to its build, test runs, approvals, and channel publications.

## Multi-Form Delivery Targets (Compose, VM, and App Channels)

### Docker Compose Runtime Fusion and Controlled Config Mounts

- `GET .../compose-runtime` projects container states, image digests, restart counts, exposed ports/domains, and RBAC-gated log/terminal handles using `docker.projects.view` combined with application-environment authorization.
- `DockerDeliveryConfiguration.configFileMounts` validates path safety (blocking traversal, symlinks, and `.env` overwrites) and freezes per-file `sha256` digests from verified `file_artifact` bundles at plan time, while runtime preflight/deploy dispatch with non-empty `configFileMounts` currently fails closed (`ErrUnsupportedOperation`) until the Agent file-materialization transport is enabled.

### Virtual Machine Dual-Channel Delivery (`ssh_relay` and `vm_agent`)

- **One frozen specification, two transports**: `VMDeliveryConfiguration` freezes each host's transport at deployment creation (`ssh_relay` via controlled `virtualization/ssh_command` relay, or `vm_agent` via standalone `soha-agent`), never leaving `auto` unresolved at execution time.
- **Isolated remote-command permission and exclusive lock**: Adding or modifying `unpackCommand`, `preSwitchCommands`, `reloadCommand`, or `healthCheck.command` requires the independent `virtualization.vm-access.update` permission, increments `commandRevision`, renders a redacted command diff, and enforces `expectedCommandRevision` before execution. A PostgreSQL partial unique index enforces an exclusive `(vmId, deployDir)` lock for active host runs.
- **Atomic cutover and partial-success recovery**: Both transports verify package `sha256` before extraction and atomic `current` symlink cutover (`vm_agent` uses `os.OpenRoot`, rejects tar/zip-slip, and swaps via `os.Rename`). Wave failures or unreachable hosts report exact per-host truth (`switched`, `unchanged`, `unknown`), handle `cancel_requested -> canceled / unknown`, and support `reprobe`, `retry_failed_hosts` (blocked while any host remains `unknown`), and `create_rollback_plan` (targeting only `switched` hosts).

### App Package Multi-Channel Distribution

- Supports three controlled channels: `soha_software_library` (streams verified package files from controlled object storage into the enterprise Software Library synchronously during publish), `object_storage_or_apphosting` (publishes immutable version manifests while rejecting digest-conflicting overwrites, or hands off to App Hosting), and `controlled_webhook` (enforces `netguard` egress checks against private/metadata ranges, mandatory `webhookSecretRef`, and timestamp-bound HMAC-SHA256 signatures).
- An HTTP 2xx webhook response remains in `pending_channel_ack` rather than claiming live availability until a signed `/ack` callback carrying a one-time token within the timestamp window, or a proof-verified `reprobe`, confirms visibility (`published_visible`). Each publication records `selectedFileDigests[]` for reverse `sha256` traceability.

## Active Permission Keys

All workbench routes and APIs use active granular permission keys without legacy `.manage` aliases:

- Applications and environments: `delivery.applications.view`, `delivery.application.update`, `delivery.application-environments.view`, `delivery.application-environments.create`, `delivery.application-environments.update`, `delivery.application-environments.delete`
- Releases and workflows: `delivery.releases.view`, `delivery.releases.trigger`, `delivery.workflows.view`, `delivery.workflows.trigger`
- Artifacts and templates: `delivery.release-bundles.view`, `delivery.execution-tasks.view`, `delivery.registries.view`, `delivery.build-templates.{view,create,update,delete}`, `delivery.deployment-templates.{view,create,update,delete}`, `delivery.workflow-templates.{view,create,update,delete}`, `delivery.template-sources.{view,create,update,delete,sync}`
- Platform trust infrastructure: Trusted runner identities (`PUT/DELETE /delivery/runner-identities/:agentID`) and global Ed25519 signing keys (empty `applicationId`) require platform-level `settings.system-integrations.{view,create,update,delete}`; application-scoped signing keys require `delivery.application-environments.{create,delete}` with application write scope.
- Cross-workbench least-privilege combinations: Compose runtime requires `docker.projects.view`; VM runtime requires `virtualization.vms.view`; VM deployment, reprobe, retry, and rollback require `delivery.releases.trigger` + `virtualization.vms.connect`, whereas cancelling an active VM deployment (`POST .../vm-deployments/:deploymentID/cancel`) requires `delivery.releases.trigger` only; remote VM command edits independently require `virtualization.vm-access.update`.

## Verification Boundary

The architecture above, OpenAPI public contracts, PostgreSQL migration guards (`0002`-`0006`), Core/Agent/CLI race tests, Go boundary and complexity checks, and Web typecheck/unit/build/route-baseline gates have been verified on the local workspace candidate. Live PostgreSQL migration rehearsals, mixed multi-Linux VM runs (`ssh_relay` + `vm_agent`), real Docker host execution, 2 GiB S3/MinIO multipart uploads, live K3s/Prometheus checks, and live browser E2E runs remain deployment-environment acceptance items; see [Application Delivery Baseline](./application-delivery.md).
