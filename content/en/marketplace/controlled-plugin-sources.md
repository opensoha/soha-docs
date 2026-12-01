# Controlled Plugin Sources

The controlled-source contract defines installation from four source types: public GitHub, self-hosted Gitea, GitLab, and an HTTPS single-plugin distribution descriptor. This page describes the frozen source contract and the installation procedure for a deployment that enables these sources.

## Status and Scope

- `github` is the established repository-install flow.
- `gitea`, `gitlab`, and `https-descriptor` are defined by the frozen `sourceType` contract. A Core build with controlled sources includes the adapters and configuration keys below; only a deployment running that build can install from them. A build that rejects the source type cannot install from it.
- Desktop runtime enforcement for `dynamic` and `packaged` bundles is a separate desktop dual-track rollout. A valid manifest does not prove that a desktop host has mounted or verified the bundle.

Check your deployment before publishing instructions that depend on controlled sources. If the preview rejects `sourceType`, the instance predates this capability; use the public GitHub flow.

## Source Types

| `sourceType` | Address | Revision model |
| --- | --- | --- |
| `github` | `https://github.com/owner/repository` | Latest stable release, or an explicit branch, tag, or commit |
| `gitea` | `https://git.example.com/owner/repository` | Branch, tag, or commit on the self-hosted instance |
| `gitlab` | `https://gitlab.example.com/group/repository` | Branch, tag, or commit, including subgroup paths |
| `https-descriptor` | `https://plugins.example.com/example/soha-plugin-distribution.json` | One immutable single-plugin release descriptor |

Use lowercase HTTPS URLs. Repository sources read exactly one root `plugin.manifest.json`; a subdirectory manifest, `/blob/` file URL, pull request, or issue URL is not a repository source. An HTTPS descriptor must identify exactly one plugin release, not a multi-plugin catalog.

Soha pins the preview to a full 40-character commit SHA and records the raw manifest digest. A descriptor that does not expose an immutable revision cannot provide the same pinning guarantee and should not be used for production installation.

### HTTPS descriptor

A descriptor URL must end in `/soha-plugin-distribution.json` or `.soha-plugin.json`. The descriptor identifies exactly one release and uses absolute HTTPS URLs for every referenced file:

```json
{
  "schemaVersion": "soha.plugin-distribution/v1",
  "pluginId": "example.my-plugin",
  "version": "1.0.0",
  "commitSha": "<40-lowercase-hex-commit>",
  "manifestUrl": "https://plugins.example.com/example/1.0.0/plugin.manifest.json",
  "manifestSha256": "sha256:<64-lowercase-hex-digest>",
  "attestationUrl": "https://plugins.example.com/example/1.0.0/soha-plugin-attestation.json",
  "signatureUrl": "https://plugins.example.com/example/1.0.0/soha-plugin-attestation.sig",
  "publisherPublicKey": "<base64-ed25519-public-key>",
  "assets": [
    {
      "name": "plugin-linux-amd64",
      "url": "https://plugins.example.com/example/1.0.0/plugin-linux-amd64",
      "byteLength": 1234
    }
  ]
}
```

Asset names must be unique. The manifest bytes must match `manifestSha256`; a declared asset `byteLength` is enforced during download. The attestation, signature, and publisher key are optional fields, but a signed executable release must include the complete trust material needed for review.

## URL and SSRF Policy

Before any external request, Soha applies the same source policy to the repository URL, every redirect, and the final dial target:

- HTTPS only. Plain HTTP, non-HTTPS schemes, and ambiguous authorities are rejected.
- Reject credentials in the URL, query strings, fragments, and a trailing `.git`; repository adapters also reject dot segments.
- Reject private, loopback, link-local, cloud metadata, CGNAT, and documentation networks by default.
- Resolve and validate the target again after redirects; a public URL must not redirect to a blocked network.
- Accept an intranet host only when it is explicitly listed in the deployment allowlist and permitted by the deployment network policy.
- Limit the response to the expected manifest or descriptor bytes and fail closed on an oversized body or malformed JSON.

The preview is bound to the operator, source, pinned commit, and raw manifest bytes. If it expires or the bytes change, preview again. A digest proves byte integrity; it does not prove who authored the plugin or that the plugin is safe.

## Allowlist and Read-Only Tokens

Controlled-source deployments use `plugins.repository.allowed_hosts` as the intranet host allowlist. They also accept a comma-separated `SOHA_PLUGINS_REPOSITORY_ALLOWED_HOSTS` environment value. Add only hosts you control, using hostnames rather than URLs:

```yaml
plugins:
  repository:
    github_token: ${SOHA_PLUGINS_REPOSITORY_GITHUB_TOKEN}
    gitea_token: ${SOHA_PLUGINS_GITEA_TOKEN}
    gitlab_token: ${SOHA_PLUGINS_GITLAB_TOKEN}
    allowed_hosts:
      - git.example.com
      - gitlab.example.com
```

