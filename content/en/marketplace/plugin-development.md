# Build a Plugin

Soha publishes two official SDKs and a six-variant authoring template. Use the Go SDK for subprocess infrastructure slots, the UI SDK for sandboxed Web extensions, and Template v2 to generate a consistent release manifest and signing workflow.

## Official Dual SDKs

### Go SDK

The Go SDK is a standalone, standard-library-only module for Go 1.27.4:

```go
import sdk "github.com/opensoha/soha/plugin-sdk/go"
```

It implements `soha.plugin-rpc/v1` for one supervisor session over a private subprocess transport. The supervisor starts a verified executable, writes a fresh bootstrap through the child's private stdin pipe, and then connects over one of these transports:

- A Unix socket inside an owned private directory with mode `0700`.
- A TCP listener on a literal loopback address with pinned TLS 1.3.

The handshake validates the launch secret, plugin ID, version, major protocol, and the exact slot and capability sets. No action is accepted before the handshake completes.

A minimal action server looks like this:

```go
package main

import (
    "context"
    "encoding/json"
    "io"
    "log"
    "os"
    "os/signal"
    "syscall"

    sdk "github.com/opensoha/soha/plugin-sdk/go"
)

func main() {
    ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
    defer stop()

    server, err := sdk.NewServer(sdk.ServerOptions{
        Identity: sdk.Identity{
            PluginID: "example.echo", Version: "1.0.0",
            ProtocolMajor: sdk.ProtocolMajor, Capabilities: []string{"echo"},
        },
    })
    if err != nil {
        log.Fatal(err)
    }
    err = server.RegisterAction("echo", func(_ context.Context, meta json.RawMessage, body io.ReadWriter) (json.RawMessage, error) {
        _, err := io.Copy(body, body)
        return meta, err
    })
    if err != nil {
        log.Fatal(err)
    }
    if err := server.Serve(ctx, os.Stdin); err != nil {
        log.Fatal(err)
    }
}
```

Use `Ping` or `HealthCheck` to verify a live process. Use `Open` for calls, read and write concurrently when the action is bidirectional, and call `CloseSend` after the final request byte. Closing an unfinished call signals cancellation. The default call deadline is five minutes; a caller-supplied deadline is capped at 24 hours.

`Client.Drain` performs an orderly exit: it closes admission, waits for active handlers to return, and keeps streaming responses readable during the drain. A timed-out drain can be awaited again. The supervisor owns process reaping and forced termination if a handler does not honor cancellation.

The wire format uses a four-byte big-endian JSON length followed by one JSON object. Frames are limited to 96 KiB, stream chunks to 32 KiB, metadata to 64 KiB, and each session to 64 active streams. Stable public error codes are preserved; arbitrary handler errors and panics become `action_failed`.

Include the selected slot constants in `Identity.Slots`, and register only the slot implementations you provide:

| Slot | Registration |
| --- | --- |
| `storage.driver` | `RegisterStorageDriver` |
| `ai.auth-provider` | `RegisterAIAuthProvider` |
| `observe.signal-provider` | `RegisterObserveSignalProvider` |
| `identity.credential-broker` | `RegisterIdentityCredentialBroker` |
| `network.proxy-engine` | `RegisterNetworkProxyEngine` |

Use `sdktest.Start(t.Context(), server, expectedIdentity)` for tests. It exercises the production handshake, dispatch, framing, flow control, and lifecycle over an in-memory duplex connection. Register `harness.Close` with `t.Cleanup`, call `Client.Drain`, and read `Done` to assert a graceful exit.

See [Plugin Slots and DSH Bridge](./plugin-slots-and-dsh.md) for slot contracts and manifest declarations.

### UI SDK

`@opensoha/plugin-ui-sdk` connects a static plugin page to the Web or Wails host. It has no runtime dependencies and is pinned by Template v2 at `0.1.0-rc.1`.

The host must create a new iframe for every verified release and activation, with exactly:

```html
<iframe sandbox="allow-scripts"></iframe>
```

Never add `allow-same-origin`. The plugin document runs in an opaque origin, and the host rejects any other sandbox set.

On the host:

