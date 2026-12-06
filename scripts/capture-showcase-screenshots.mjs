import { existsSync } from 'node:fs'
import http from 'node:http'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const docsRoot = path.resolve(scriptDir, '..')
const webDistDir = path.resolve(docsRoot, '../soha/web/dist')
const outputDir = path.join(docsRoot, 'public/showcase')
const requireFromWeb = createRequire(path.resolve(docsRoot, '../soha/web/package.json'))

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
}

async function startStaticServer(rootDir) {
  const indexHtml = await readFile(path.join(rootDir, 'index.html'))
  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1')
    const safePath = path.normalize(reqUrl.pathname).replace(/^(\.\.[/\\])+/, '')
    const fullPath = path.join(rootDir, safePath === '/' ? 'index.html' : safePath)
    try {
      const info = await stat(fullPath)
      if (info.isFile()) {
        const ext = path.extname(fullPath).toLowerCase()
        res.writeHead(200, { 'content-type': MIME_TYPES[ext] || 'application/octet-stream' })
        res.end(await readFile(fullPath))
        return
      }
    } catch {
      // SPA fallback
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    res.end(indexHtml)
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  return {
    server,
    baseURL: `http://127.0.0.1:${address.port}`,
  }
}

const NOW = '2026-12-06T09:00:00Z'
const RECENT_1 = '2026-12-06T08:54:00Z'
const RECENT_2 = '2026-12-06T08:41:00Z'
const RECENT_3 = '2026-12-06T08:15:00Z'
const RECENT_4 = '2026-12-06T07:50:00Z'
const RECENT_5 = '2026-12-06T07:12:00Z'

const ALL_PERMISSIONS = [
  'overview.view',
  'workbench.home.view',
  'workbench.platform.view',
  'workbench.compute.view',
  'workbench.delivery.view',
  'workbench.ai.view',
  'workbench.monitoring.view',
  'workbench.security.view',
  'workbench.settings.view',
  'workspace.resource.view',
  'workspace.application.view',
  'platform.clusters.view',
  'platform.nodes.view',
  'platform.namespaces.view',
  'platform.deployment.view',
  'platform.pods.view',
  'platform.events.view',
  'platform.audit.view',
  'platform.network.services.view',
  'platform.network.topology.view',
  'identity.applications.view',
  'identity.providers.view',
  'identity.outposts.view',
  'identity.audit.view',
  'system.online-users.view',
  'system.audit.view',
  'software.package.view',
  'settings.system-integrations.view',
  'network_access.sites.view',
  'network_access.vpn_profiles.view',
  'network_access.vpn_selection_policies.view',
  'network_access.vpn_selection_policies.preview',
  'network_access.vpn_dashboard.view',
  'network_access.vpn_sessions.view',
  'network_access.proxy_instances.view',
  'delivery.applications.view',
  'delivery.application-services.view',
  'delivery.application-environments.view',
  'delivery.application-environments.approve',
  'delivery.release-board.view',
  'delivery.release-bundles.view',
  'delivery.execution-tasks.view',
  'delivery.environments.view',
  'delivery.blueprints.view',
  'delivery.plans.view',
  'delivery.releases.view',
  'delivery.workflows.view',
  'delivery.builds.view',
  'delivery.actions.trigger',
  'observe.monitoring.view',
  'observe.alerts.view',
  'observe.alerts.ack',
  'observe.alerts.update',
  'observe.healing.heal',
  'observe.events.view',
  'observe.log-data-sources.view',
  'observe.dashboards.view',
  'observe.ai.view',
  'observe.ai.chat',
  'ai.knowledge.view',
  'ai.evaluations.view',
  'ai.operations.view',
  'ai.gateway.view',
  'ai.gateway.invoke',
  'ai.gateway.clients.view',
  'ai.gateway.tokens.view',
  'ai.gateway.grants.view',
  'ai.gateway.policies.view',
  'ai.gateway.approvals.view',
  'ai.gateway.audit.view',
  'ai.gateway.governance.view',
  'ai.gateway.relay.view',
  'plugin.view',
  'plugin.install',
  'plugin.upgrade',
  'plugin.configure',
  'plugin.lifecycle',
]

const VISIBLE_MENUS = [
  // Platform / Kubernetes
  { id: 'dashboard', path: '/', labelZh: '平台总览', labelEn: 'Overview' },
  { id: 'clusters', path: '/clusters', labelZh: '集群', labelEn: 'Clusters' },
  { id: 'workloads', path: '/workloads', labelZh: '工作负载', labelEn: 'Workloads' },
  { id: 'workloads-deployments', parentId: 'workloads', path: '/workloads/deployments', labelZh: 'Deployments', labelEn: 'Deployments' },
  { id: 'network', path: '/network/services', labelZh: '网络', labelEn: 'Network' },
  { id: 'network-topology', parentId: 'network', path: '/network/topology', labelZh: '网络拓扑', labelEn: 'Topology' },
  // Internal & Network Access
  { id: 'network-access', path: '/network-access', labelZh: '网络访问', labelEn: 'Network Access' },
  { id: 'network-access-vpn-dashboard', parentId: 'network-access', path: '/network-access/vpn/dashboard', labelZh: 'VPN 监控', labelEn: 'VPN Monitor' },
  { id: 'identity-applications', path: '/identity/applications', labelZh: '应用目录', labelEn: 'Applications' },
  { id: 'identity-outposts', path: '/identity/outposts', labelZh: 'Outposts', labelEn: 'Outposts' },
  // Delivery
  { id: 'delivery-overview', path: '/delivery/overview', labelZh: '交付总览', labelEn: 'Overview' },
  { id: 'applications', path: '/applications', labelZh: '应用中心', labelEn: 'Applications' },
  { id: 'execution-history', path: '/execution-history', labelZh: '执行记录', labelEn: 'Executions' },
  { id: 'release-board', path: '/release-board', labelZh: '发布看板', labelEn: 'Release Board' },
  // Observability
  { id: 'monitoring-workbench', path: '/monitoring-workbench', labelZh: '监控中心', labelEn: 'Monitoring' },
  { id: 'monitoring-workbench-alerts', parentId: 'monitoring-workbench', path: '/monitoring-workbench/alerts', labelZh: '活跃告警', labelEn: 'Alerts' },
  { id: 'monitoring-workbench-services', parentId: 'monitoring-workbench', path: '/monitoring-workbench/services', labelZh: '服务健康', labelEn: 'Services' },
  { id: 'monitoring-workbench-logs', parentId: 'monitoring-workbench', path: '/monitoring-workbench/logs', labelZh: '日志查询', labelEn: 'Logs' },
  { id: 'monitoring-workbench-dashboards', parentId: 'monitoring-workbench', path: '/monitoring-workbench/dashboards', labelZh: '仪表盘', labelEn: 'Dashboards' },
  // AI & MCP Gateway
  { id: 'ai-workbench', path: '/ai-workbench', labelZh: 'AI 工作台', labelEn: 'AI Workbench' },
  { id: 'ai-gateway-manifest', parentId: 'ai-workbench', path: '/ai-gateway/manifest', labelZh: '能力清单', labelEn: 'Capabilities' },
  { id: 'ai-gateway-governance', parentId: 'ai-workbench', path: '/ai-gateway/governance', labelZh: '网关治理', labelEn: 'Governance' },
  { id: 'ai-gateway-clients', parentId: 'ai-workbench', path: '/ai-gateway/clients', labelZh: 'AI Clients', labelEn: 'AI Clients' },
  { id: 'ai-gateway-tokens', parentId: 'ai-workbench', path: '/ai-gateway/tokens', labelZh: 'Tokens', labelEn: 'Tokens' },
  // Settings & Extensions
  { id: 'settings', path: '/settings/overview', labelZh: '系统设置', labelEn: 'Settings' },
  { id: 'settings-extensions', path: '/settings/extensions', labelZh: '扩展生态', labelEn: 'Extensions' },
  { id: 'settings-extensions-marketplace', parentId: 'settings-extensions', path: '/plugins/marketplace', labelZh: '插件市场', labelEn: 'Marketplace' },
]

// ── Synthetic Plugin Marketplace Fixtures ──
function makeMarketplacePlugin({
  id,
  name,
  version,
  publisher = 'opensoha',
  type,
  description,
  runtimeMode = 'manifest-only',
  slots = [],
  bundleMode,
  riskLevel = 'read',
  installed = false,
  status = 'enabled',
  assets = {},
  capabilities = {},
  extensionPoints,
  components,
}) {
  const manifest = {
    id,
    name,
    version,
    publisher,
    type,
    description,
    runtime: { mode: runtimeMode, ...(bundleMode ? { bundleMode } : {}) },
    ...(bundleMode ? { bundleMode } : {}),
    assets,
    capabilities: { ...capabilities, ...(slots.length ? { slots } : {}) },
    ...(extensionPoints ? { extensionPoints } : {}),
    ...(components ? { components } : {}),
  }
  const sourceInfo = {
    kind: 'github-repo',
    canonicalSource: `https://github.com/opensoha/${id.replace('opensoha.', 'soha-plugin-')}`,
    commitSha: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
    rawManifestChecksum: `sha256:${'a'.repeat(64)}`,
    official: publisher === 'opensoha',
  }
  return {
    id,
    name,
    version,
    latestVersion: version,
    publisher,
    type,
    summary: description,
    description,
    source: 'github-repo',
    sourceId: 'opensoha-official',
    repositoryUrl: sourceInfo.canonicalSource,
    sourceInfo,
    official: publisher === 'opensoha',
    verified: true,
    riskLevel,
    slots,
    ...(bundleMode ? { bundleMode } : {}),
    installed,
    ...(installed ? { installedVersion: version, status } : {}),
    checksumStatus: 'verified',
    signatureStatus: 'verified',
    manifest,
    versions: [{ version, publishedAt: RECENT_1, checksumStatus: 'verified', signatureStatus: 'verified' }],
    installedAt: RECENT_3,
    updatedAt: RECENT_1,
  }
}

const MARKETPLACE_PLUGINS = [
  makeMarketplacePlugin({
    id: 'opensoha.example-skill-pack',
    name: 'Official SRE Skill Pack',
    version: '0.1.4',
    type: 'skill-pack',
    description: '声明式 K8s 与交付排障技能包及 9 套 MCP 预设，零可执行依赖，支持 SHA-256 清单摘要固定。',
    runtimeMode: 'manifest-only',
    slots: ['observe.signal-provider'],
    riskLevel: 'read',
    installed: true,
    assets: { skills: ['k8s-triage', 'release-guard', 'log-rca'], mcpPresets: ['sre-readonly', 'alert-triage'] },
    capabilities: { tools: ['k8s.pods.logs', 'alerts.correlate'], skills: ['k8s-triage', 'release-guard'] },
  }),
  makeMarketplacePlugin({
    id: 'opensoha.storage-azureblob',
    name: 'Azure Blob Storage Driver',
    version: '0.2.0',
    type: 'resource-extension',
    description: '面向软件库与归档备份的 Go 独立子进程对象存储驱动，支持多平台签名发布与校验。',
    runtimeMode: 'executable-package-v1',
    slots: ['storage.driver'],
    riskLevel: 'write',
    installed: false,
    capabilities: { tools: ['storage.put', 'storage.get', 'storage.verify'] },
    components: {
      backend: {
        driverId: 'opensoha.azureblob',
        protocol: 'object-storage/v1',
        platforms: { 'linux/amd64': { name: 'driver', sha256: 'b'.repeat(64), byteLength: 4200000 } },
      },
    },
  }),
  makeMarketplacePlugin({
    id: 'opensoha.k8s-finops-panel',
    name: 'K8s Cost & Rightsizing Panel',
    version: '0.1.6',
    type: 'ui-extension',
    description: '基于 @opensoha/plugin-ui-sdk 构建的沙箱工作台面板，实时展示集群请求配额与闲置节点建议。',
    runtimeMode: 'manifest-only',
    slots: ['observe.signal-provider'],
    riskLevel: 'read',
    installed: true,
    capabilities: { resources: ['finops.cluster.summary', 'finops.namespace.cost'] },
    extensionPoints: { web: { workbenchPanels: ['finops-overview', 'node-rightsizing'] } },
    components: { web: { entry: 'dist/panel.html' } },
  }),
  makeMarketplacePlugin({
    id: 'opensoha.incident-pager-connector',
    name: 'On-Call & Approval Connector',
    version: '0.1.3',
    type: 'connector',
    description: '将告警事件与生产写操作审批单双向同步至飞书、企业微信、Slack 与自定义值班系统。',
    runtimeMode: 'manifest-only',
    slots: ['identity.credential-broker'],
    riskLevel: 'write',
    installed: false,
    assets: { connectors: ['feishu-approval', 'wecom-alert', 'slack-incident'] },
    capabilities: { tools: ['connector.notify', 'connector.approve'] },
  }),
  makeMarketplacePlugin({
    id: 'opensoha.desktop-ztna-diagnostics',
    name: 'Desktop ZTNA Diagnostics Pack',
    version: '0.2.1',
    type: 'diagnostic',
    description: '为 Soha Desktop App 提供一键 WireGuard 分流路由检测、DNS 冲突诊断与隧道健康面板。',
    runtimeMode: 'manifest-only',
    slots: ['network.proxy-engine'],
    bundleMode: 'dynamic',
    riskLevel: 'read',
    installed: false,
    capabilities: { tools: ['ztna.ping', 'ztna.route.inspect'], prompts: ['ztna-doctor'] },
    extensionPoints: { desktop: { panels: ['ztna-diagnostics'] } },
  }),
  makeMarketplacePlugin({
    id: 'opensoha.ai-provider-pool',
    name: 'Enterprise Model Pool Adapter',
    version: '0.1.5',
    type: 'ai-provider-adapter',
    description: '统一接入多上游模型凭据号池、配额熔断与审计脱敏策略，适配本地 vLLM 与云端模型网关。',
    runtimeMode: 'manifest-only',
    slots: ['ai.auth-provider'],
    bundleMode: 'packaged',
    riskLevel: 'read',
    installed: false,
    assets: { gatewayPolicyPacks: ['pii-redaction', 'token-budget'] },
    capabilities: { tools: ['relay.route.health'] },
  }),
]

function resolveMock(url, method) {
  const pathname = url.pathname
  const p = pathname.replace(/^\/api\/v1/, '')

  // ── Auth & Shell Chrome ──
  if (p === '/auth/refresh' || p === '/auth/refresh/application-workbench') {
    const session = {
      tokens: {
        accessToken: 'showcase-synthetic-token',
        refreshToken: 'showcase-synthetic-refresh',
        tokenType: 'Bearer',
        expiresIn: 3600,
        expiresAt: '2099-01-01T00:00:00Z',
      },
      user: {
        userId: 'usr-ops-lead',
        userName: 'opensoha',
        displayName: 'OpenSoha Ops',
        email: 'ops@opensoha.example',
        roles: ['admin'],
        teams: ['platform-sre'],
        projects: ['retail'],
        tags: ['sre'],
      },
    }
    return { body: { data: p.endsWith('application-workbench') ? { session } : session } }
  }

  if (p === '/access/permission-snapshot') {
    return {
      body: {
        data: {
          permissionKeys: ALL_PERMISSIONS,
          visibleMenuIds: VISIBLE_MENUS.map((m) => m.id),
          visibleMenus: VISIBLE_MENUS,
        },
      },
    }
  }

  if (p === '/settings/branding') {
    return {
      body: {
        data: {
          appTitle: 'OpenSoha',
          sidebarTitle: 'OpenSoha',
          loginLogoUrl: '',
          expandedLogoUrl: '',
          collapsedLogoUrl: '',
          faviconUrl: '',
        },
      },
    }
  }

  if (p === '/modules') {
    return {
      body: {
        data: [
          'platform',
          'compute',
          'virtualization',
          'docker',
          'delivery',
          'observability',
          'ai',
          'identity',
          'network-access',
          'plugins',
        ].map((id) => ({ descriptor: { id, name: id }, enabled: true })),
      },
    }
  }

  if (p === '/announcements/inbox') return { body: { data: { items: [], unreadCount: 0 } } }
  if (p === '/portal/inbox') {
    return {
      body: {
        data: {
          items: [],
          counts: { totalActionable: 2, submittedPending: 1, delivery: 1, appHosting: 0, networkAccess: 0, heya: 0, aiGateway: 1 },
          degradedSources: [],
        },
      },
    }
  }
  if (p === '/portal/onboarding') {
    return { body: { data: { dismissed: true, completedCount: 5, totalCount: 5, allCompleted: true, steps: [], updatedAt: NOW } } }
  }
  if (p === '/space-map/activity' && method === 'POST') return { status: 204, body: {} }
  if (p === '/copilot/workbench/runtime-profiles') return { body: { items: [] } }
  if (p === '/extensions/runtime') return { body: { data: [] } }

  // ── 1. Zero-Trust VPN & Network Access Dashboard (/network-access/vpn/dashboard) ──
  if (p === '/network-access/vpn/profiles') {
    return {
      body: {
        data: [
          { id: 'prof-ztna', revision: 4, configuration: { name: '研发内网 ZTNA 分流' } },
          { id: 'prof-ops', revision: 2, configuration: { name: '生产运维专网接入' } },
        ],
      },
    }
  }

  if (p === '/network-access/vpn/dashboard') {
    return {
      body: {
        data: {
          from: '2026-12-06T08:00:00Z',
          to: NOW,
          asOf: NOW,
          partial: false,
          telemetryAvailable: true,
          activeSessions: 48,
          availableGateways: 4,
          totalGateways: 4,
          attempts: 512,
          successes: 510,
          fallbacks: 3,
          latencyP50Ms: 14.2,
          latencyP95Ms: 31.8,
          uploadBytesPerSecond: 18_420,
          downloadBytesPerSecond: 64_280,
          gateways: [
            {
              gatewayId: 'gw-cn-east-01',
              name: 'gw-cn-east-01 (华东 WireGuard)',
              region: 'cn-east',
              providerCode: 'wireguard',
              providerName: 'Linux WireGuard',
              healthy: true,
              activeSessions: 22,
              maxSessions: 120,
              successes: 238,
              attempts: 239,
              fallbacks: 1,
              latencyP50Ms: 11.4,
              latencyP95Ms: 24.6,
              measuredAt: RECENT_1,
            },
            {
              gatewayId: 'gw-hq-office',
              name: 'gw-hq-office (总部机房专线)',
              region: 'cn-north',
              providerCode: 'wireguard',
              providerName: 'Linux WireGuard',
              healthy: true,
              activeSessions: 14,
              maxSessions: 80,
              successes: 146,
              attempts: 146,
              fallbacks: 0,
              latencyP50Ms: 8.6,
              latencyP95Ms: 18.2,
              measuredAt: RECENT_1,
            },
            {
              gatewayId: 'gw-cn-south-02',
              name: 'gw-cn-south-02 (华南容灾网关)',
              region: 'cn-south',
              providerCode: 'wireguard',
              providerName: 'Linux WireGuard',
              healthy: true,
              activeSessions: 8,
              maxSessions: 100,
              successes: 84,
              attempts: 85,
              fallbacks: 1,
              latencyP50Ms: 19.5,
              latencyP95Ms: 38.4,
              measuredAt: RECENT_1,
            },
            {
              gatewayId: 'gw-edge-west',
              name: 'gw-edge-west (西部边缘接入)',
              region: 'cn-west',
              providerCode: 'wireguard',
              providerName: 'Linux WireGuard',
              healthy: true,
              activeSessions: 4,
              maxSessions: 60,
              successes: 42,
              attempts: 42,
              fallbacks: 1,
              latencyP50Ms: 23.1,
              latencyP95Ms: 41.2,
              measuredAt: RECENT_2,
            },
          ],
          sessions: [
            { sessionId: 'vs-101', decisionId: 'dec-1', subjectId: 'alice.ops', deviceId: 'macbook-pro-7f3a', profileName: '生产运维专网接入', selection: 'auto', gatewayName: 'gw-cn-east-01', mode: 'external_vpn_ztna', tunnelIP: '100.64.12.18', state: 'active', lastHandshakeAt: RECENT_1 },
            { sessionId: 'vs-102', decisionId: 'dec-2', subjectId: 'chen.sre', deviceId: 'thinkpad-x1-9b2c', profileName: '研发内网 ZTNA 分流', selection: 'auto', gatewayName: 'gw-hq-office', mode: 'external_vpn', tunnelIP: '100.64.12.24', state: 'active', lastHandshakeAt: RECENT_1 },
            { sessionId: 'vs-103', decisionId: 'dec-3', subjectId: 'lin.dev', deviceId: 'mac-studio-4d1e', profileName: '研发内网 ZTNA 分流', selection: 'pinned', gatewayName: 'gw-cn-south-02', mode: 'external_vpn_ztna', tunnelIP: '100.64.12.31', state: 'active', lastHandshakeAt: RECENT_2 },
          ],
          decisions: [
            { id: 'dec-1', createdAt: RECENT_1, strategy: 'lowest_rtt_healthy', reasonCode: 'selected_primary_gateway', state: 'allowed' },
            { id: 'dec-2', createdAt: RECENT_2, strategy: 'site_affinity', reasonCode: 'matched_hq_office', state: 'allowed' },
          ],
          series: [
            { at: '2026-12-06T08:00:00Z', attempts: 78, successes: 78, fallbacks: 0, uploadBytes: 14_200_000, downloadBytes: 51_000_000, latencyP50Ms: 13.8, latencyP95Ms: 29.4 },
            { at: '2026-12-06T08:15:00Z', attempts: 84, successes: 84, fallbacks: 1, uploadBytes: 16_800_000, downloadBytes: 58_400_000, latencyP50Ms: 14.6, latencyP95Ms: 32.1 },
            { at: '2026-12-06T08:30:00Z', attempts: 96, successes: 95, fallbacks: 1, uploadBytes: 21_500_000, downloadBytes: 72_100_000, latencyP50Ms: 15.2, latencyP95Ms: 34.8 },
            { at: '2026-12-06T08:45:00Z', attempts: 124, successes: 124, fallbacks: 1, uploadBytes: 19_200_000, downloadBytes: 66_900_000, latencyP50Ms: 14.0, latencyP95Ms: 31.0 },
            { at: NOW, attempts: 130, successes: 129, fallbacks: 0, uploadBytes: 18_400_000, downloadBytes: 64_200_000, latencyP50Ms: 14.2, latencyP95Ms: 31.8 },
          ],
        },
      },
    }
  }

  // ── 2. Kubernetes 2D Traffic Topology (/network/topology) ──
  if (p === '/clusters') {
    return {
      body: {
        data: [
          {
            id: 'cluster-prod-east',
            name: 'prod-cn-east',
            region: 'standard_kubernetes',
            environment: 'production',
            labels: { tier: 'production', provider: 'standard_kubernetes' },
            connectionMode: 'agent',
            version: 'v1.31.4',
            health: { status: 'healthy' },
            createdAt: RECENT_3,
            updatedAt: NOW,
          },
          {
            id: 'cluster-staging-west',
            name: 'staging-k3s-west',
            region: 'k3s',
            environment: 'staging',
            labels: { tier: 'staging', provider: 'k3s' },
            connectionMode: 'agent',
            version: 'v1.31.2+k3s1',
            health: { status: 'healthy' },
            createdAt: RECENT_3,
            updatedAt: NOW,
          },
        ],
      },
    }
  }

  if (p === '/clusters/capabilities') {
    return {
      body: {
        data: [
          { key: 'network.inventory', label: '网络清单', riskLevel: 'read', requiresApproval: false, agent: { status: 'available' }, direct: { status: 'available' } },
          { key: 'workload.read', label: '工作负载读取', riskLevel: 'read', requiresApproval: false, agent: { status: 'available' }, direct: { status: 'available' } },
          { key: 'workload.mutations', label: '工作负载变更', riskLevel: 'mutate', requiresApproval: true, agent: { status: 'available' }, direct: { status: 'available' } },
          { key: 'resource.yaml.apply', label: 'YAML 应用与删除', riskLevel: 'high', requiresApproval: true, agent: { status: 'available' }, direct: { status: 'available' } },
        ],
      },
    }
  }

  if (p.match(/^\/clusters\/[^/]+\/namespaces$/)) {
    return {
      body: {
        data: [
          { name: 'retail-prod', status: 'Active', labels: { env: 'prod' } },
          { name: 'payments', status: 'Active', labels: { env: 'prod' } },
          { name: 'monitoring', status: 'Active', labels: { tier: 'ops' } },
        ],
      },
    }
  }

  if (p.match(/^\/clusters\/[^/]+\/network\/topology$/)) {
    return {
      body: {
        data: {
          clusterId: 'cluster-prod-east',
          namespace: 'retail-prod',
          graphVersion: 'v1',
          source: 'kubernetes-snapshot',
          generatedAt: NOW,
          summary: {
            entryCount: 2,
            routeCount: 3,
            serviceCount: 3,
            backendPodCount: 6,
            pendingRouteCount: 0,
            missingServiceCount: 0,
          },
          nodes: [
            { id: 'entry-shop', type: 'entry', label: 'shop.opensoha.example', provider: 'kubernetes', protocol: 'HTTPS', resolutionState: 'resolved' },
            { id: 'entry-api', type: 'entry', label: 'api.opensoha.example', provider: 'gateway', protocol: 'HTTPS', resolutionState: 'resolved' },
            { id: 'route-checkout', type: 'route', label: '/checkout → canary', provider: 'gateway', protocol: 'HTTP', resolutionState: 'resolved' },
            { id: 'route-orders', type: 'route', label: '/v1/orders/*', provider: 'gateway', protocol: 'gRPC', resolutionState: 'resolved' },
            { id: 'svc-checkout', type: 'service', label: 'checkout-web', provider: 'kubernetes', resolutionState: 'resolved', resource: { clusterId: 'cluster-prod-east', apiVersion: 'v1', kind: 'Service', name: 'checkout-web', namespace: 'retail-prod', scopeMode: 'namespace' } },
            { id: 'svc-order', type: 'service', label: 'order-api', provider: 'kubernetes', resolutionState: 'resolved', resource: { clusterId: 'cluster-prod-east', apiVersion: 'v1', kind: 'Service', name: 'order-api', namespace: 'retail-prod', scopeMode: 'namespace' } },
            { id: 'svc-payment', type: 'service', label: 'payment-api', provider: 'kubernetes', resolutionState: 'resolved', resource: { clusterId: 'cluster-prod-east', apiVersion: 'v1', kind: 'Service', name: 'payment-api', namespace: 'retail-prod', scopeMode: 'namespace' } },
            { id: 'pod-co-1', type: 'pod', label: 'checkout-web-7f8a-01', provider: 'kubernetes', resolutionState: 'resolved' },
            { id: 'pod-co-2', type: 'pod', label: 'checkout-web-7f8a-02', provider: 'kubernetes', resolutionState: 'resolved' },
            { id: 'pod-or-1', type: 'pod', label: 'order-api-9d4c-01', provider: 'kubernetes', resolutionState: 'resolved' },
            { id: 'pod-or-2', type: 'pod', label: 'order-api-9d4c-02', provider: 'kubernetes', resolutionState: 'resolved' },
            { id: 'pod-pm-1', type: 'pod', label: 'payment-api-5b1e-01', provider: 'kubernetes', resolutionState: 'resolved' },
            { id: 'pod-pm-2', type: 'pod', label: 'payment-api-5b1e-02', provider: 'kubernetes', resolutionState: 'resolved' },
          ],
          edges: [
            { id: 'e1', source: 'entry-shop', target: 'route-checkout', relation: 'routes', protocol: 'HTTPS', port: '443', resolutionState: 'resolved' },
            { id: 'e2', source: 'entry-api', target: 'route-orders', relation: 'routes', protocol: 'HTTPS', port: '443', resolutionState: 'resolved' },
            { id: 'e3', source: 'route-checkout', target: 'svc-checkout', relation: 'weights', protocol: 'HTTP', port: '8080', weight: 80, totalWeight: 100, resolutionState: 'resolved' },
            { id: 'e4', source: 'route-checkout', target: 'svc-order', relation: 'weights', protocol: 'HTTP', port: '8080', weight: 20, totalWeight: 100, resolutionState: 'resolved' },
            { id: 'e5', source: 'route-orders', target: 'svc-order', relation: 'weights', protocol: 'gRPC', port: '9090', weight: 70, totalWeight: 100, resolutionState: 'resolved' },
            { id: 'e6', source: 'route-orders', target: 'svc-payment', relation: 'weights', protocol: 'gRPC', port: '9090', weight: 30, totalWeight: 100, resolutionState: 'resolved' },
            { id: 'e7', source: 'svc-checkout', target: 'pod-co-1', relation: 'resolves', resolutionState: 'resolved' },
            { id: 'e8', source: 'svc-checkout', target: 'pod-co-2', relation: 'resolves', resolutionState: 'resolved' },
            { id: 'e9', source: 'svc-order', target: 'pod-or-1', relation: 'resolves', resolutionState: 'resolved' },
            { id: 'e10', source: 'svc-order', target: 'pod-or-2', relation: 'resolves', resolutionState: 'resolved' },
            { id: 'e11', source: 'svc-payment', target: 'pod-pm-1', relation: 'resolves', resolutionState: 'resolved' },
            { id: 'e12', source: 'svc-payment', target: 'pod-pm-2', relation: 'resolves', resolutionState: 'resolved' },
          ],
          coverage: [
            { sourceId: 'kubernetes.ingresses', provider: 'kubernetes', state: 'available', observedAt: NOW },
            { sourceId: 'gateway.httproutes', provider: 'gateway', state: 'available', observedAt: NOW },
            { sourceId: 'kubernetes.services', provider: 'kubernetes', state: 'available', observedAt: NOW },
            { sourceId: 'kubernetes.endpointslices', provider: 'kubernetes', state: 'available', observedAt: NOW },
          ],
        },
      },
    }
  }

  // ── 3. Delivery Execution Board (/execution-history) ──
  if (p === '/applications') {
    return {
      body: {
        data: [
          { id: 'retail', key: 'retail', name: '零售业务中心', group: '核心电商', ownerTeam: '零售研发', enabled: true, version: 4, serviceCount: 8, createdAt: RECENT_3, updatedAt: RECENT_1 },
          { id: 'analytics', key: 'analytics', name: '实时数据平台', group: '数据工程', ownerTeam: '数据团队', enabled: true, version: 2, serviceCount: 5, createdAt: RECENT_3, updatedAt: RECENT_2 },
          { id: 'billing', key: 'billing', name: '账单结算中心', group: '核心交易', ownerTeam: '支付工程', enabled: true, version: 3, serviceCount: 4, createdAt: RECENT_3, updatedAt: RECENT_2 },
        ],
      },
    }
  }

  if (p === '/application-environments' || p === '/delivery/environments') {
    return {
      body: {
        data: [
          { id: 'dev', key: 'dev', name: '开发环境', isProduction: false, requiresApproval: false },
          { id: 'test', key: 'test', name: '测试环境', isProduction: false, requiresApproval: false },
          { id: 'prod', key: 'prod', name: '生产环境', isProduction: true, requiresApproval: true },
        ],
      },
    }
  }

  if (p === '/workflows') return { body: { data: [] } }

  if (p === '/delivery/execution-history') {
    const items = [
      {
        kind: 'application',
        id: 'wf-run-419',
        createdAt: RECENT_1,
        application: {
          id: 'wf-run-419',
          applicationId: 'retail',
          workflowName: 'retail-prod 金丝雀灰度发布 v2.4.2',
          clusterId: 'prod-cn-east',
          namespace: 'retail-prod',
          deploymentName: 'order-api',
          status: 'running',
          metadata: { applicationName: '零售业务中心' },
          steps: [
            { name: 'Buildpacks 镜像构建与签名', status: 'succeeded' },
            { name: 'Helm Chart 差异校验', status: 'succeeded' },
            { name: '灰度 25% 流量健康探针', status: 'running' },
            { name: '生产全量切换与回滚点锁定', status: 'pending' },
          ],
          nodeRuns: [
            { name: 'Buildpacks 镜像构建与签名', status: 'succeeded' },
            { name: 'Helm Chart 差异校验', status: 'succeeded' },
            { name: '灰度 25% 流量健康探针', status: 'running' },
            { name: '生产全量切换与回滚点锁定', status: 'pending' },
          ],
          createdAt: RECENT_1,
          updatedAt: RECENT_1,
        },
      },
      {
        kind: 'application',
        id: 'wf-run-418',
        createdAt: RECENT_1,
        application: {
          id: 'wf-run-418',
          applicationId: 'billing',
          workflowName: '账单结算中心 生产全量放行 v3.1.0',
          clusterId: 'prod-cn-east',
          namespace: 'payments',
          deploymentName: 'settlement-core',
          status: 'waiting_approval',
          metadata: { applicationName: '账单结算中心' },
          steps: [
            { name: '制品 SHA-256 校验通过', status: 'succeeded' },
            { name: '预发回归测试 142/142 通过', status: 'succeeded' },
            { name: '值班 SRE 生产发布审批门禁', status: 'waiting_approval' },
            { name: 'Server-Side Apply 滚动更新', status: 'pending' },
          ],
          nodeRuns: [
            { name: '制品 SHA-256 校验通过', status: 'succeeded' },
            { name: '预发回归测试 142/142 通过', status: 'succeeded' },
            { name: '值班 SRE 生产发布审批门禁', status: 'waiting_approval' },
            { name: 'Server-Side Apply 滚动更新', status: 'pending' },
          ],
          createdAt: RECENT_2,
          updatedAt: RECENT_1,
        },
      },
      {
        kind: 'batch',
        id: 'batch-2026-1206',
        createdAt: RECENT_2,
        batch: {
          id: 'batch-2026-1206',
          status: 'running',
          serviceCount: 4,
          targetCount: 2,
          buildCount: 4,
          partialView: false,
          createdBy: 'release-lead@opensoha.example',
          updatedAt: RECENT_1,
          definition: { name: '核心交易协同发布批次 #12' },
          targets: [
            { applicationName: '零售业务中心', serviceName: 'checkout-web', target: { applicationId: 'retail' } },
            { applicationName: '零售业务中心', serviceName: 'order-api', target: { applicationId: 'retail' } },
            { applicationName: '账单结算中心', serviceName: 'payment-api', target: { applicationId: 'billing' } },
          ],
          nodes: [
            { name: '制品聚合校验', stage: 'build', status: 'succeeded' },
            { name: '华东集群灰度', stage: 'deploy', status: 'succeeded' },
            { name: '华东全量验证', stage: 'verify', status: 'running' },
            { name: '边缘集群同步', stage: 'deploy', status: 'pending' },
          ],
        },
      },
      {
        kind: 'application',
        id: 'wf-run-417',
        createdAt: RECENT_3,
        application: {
          id: 'wf-run-417',
          applicationId: 'analytics',
          workflowName: 'realtime-ingest 流处理升级 v1.9.1',
          clusterId: 'staging-k3s-west',
          namespace: 'analytics-test',
          deploymentName: 'stream-worker',
          status: 'succeeded',
          metadata: { applicationName: '实时数据平台' },
          steps: [
            { name: 'OCI 镜像构建', status: 'succeeded' },
            { name: 'Server-Side Apply 部署', status: 'succeeded' },
            { name: '冒烟与探针验收', status: 'succeeded' },
          ],
          nodeRuns: [
            { name: 'OCI 镜像构建', status: 'succeeded' },
            { name: 'Server-Side Apply 部署', status: 'succeeded' },
            { name: '冒烟与探针验收', status: 'succeeded' },
          ],
          createdAt: RECENT_3,
          updatedAt: RECENT_2,
        },
      },
      {
        kind: 'build',
        id: 'bld-882',
        createdAt: RECENT_3,
        build: {
          id: 'bld-882',
          applicationId: 'retail',
          sourceSystem: 'buildpacks',
          status: 'succeeded',
          metadata: {
            buildSourceName: 'checkout-web · Buildpacks',
            applicationName: '零售业务中心',
            serviceName: 'checkout-web',
            refName: 'release/v2.4.2',
            imageTag: 'registry.opensoha.example/retail/checkout-web:v2.4.2',
          },
          createdAt: RECENT_4,
          startedAt: RECENT_4,
          finishedAt: '2026-12-06T07:52:48Z',
          updatedAt: RECENT_3,
        },
      },
      {
        kind: 'application',
        id: 'wf-run-416',
        createdAt: RECENT_4,
        application: {
          id: 'wf-run-416',
          applicationId: 'retail',
          workflowName: 'retail-prod 稳定版基线发布 v2.4.1',
          clusterId: 'prod-cn-east',
          namespace: 'retail-prod',
          deploymentName: 'gateway',
          status: 'succeeded',
          metadata: { applicationName: '零售业务中心' },
          steps: [
            { name: '制品签名验证', status: 'succeeded' },
            { name: '滚动更新与就绪检查', status: 'succeeded' },
          ],
          nodeRuns: [
            { name: '制品签名验证', status: 'succeeded' },
            { name: '滚动更新与就绪检查', status: 'succeeded' },
          ],
          createdAt: RECENT_5,
          updatedAt: RECENT_4,
        },
      },
    ]
    return { body: { data: { items, total: items.length } } }
  }

  // ── 4. Observability Alerts & Incident Response (/monitoring-workbench/alerts) ──
  if (p === '/alert-events') {
    return {
      body: {
        data: [
          {
            id: 'al-2091',
            title: 'CheckoutAPI High P99 Latency',
            severity: 'critical',
            status: 'firing',
            currentState: 'firing',
            sourceSystem: 'Prometheus',
            sourceType: 'metrics',
            clusterId: 'prod-cn-east',
            namespace: 'retail-prod',
            service: 'checkout-api',
            summary: 'P99 耗时 1.84s > 800ms（3 Pod 受影响，关联发布 #418）',
            startsAt: RECENT_1,
            lastSeenAt: NOW,
          },
          {
            id: 'al-2090',
            title: 'PostgreSQL Connection Pool Saturation > 85%',
            severity: 'warning',
            status: 'firing',
            currentState: 'firing',
            sourceSystem: 'Prometheus',
            sourceType: 'metrics',
            clusterId: 'prod-cn-east',
            namespace: 'retail-prod',
            service: 'order-api',
            summary: '连接池 88/100，慢查询命中 412 次，已生成证据包',
            startsAt: RECENT_2,
            lastSeenAt: RECENT_1,
          },
          {
            id: 'al-2089',
            title: 'Pod Readiness Probe Failed (x5)',
            severity: 'warning',
            status: 'acknowledged',
            currentState: 'acknowledged',
            sourceSystem: 'Kubernetes',
            sourceType: 'events',
            clusterId: 'prod-cn-east',
            namespace: 'retail-prod',
            service: 'checkout-worker',
            summary: 'checkout-worker-6f8b /healthz 返回 503，SRE 已认领',
            startsAt: RECENT_2,
            lastSeenAt: RECENT_1,
          },
          {
            id: 'al-2088',
            title: 'Loki Error Log Burst: Upstream Timeout',
            severity: 'warning',
            status: 'firing',
            currentState: 'firing',
            sourceSystem: 'Loki',
            sourceType: 'logs',
            clusterId: 'prod-cn-east',
            namespace: 'payments',
            service: 'payment-api',
            summary: '上游超时 5m 内 64 次，关联 OTLP Trace #9f2a',
            startsAt: RECENT_3,
            lastSeenAt: RECENT_2,
          },
          {
            id: 'al-2087',
            title: 'WireGuard Gateway Handshake Drift',
            severity: 'info',
            status: 'resolved',
            currentState: 'resolved',
            sourceSystem: 'Soha NetOps',
            sourceType: 'telemetry',
            clusterId: 'edge-idc-north',
            namespace: 'network-edge',
            service: 'gw-edge-west',
            summary: '边缘握手抖动 68ms，已自动切主入口并恢复 23ms',
            startsAt: RECENT_4,
            lastSeenAt: RECENT_3,
          },
          {
            id: 'al-2086',
            title: 'Node Memory Pressure Recovered',
            severity: 'info',
            status: 'resolved',
            currentState: 'resolved',
            sourceSystem: 'Prometheus',
            sourceType: 'metrics',
            clusterId: 'prod-cn-east',
            namespace: 'monitoring',
            service: 'node-exporter',
            summary: 'node-east-03 内存水位回落至 61%，自愈策略已完成',
            startsAt: RECENT_5,
            lastSeenAt: RECENT_4,
          },
          {
            id: 'al-2085',
            title: 'Ingress TLS Certificate Renewal Verified',
            severity: 'info',
            status: 'resolved',
            currentState: 'resolved',
            sourceSystem: 'CertManager',
            sourceType: 'events',
            clusterId: 'prod-cn-east',
            namespace: 'ingress-edge',
            service: 'shop-ingress',
            summary: 'shop.opensoha.example 证书自动续期完成（余 89 天）',
            startsAt: RECENT_5,
            lastSeenAt: RECENT_5,
          },
        ],
      },
    }
  }

  if (p === '/healing-policies') {
    return {
      body: {
        data: [
          { id: 'hp-restart', name: '受控滚动重启并采集堆快照', enabled: true },
          { id: 'hp-scale', name: '自动扩容副本数（需人工审批）', enabled: true },
        ],
      },
    }
  }

  // ── 5. AI & MCP Gateway Capability Manifest (/ai-gateway/manifest) ──
  if (p === '/ai-gateway/ai-clients') {
    return {
      body: {
        data: [
          { id: 'cli-codex', name: 'Codex CLI (Platform SRE)', clientType: 'mcp_stdio', enabled: true, status: 'active', updatedAt: RECENT_1 },
          { id: 'cli-claude', name: 'Claude Code (Release Team)', clientType: 'mcp_stdio', enabled: true, status: 'active', updatedAt: RECENT_2 },
          { id: 'cli-cursor', name: 'Cursor IDE (App Dev)', clientType: 'mcp_stdio', enabled: true, status: 'active', updatedAt: RECENT_3 },
        ],
      },
    }
  }

  if (p === '/ai-gateway/capabilities' || p === '/ai-gateway/manifest') {
    return {
      body: {
        data: {
          version: 'opensoha.dev/mcp-gateway-manifest/v1',
          generatedAt: NOW,
          principal: {
            userId: 'usr-ops-lead',
            userName: 'opensoha (platform-sre)',
            roles: ['platform-admin', 'sre-oncall'],
          },
          permissionKeys: ALL_PERMISSIONS,
          summary: {
            toolCount: 8,
            skillCount: 4,
            resourceCount: 12,
            promptCount: 6,
            deniedCount: 2,
          },
          skills: [
            { id: 'k8s-sre-triage', name: 'K8s 故障排查', version: '0.1.4' },
            { id: 'delivery-release-guard', name: '发布护栏检查', version: '0.1.4' },
            { id: 'network-ztna-audit', name: '零信任访问审计', version: '0.1.4' },
            { id: 'incident-rca-bundle', name: '告警证据包聚合', version: '0.1.2' },
          ],
          tools: [
            { name: 'k8s.pods.list', title: '查询集群 Pod 状态与重启计数', domain: 'kubernetes', action: 'list', riskLevel: 'read', requiresApproval: false, requiredScopes: ['cluster:prod-cn-east', 'ns:retail-prod'] },
            { name: 'k8s.pods.logs', title: '采集脱敏容器日志（屏蔽密钥）', domain: 'kubernetes', action: 'read', riskLevel: 'read', requiresApproval: false, requiredScopes: ['cluster:prod-cn-east', 'redact:secrets'] },
            { name: 'monitoring.alerts.list', title: '检索活跃告警与关联发布证据', domain: 'observe', action: 'query', riskLevel: 'read', requiresApproval: false, requiredScopes: ['observe.alerts.view'] },
            { name: 'delivery.plan.confirm', title: '确认交付计划并下发 Runner 执行', domain: 'delivery', action: 'confirm', riskLevel: 'write', requiresApproval: true, requiredScopes: ['env:prod', 'approval:sre'] },
            { name: 'delivery.rollback.run', title: '触发生产受控回滚并写入审计', domain: 'delivery', action: 'rollback', riskLevel: 'high', requiresApproval: true, requiredScopes: ['env:prod', 'approval:sre'] },
            { name: 'k8s.deployment.scale', title: '调整工作负载副本数并记录变更', domain: 'kubernetes', action: 'mutate', riskLevel: 'write', requiresApproval: true, requiredScopes: ['cluster:prod-cn-east', 'approval:ops'] },
            { name: 'network.vpn.sessions.list', title: '查看 ZTNA 租约与网关延迟', domain: 'network', action: 'list', riskLevel: 'read', requiresApproval: false, requiredScopes: ['network_access.vpn_sessions.view'] },
            { name: 'assistant_mesh.assets.list', title: '检索团队排障经验卡与复盘资产', domain: 'mesh', action: 'read', riskLevel: 'read', requiresApproval: false, requiredScopes: ['team:platform-sre'] },
          ],
        },
      },
    }
  }

  if (
    p === '/ai-gateway/tool-grants' ||
    p === '/ai-gateway/access-policies' ||
    p === '/ai-gateway/skill-bindings' ||
    p === '/ai-gateway/approval-requests' ||
    p === '/ai-gateway/audit-logs' ||
    p === '/ai-gateway/personal-access-tokens' ||
    p === '/ai-gateway/service-accounts' ||
    p === '/ai-gateway/service-account-tokens' ||
    p === '/ai-gateway/relay/upstreams' ||
    p === '/ai-gateway/relay/model-routes' ||
    p === '/ai-gateway/relay/model-calls'
  ) {
    return { body: { data: [], items: [] } }
  }

  if (p === '/ai-gateway/governance/status') {
    return { body: { data: { windowHours: 24, totalInvocations: 342, allowedCount: 318, deniedCount: 16, pendingApprovalCount: 2 } } }
  }

  if (p === '/ai-gateway/relay/metrics') {
    return { body: { data: { requestsToday: 1284, totalCalls: 18420, successRate: 0.994 } } }
  }

  // ── 6. Plugin Marketplace (/plugins/marketplace) ──
  if (p === '/plugins/marketplace') {
    return {
      body: {
        items: MARKETPLACE_PLUGINS,
        data: MARKETPLACE_PLUGINS,
        sources: [{ id: 'opensoha-official', name: 'OpenSoha Official', status: 'healthy' }],
      },
    }
  }

  if (p === '/plugins/installed') {
    return { body: { data: MARKETPLACE_PLUGINS.filter((item) => item.installed) } }
  }

  if (p === '/plugins/updates') return { body: { items: [], data: [] } }

  return undefined
}

const TARGETS = [
  { id: 'access', route: '/network-access/vpn/dashboard' },
  { id: 'compute', route: '/network/topology' },
  { id: 'delivery', route: '/execution-history' },
  { id: 'observability', route: '/monitoring-workbench/alerts' },
  { id: 'ai', route: '/ai-gateway/manifest' },
  { id: 'marketplace', route: '/plugins/marketplace' },
]

async function pngBufferToWebp(page, pngBuffer) {
  const b64 = pngBuffer.toString('base64')
  const webpDataUrl = await page.evaluate(async (base64) => {
    const img = new Image()
    img.src = `data:image/png;base64,${base64}`
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    return canvas.toDataURL('image/webp', 0.9)
  }, b64)
  return Buffer.from(webpDataUrl.replace(/^data:image\/webp;base64,/, ''), 'base64')
}

async function main() {
  await mkdir(outputDir, { recursive: true })
  const { server, baseURL } = await startStaticServer(webDistDir)
  const { chromium } = requireFromWeb('@playwright/test')
  const chromeCandidates = [
    process.env.CHROME_EXECUTABLE,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].filter(Boolean)
  const executablePath = chromeCandidates.find((candidate) => existsSync(candidate))
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  })

  try {
    const context = await browser.newContext({
      viewport: { width: 1360, height: 850 },
      deviceScaleFactor: 1.5,
      locale: 'zh-CN',
      timezoneId: 'Asia/Shanghai',
      colorScheme: 'dark',
    })

    await context.addInitScript(() => {
      localStorage.setItem(
        'soha-prefs',
        JSON.stringify({
          state: {
            sidebarCollapsed: false,
            themeMode: 'dark',
            darkCanvasColor: '#080c14',
            accentColor: '#1677ff',
            localeCode: 'zh_CN',
            companionBubbleEnabled: false,
            dualRailStage: 'rail-only',
          },
          version: 5,
        }),
      )
      localStorage.setItem(
        'soha-scope',
        JSON.stringify({ state: { clusterId: 'cluster-prod-east', namespace: 'retail-prod' }, version: 0 }),
      )
    })

    const unmocked = new Set()
    await context.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.origin !== baseURL) {
        return route.abort('blockedbyclient')
      }
      if (!url.pathname.startsWith('/api/')) {
        return route.continue()
      }
      const res = resolveMock(url, request.method())
      if (!res) {
        unmocked.add(`${request.method()} ${url.pathname}${url.search}`)
        return route.fulfill({ status: 200, json: { data: [], items: [] } })
      }
      return route.fulfill({ status: res.status ?? 200, json: res.body })
    })

    const page = await context.newPage()
    const converterPage = await context.newPage()

    let currentTarget = ''
    const pageErrors = []
    page.on('pageerror', (error) => {
      pageErrors.push(`[${currentTarget}] PAGEERROR: ${error.message}`)
    })
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text()
        if (!text.includes('ERR_BLOCKED_BY_CLIENT')) {
          pageErrors.push(`[${currentTarget}] CONSOLE: ${text}`)
        }
      }
    })

    for (const target of TARGETS) {
      currentTarget = target.id
      await page.goto(`${baseURL}${target.route}`, { waitUntil: 'networkidle' })
      await page.waitForTimeout(800)
      await page
        .waitForFunction(() => document.querySelectorAll('.ant-spin-spinning').length === 0, null, { timeout: 3000 })
        .catch(() => {})
      await page.waitForTimeout(300)

      const actualPath = new URL(page.url()).pathname
      const expectedPath = target.route.split('?')[0]
      const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 400))
      const hasErrorBoundary = bodyText.includes('页面渲染失败')

      const png = await page.screenshot({ type: 'png' })
      const webp = await pngBufferToWebp(converterPage, png)
      const outFile = path.join(outputDir, `${target.id}.webp`)
      await writeFile(outFile, webp)

      const statusFlag = hasErrorBoundary ? 'ERROR_BOUNDARY' : actualPath !== expectedPath ? `REDIRECTED(${actualPath})` : 'OK'
      console.log(`Captured ${target.id}.webp (${Math.round(webp.length / 1024)} KB) [${statusFlag}] <- ${target.route}`)
    }

    if (pageErrors.length > 0) {
      console.log('\nPage/Console errors:')
      for (const err of pageErrors) console.log(`  - ${err}`)
    } else {
      console.log('\nZero page/console errors!')
    }

    if (unmocked.size > 0) {
      console.log('\nUnmocked API endpoints (returned empty fallback):')
      for (const item of [...unmocked].sort()) console.log(`  - ${item}`)
    } else {
      console.log('All API requests matched explicit mocks!')
    }
  } finally {
    await browser.close()
    server.close()
  }
}

await main()