The environment form is convenient for a comma-separated deployment value; the YAML list is equivalent. Do not put schemes, paths, credentials, or public metadata addresses in either form.

Repository tokens are read-only and optional. Use a dedicated provider token with the minimum repository metadata/API read scope; never use write, admin, package-publish, or deploy-key permissions. Keep the token in the deployment secret store and rotate it independently of plugin releases.

Set only the token for the provider in use. The GitHub client uses `github_token` for repository metadata; revision and raw-content reads do not authenticate with it. Gitea uses `gitea_token`, and GitLab uses `gitlab_token` as a `PRIVATE-TOKEN`. Tokens are sent only to the request's origin host, not to a redirect target on another host.

Never place a token in a repository URL. Soha rejects URL userinfo, and URL credentials can leak through logs, previews, and browser history.

## Install from the Web Console

1. Confirm the deployment accepts the requested `sourceType` and that the host is allowlisted when it is an intranet address.
2. Open **Settings → Extensions** and choose **Install from repository**.
3. Enter the HTTPS repository or descriptor URL. Select the source type if the build exposes a selector; otherwise use the API form below. Choose a branch, tag, or full commit SHA.
4. Review the plugin identity, source type, canonical source, pinned commit, raw manifest digest, requested permissions, and signature or publisher-trust status.
5. Confirm the install. A repository install is disabled by default; enable it separately after reviewing its declarations and configuring secrets.

For a signed executable plugin, review the attestation and publisher key before acknowledging trust. Catalog membership, a self-declared publisher, or a valid checksum does not grant official status.

## Install from the CLI

The CLI accepts a controlled source type and an optional ref:

```bash
soha plugin install --profile local \
  --source-type gitea \
  --repository https://git.example.com/owner/repository \
  --ref <full-40-character-commit-sha>
```

Use `--source-type gitlab` for a GitLab repository, or `--source-type https-descriptor` for a single-plugin descriptor. The CLI sends the URL, source type, and ref, then asks for confirmation after preview. In non-interactive use, pin the reviewed full commit SHA and add `--yes`. Repository installs remain disabled unless `--enable` is supplied; signed executable plugin installation with `--enable` is rejected, so enable it in a separate step.

If the build does not expose the controlled-source adapters, preview fails before installation. Do not strip `--source-type` in an attempt to force GitLab or Gitea through the public GitHub parser.

## Install with the API

Preview first. Do not log or persist the preview token.

```bash
curl -fsS "$SOHA_SERVER/api/v1/plugins/repository/preview" \
  -H "Authorization: Bearer $SOHA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "repositoryUrl": "https://git.example.com/owner/repository",
    "sourceType": "gitea",
    "ref": "<full-40-character-commit-sha>"
  }'
```

After reviewing the preview, install the exact reviewed version:

```bash
curl -fsS "$SOHA_SERVER/api/v1/plugins/repository/install" \
  -H "Authorization: Bearer $SOHA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"previewToken":"<preview-token>","enable":false}'
```

Preview and installation require `plugin.install`; viewing plugin state requires `plugin.view`. An upgrade requires `plugin.upgrade` and the same source. An existing plugin with the same ID from another source is not silently replaced.

## Upgrade and Rollback

Repository upgrades reuse the source recorded at installation and require a new preview. Pass the same controlled source type when the installed source requires it:

```bash
soha plugin upgrade --profile local \
  --repository --source-type gitea --ref <full-40-character-commit-sha> \
  --confirm-permission-increase --yes example.plugin
```

Review the new pinned commit, digest, version, and any added permissions before adding `--confirm-permission-increase`. A repository endpoint failure does not fall back to the legacy marketplace upgrade route.

Retained repository versions can be restored with `soha plugin rollback` when the deployment supports retained snapshots. Rollback restores the recorded version; it does not re-verify a mutable URL.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `403` before a preview | The account needs `plugin.install` and access to the plugin management surface. |
| `plugin_repository_unavailable` | DNS, egress, TLS, redirect, or allowlist policy rejected the source. |
| `plugin_repository_timeout` | The source did not respond within the preview deadline; retry and check the enterprise network path. |
| `plugin_repository_rate_limited` | The provider or proxy is throttling requests; wait and reduce repeated previews. |
| `sourceType` is rejected | The deployment does not include the controlled-source adapter; use public GitHub or upgrade the deployment. |
| Preview expired or bytes changed | Create a new preview and review the new pinned commit and digest. |

## Related Reading

- [Install from a Repository](./installing-from-repositories.md)
- [Build a Plugin](./plugin-development.md)
- [Publish a Plugin Repository](./publishing-plugin-repositories.md)
- [Plugin Permissions](./plugin-permissions.md)