```js
import { preparePluginFrame, attachPluginFrame, buildHostPluginContext } from "@opensoha/plugin-ui-sdk";

const activation = preparePluginFrame(verifiedEntryURL);
const hostContext = buildHostPluginContext({
  theme: resolvedMode,
  ...topBarPreferences,
  css: getComputedStyle(document.documentElement),
});
const bridge = attachPluginFrame({
  frame,
  documentNonce: activation.documentNonce,
  pluginId: "example.panel",
  version: "1.0.0",
  context: hostContext,
  actions: ["demo.ping"],
  getActiveVersion: () => activeVersion,
  invoke: async (actionId, payload, signal) => hostBridge.invoke(actionId, payload, signal),
});
```

`preparePluginFrame` returns the activation URL and a 64-character lowercase hexadecimal `documentNonce`. Load the verified entry directly with no redirects; the activation secret stays in the URL fragment. `attachPluginFrame` binds the exact child window, opaque origin, document nonce, challenge, and a fresh `MessageChannel`. A subsequent load closes the previous attachment. Dispose the bridge when disabling, upgrading, or unmounting the plugin.

Build a fresh `buildHostPluginContext` snapshot from the resolved light/dark mode and top-bar preferences. Call `bridge.updateContext` whenever either changes; this keeps locale, palette, radius, and the negotiated `--soha-*` tokens in sync while the plugin remains mounted.

On the plugin page:

```js
import { connectPlugin } from "@opensoha/plugin-ui-sdk";

const bridge = connectPlugin({
  pluginId: "example.panel",
  version: "1.0.0",
  autoApplyTheme: true,
  onContext(context) {
    document.documentElement.lang = context.locale;
  },
});

const result = await bridge.invokePluginAction("demo.ping", { value: 1 });
```

The first `onContext` callback indicates readiness. Theme, locale, palette, and token updates arrive over the document-held port. `applyPluginTheme` sets `data-soha-theme`, `data-soha-locale`, `color-scheme`, the negotiated `--soha-*` custom properties, and derived palette values. Supported locales are `en-US` and `zh-CN`; themes are light and dark.

`invokePluginAction` is RBAC-gated. The host checks the user's current authorization, plugin identity, active version, allowed action, and request number at execution. Errors use stable codes:

`action_denied`, `action_failed`, `stale_version`, `busy`, `invalid_payload`, `request_timeout`, `channel_closed`, and `channel_not_ready`.

When an error has `isStaleVersion` set, ask the user to reopen the plugin so the host can load and authenticate the active release.

## Six-State Template v2

Generate an independent Template v2 author repository with the CLI:

```bash
soha plugin init \
  --id example.my-plugin \
  --mode fullstack \
  --slot storage.driver \
  --name 'My Soha Plugin' \
  --publisher example \
  --version 0.1.0 \
  --dir ./my-plugin
```

