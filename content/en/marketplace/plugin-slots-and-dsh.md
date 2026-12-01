# Plugin Slots and DSH Bridge

Soha plugins can extend infrastructure through a closed set of five standard slots. A manifest declares the slots it intends to provide; the Core decides whether the slot is available and enforces the runtime boundary. A declaration is not a grant of access.

## Standard Infrastructure Slots

`capabilities.slots[]` accepts only these values:

| Slot | Infrastructure surface | Go SDK registration | Stream direction |
| --- | --- | --- | --- |
| `storage.driver` | Object storage driver | `RegisterStorageDriver` | Read and write |
| `ai.auth-provider` | AI provider authentication | `RegisterAIAuthProvider` | Read and write |
| `observe.signal-provider` | Observability signal provider | `RegisterObserveSignalProvider` | Write |
| `identity.credential-broker` | Identity credential broker | `RegisterIdentityCredentialBroker` | Metadata only |
| `network.proxy-engine` | Network proxy engine | `RegisterNetworkProxyEngine` | Read and write |

The array is unique. The manifest schema rejects values outside this set. Template v2 also requires at least one item when `capabilities.slots` is present; omit the field for a purely declarative plugin.

```json
{
  "capabilities": {
    "slots": ["storage.driver", "network.proxy-engine"]
  }
}
```

For an executable plugin, the release must also carry the component protocol that the host uses for the slot. Register the slot implementation in the plugin process before serving. The host still checks the request envelope, current authorization, plugin identity, and active version.

## DSH Capability Bridge

Declarative AI contributions are bridged into the extension registry during installation and activation. Soha projects them as extension records that AI Workbench and DSH can discover:

| Manifest contribution | Extension point |
| --- | --- |
| `capabilities.mcpPresets` | `ai.mcpPresets` |
| `capabilities.skills` | `ai.skillPacks` |
| `capabilities.dshHooks` | `ai.dshHooks` |
| `assets.dshHooks` | `ai.dshHooks` |

The bridge deduplicates records by extension point and contribution ID. It makes the declared assets discoverable; it does not bypass activation, RBAC, tool grants, policy, or approval checks. A plugin that is installed but disabled remains unavailable to the workbench.

```json
{
  "capabilities": {
    "slots": ["storage.driver"],
    "skills": ["example.skills"],
    "mcpPresets": ["example.mcp"],
    "dshHooks": ["example.activate"]
  },
  "assets": {
    "dshHooks": ["example.legacy-activate"]
  }
}
```

Template v2 author manifests use top-level `skills`, `mcpPresets`, `dshHooks`, and `extensions`, while retaining `assets` and `extensionPoints` compatibility fields. The Core bridge above reads the `capabilities` and `assets` fields; validate the generated release manifest against the Core plugin schema before publishing.

## Desktop Bundle Modes

Desktop-capable plugins declare one of two bundle modes. When a top-level `bundleMode` is present, `runtime.bundleMode` and `components.desktop.bundleMode` must agree with it.

| Mode | Delivery | Repackaging |
| --- | --- | --- |
| `dynamic` | Lightweight Web UI and desktop descriptors are hot-mounted from the verified release. | No `soha-app` repackaging. |
| `packaged` | A signed enterprise custom bundle is built for the target desktop platforms. | Requires the enterprise `soha-app` bundle pipeline. |

```json
{
  "bundleMode": "dynamic",
  "runtime": { "mode": "executable-package-v1", "bundleMode": "dynamic" },
  "components": {
    "desktop": { "bundleMode": "dynamic", "targets": ["macos", "windows", "linux"] }
  }
}
```

The manifest and template contracts for both modes are frozen now. Desktop host runtime enforcement, including verified hot-mounting and packaged-bundle verification, lands in the desktop dual-track rollout. Do not treat a manifest declaration alone as proof that a particular desktop build has enforced the mode.

## Related Reading

- [Build a Plugin](./plugin-development.md)
- [Install from a Repository](./installing-from-repositories.md)
- [Plugin Permissions](./plugin-permissions.md)
