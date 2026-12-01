# 受控插件来源

受控来源契约定义了四类安装来源：公开 GitHub、自建 Gitea、GitLab，以及 HTTPS 单插件分发描述符。本页说明已冻结的来源契约，以及启用这些来源的部署上的安装流程。

## 状态与范围

- `github` 是既有的仓库直装流程。
- `gitea`、`gitlab` 和 `https-descriptor` 由已冻结的 `sourceType` 契约定义。包含受控来源的 Core 构建带有下述适配器和配置项；只有运行该构建的部署才能从这些来源安装。拒绝该来源类型的构建无法安装。
- 桌面 `dynamic` 和 `packaged` 包的运行时执行属于独立的桌面双轨发布。manifest 有效不代表某个桌面宿主已经挂载或验证该包。

在发布依赖受控来源的安装说明前先确认部署版本。如果预览拒绝 `sourceType`，说明实例尚未包含该能力，请继续使用公开 GitHub 流程。

## 来源类型

| `sourceType` | 地址 | 版本模型 |
| --- | --- | --- |
| `github` | `https://github.com/owner/repository` | 最新稳定 Release，或显式分支、标签、提交 |
| `gitea` | `https://git.example.com/owner/repository` | 自建实例上的分支、标签或提交 |
| `gitlab` | `https://gitlab.example.com/group/repository` | 分支、标签或提交，支持子组路径 |
| `https-descriptor` | `https://plugins.example.com/example/soha-plugin-distribution.json` | 一个不可变的单插件发布描述符 |

使用小写 HTTPS URL。仓库来源只读取根目录的一个 `plugin.manifest.json`；子目录 manifest、`/blob/` 文件 URL、pull request 或 issue URL 都不是仓库来源。HTTPS 描述符必须准确标识一个插件发布，不能是多插件目录。

Soha 将预览固定到完整 40 位 Commit SHA，并记录原始 manifest 摘要。不能提供不可变版本的描述符无法提供同样的固定保证，不应在生产安装中使用。

### HTTPS 描述符

描述符 URL 必须以 `/soha-plugin-distribution.json` 或 `.soha-plugin.json` 结尾。描述符准确标识一个发布，所有引用文件都使用绝对 HTTPS URL：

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

制品名必须唯一。manifest 字节必须匹配 `manifestSha256`；制品声明 `byteLength` 时，下载长度会被校验。attestation、签名和发布者公钥是可选字段；签名的可执行发布必须包含审阅所需的完整信任材料。

## URL 与 SSRF 策略

在发起任何外部请求前，Soha 对仓库 URL、每次重定向以及最终拨号目标执行同一套来源策略：

- 仅允许 HTTPS。拒绝明文 HTTP、非 HTTPS scheme 和含义不明确的 authority。
- 拒绝 URL 中的凭据、查询串、片段和结尾的 `.git`；仓库适配器还会拒绝点路径。
- 默认拒绝私有、回环、链路本地、云元数据、CGNAT 和文档保留网络。
- 重定向后重新解析并校验目标；公网 URL 不得重定向到被阻断的网络。
- 只有部署 allowlist 显式登记且部署网络策略允许时，才接受内网主机。
- 将响应限制在预期 manifest 或描述符字节内；响应过大或 JSON 格式错误时失败关闭。

预览绑定操作者、来源、固定提交和原始 manifest 字节。凭证过期或字节变化时请重新预览。摘要证明字节完整性，不证明作者身份，也不代表插件安全。

## Allowlist 与只读 Token

启用受控来源的部署使用 `plugins.repository.allowed_hosts` 作为内网主机 allowlist，也接受逗号分隔的 `SOHA_PLUGINS_REPOSITORY_ALLOWED_HOSTS` 环境变量。只加入自己控制的主机，使用主机名而不是 URL：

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

环境变量形式适合逗号分隔的部署值；YAML 列表等价。两种形式都不要放 scheme、路径、凭据或公网元数据地址。

仓库 token 必须只读且可选。使用专用 provider token，只授予最小的仓库元数据/API 读取范围；绝不使用写、管理、包发布或 deploy-key 权限。把 token 放在部署密钥库中，并与插件发布独立轮换。