`--variant` is an alias for `--mode`; the positional target is an alias for `--dir`. If you start from the [template repository](https://github.com/opensoha/soha-plugin-template), `python3 plugin.py init ./my-plugin --variant fullstack --slot storage.driver --id example.my-plugin --name 'My Soha Plugin' --publisher example --version 0.1.0` generates the same author layout without the CLI.

| Variant | Contents | Toolchain |
| --- | --- | --- |
| `manifest-only` | Declarative `skills`, `mcpPresets`, `dshHooks`, and `extensions`; no executable components | Node.js 22+ for the schema test |
| `backend-only` | Slot-aware Go subprocess starter with `configSchema` and `capabilities.slots[]` | Go 1.27.4+ |
| `web-only` | Sandboxed iframe UI using `@opensoha/plugin-ui-sdk` | Node.js 22+ and npm |
| `fullstack` | Backend, Web, and slot declarations in one signed release | Go and Node.js/npm |
| `app-dynamic` | `bundleMode: "dynamic"` with hot-mounted Web UI and desktop descriptors | Node.js 22+ and npm |
| `app-bundled` | `bundleMode: "packaged"` with a native desktop scaffold and three-target manifests | Node.js 22+ and a native builder |

Legacy variant names remain accepted: `manifest` maps to `manifest-only`, `go` to `backend-only`, `web` to `web-only`, and `go+web` to `fullstack`. `--mode` is an alias for `--variant`.

The optional `--slot` flag accepts the five standard slots. Backend-capable variants default to `storage.driver`. The scaffolder maps the slot to its subprocess protocol and `x-soha-test-connection-action` instead of assuming object storage.

Build the generated components:

```bash
(cd backend && GOWORK=off go mod tidy)
(cd web && npm install --ignore-scripts)
python3 plugin.py build --platform linux/amd64 --platform linux/arm64
```

The Go build uses `GOWORK=off`, disables CGO and VCS stamping, and injects the root manifest's ID and version. The Web archive has `index.html` at its root and includes only public assets. Desktop variants also build deterministic release archives:

```bash
python3 plugin.py build \
  --desktop-platform macos/arm64 \
  --desktop-platform windows/amd64 \
  --desktop-platform linux/amd64
```

## Sign and Verify Releases

Build first. The build writes SHA-256 digests and byte lengths into the root manifest and places the exact bytes in `release/`. Commit the final manifest and author source, then point the release tag at that commit.

Validate the manifest, then generate an Ed25519 key once. Keep the private key outside the author repository and release directory:

```bash
soha plugin verify --manifest plugin.manifest.json
soha plugin sign --generate-key --out-dir ../soha-plugin-keys
```

The key command writes a mode-`0600` private key, the candidate `soha-plugin-publisher.pem` public key, and its base64 form. Sign and verify the current commit from a clean checkout:

```bash
repository=https://git.example.com/owner/repository
commit=$(git rev-parse HEAD)
soha plugin sign --manifest plugin.manifest.json --assets-dir release \
  --repository "$repository" --commit "$commit" \
  --private-key ../soha-plugin-keys/soha-plugin-signing-key.pem \
  --out-dir release
soha plugin verify --manifest plugin.manifest.json --assets-dir release \
  --public-key ../soha-plugin-keys/soha-plugin-publisher.pem
```

The verifier uses a trusted public key supplied separately from the download. It checks the exact attestation bytes and compares the signed repository, commit, plugin ID, version, raw manifest digest, and complete component inventory with the pinned checkout. It then verifies every declared asset byte. Use `--assets-dir` to verify from a different download directory.

Attach the declared assets, the signature outputs, and the publisher public key to the release for that tag:

- `soha-plugin-attestation.json`
- `soha-plugin-attestation.sig` (64 raw bytes)
- `soha-plugin-publisher.pem` (candidate public key for trust approval)

Template v2 also provides the equivalent Python commands (`python3 plugin.py verify`, `python3 plugin.py sign`, and `python3 plugin.py verify --trusted-key`) for authors who work from that repository. It ships GitHub Actions, Gitea Actions, and GitLab CI release templates. Configure `SOHA_PLUGIN_PRIVATE_KEY` and `SOHA_PLUGIN_PUBLIC_KEY` as protected secrets. Set `SOHA_REPOSITORY_URL` when the provider cannot derive a canonical lowercase HTTPS URL. Each workflow requires the rebuild to reproduce the committed manifest byte-for-byte, then signs the tag commit.

## Unified CLI Surface

The CLI authoring surface is:

| Command | Purpose |
| --- | --- |
| `soha plugin init` | Scaffold any of the six Template v2 variants and select a standard slot for backend-capable modes |
| `soha plugin verify` | Validate a manifest and release asset inventory, and verify an offline Ed25519 attestation when `--public-key` is supplied |
| `soha plugin sign` | Generate an Ed25519 publisher key, or sign a built and committed release without contacting Soha |

Run `soha plugin init --help`, `soha plugin sign --help`, or `soha plugin verify --help` for the exact flags in your CLI build. Use `--json` for machine-readable init, sign, or verify output. The commands are offline authoring operations; installation, enablement, and upgrades remain separate server-authorized operations.

## Related Reading

- [Publish a Plugin Repository](./publishing-plugin-repositories.md)
- [Controlled Plugin Sources](./controlled-plugin-sources.md)
- [Plugin Permissions](./plugin-permissions.md)