只设置实际使用的 provider token。GitHub 客户端的 `github_token` 只用于仓库元数据；版本和原始内容读取不会用它认证。Gitea 使用 `gitea_token`，GitLab 把 `gitlab_token` 作为 `PRIVATE-TOKEN`。token 只发送给本次请求的 origin 主机，不会发送给其他主机上的重定向目标。

绝不能把 token 放入仓库 URL。Soha 会拒绝 URL userinfo，URL 凭据也可能通过日志、预览和浏览器历史泄露。

## 从 Web 控制台安装

1. 确认部署接受目标 `sourceType`；如果地址属于内网，确认主机已加入 allowlist。
2. 打开 **设置 → 扩展**，选择 **从仓库安装**。
3. 输入 HTTPS 仓库或描述符 URL。构建提供选择器时选择来源类型；否则使用下方 API 形式。选择分支、标签或完整 Commit SHA。
4. 检查插件身份、来源类型、规范来源、固定提交、原始 manifest 摘要、请求权限以及签名或发布者信任状态。
5. 确认安装。仓库直装默认停用；审阅声明并配置密钥后，再单独启用。

对于签名的可执行插件，在确认信任前检查声明和发布者公钥。目录收录、自报发布者或有效 checksum 都不能授予官方身份。

## 从 CLI 安装

CLI 接受受控来源类型和可选 ref：

```bash
soha plugin install --profile local \
  --source-type gitea \
  --repository https://git.example.com/owner/repository \
  --ref <full-40-character-commit-sha>
```

GitLab 仓库使用 `--source-type gitlab`，单插件描述符使用 `--source-type https-descriptor`。CLI 发送 URL、来源类型和 ref，并在预览后要求确认。非交互模式请固定已审阅的完整 Commit SHA，并添加 `--yes`。除非提供 `--enable`，仓库直装保持停用；签名可执行插件若在安装时提供 `--enable` 会被拒绝，必须在安装后单独启用。

如果构建没有暴露受控来源适配器，预览会在安装前失败。不要移除 `--source-type` 试图让 GitLab 或 Gitea 走公开 GitHub 解析器。

## 使用 API 安装

先预览。不要记录或持久化 preview token。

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

审阅预览后，安装准确审阅的版本：

```bash
curl -fsS "$SOHA_SERVER/api/v1/plugins/repository/install" \
  -H "Authorization: Bearer $SOHA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"previewToken":"<preview-token>","enable":false}'
```

预览和安装需要 `plugin.install`；查看插件状态需要 `plugin.view`。升级需要 `plugin.upgrade` 并复用同一来源。已存在同 ID 但不同来源的插件时，系统不会静默替换。

## 升级与回滚

仓库升级复用安装时记录的来源，并要求重新预览。安装来源需要受控类型时，请传入相同类型：

```bash
soha plugin upgrade --profile local \
  --repository --source-type gitea --ref <full-40-character-commit-sha> \
  --confirm-permission-increase --yes example.plugin
```

添加 `--confirm-permission-increase` 前，先检查新的固定提交、摘要、版本和新增权限。仓库端点失败不会回退到旧市场升级路径。

部署保留历史快照时，可以用 `soha plugin rollback` 恢复已保留的仓库版本。回滚恢复记录中的版本，不会重新校验可变的 URL。

## 故障排查

| 现象 | 检查项 |
| --- | --- |
| 预览前返回 `403` | 账号需要 `plugin.install`，并需要访问插件管理界面。 |
| `plugin_repository_unavailable` | DNS、出网、TLS、重定向或 allowlist 策略拒绝了来源。 |
| `plugin_repository_timeout` | 来源未在预览截止时间内响应；重试并检查企业网络路径。 |
| `plugin_repository_rate_limited` | provider 或代理正在限流；等待并减少重复预览。 |
| `sourceType` 被拒绝 | 部署尚未包含受控来源适配器；使用公开 GitHub 或升级部署。 |
| 预览过期或字节变化 | 重新预览并检查新的固定提交和摘要。 |

## 继续阅读

- [从仓库安装](./installing-from-repositories.md)
- [构建插件](./plugin-development.md)
- [发布插件仓库](./publishing-plugin-repositories.md)
- [插件权限模型](./plugin-permissions.md)
