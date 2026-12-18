// Keep in sync with content/{zh,en}/tutorials/first-deploy.md; scripts/verify-docs-drift.mjs checks this.
export const quickStartCommand = [
  'git clone --branch v0.1.16 --depth 1 https://github.com/opensoha/soha.git',
  'cd soha',
  'SOHA_IMAGE=ghcr.io/opensoha/soha:v0.1.16 \\',
  '  docker compose -f deploy/docker-compose.yaml up -d --no-build --wait soha',
].join('\n')

export const mcpQuickStartCommand = [
  'npx -y @opensoha/cli@latest setup --client codex --mode both',
  'soha capabilities --output table',
].join('\n')

export const helmQuickStartCommand = [
  'helm repo add opensoha https://opensoha.github.io/soha-helm',
  'helm repo update',
  'helm install soha opensoha/soha --namespace soha --create-namespace',
].join('\n')

export const DEMO_URL = 'https://demo.opensoha.com/'
export const GITHUB_URL = 'https://github.com/opensoha/soha'
export const DOCS_PUBLIC_URL = 'https://docs.opensoha.com/'
export const MAIN_SITE_URL = 'https://opensoha.com/'

export type WorkbenchIconId = 'shield' | 'server' | 'layers' | 'activity' | 'cpu' | 'blocks'

export interface WorkbenchTab {
  id: string
  icon: WorkbenchIconId
  tab: string
  path: string
  title: string
  body: string
  points: [string, string, string]
  linkLabel: string
  href: string
  image: string
  imageAlt: string
}

export interface TopologyFocus {
  id: 'zero-relay' | 'outbound-agent' | 'governed-ops'
  label: string
  summary: string
  activeLeft: number[]
  activeRight: number[]
  centerTags: string[]
}

export interface BentoCopy {
  heading: string
  lead: string
  cli: {
    title: string
    body: string
    clients: Array<{ id: string; label: string; command: string; note: string }>
  }
  approval: {
    title: string
    body: string
    replay: string
    running: string
    steps: Array<{ stage: string; detail: string; status: string }>
  }
  identity: {
    title: string
    body: string
    modes: Array<{ code: string; desc: string }>
  }
  plugins: {
    title: string
    body: string
    command: string
    shapes: Array<{ name: string; desc: string }>
  }
  core: {
    title: string
    body: string
    specs: Array<{ k: string; v: string }>
  }
}

export const marketingCopy = {
  zh: {
    nav: {
      capabilities: '产品能力',
      architecture: '架构',
      ecosystem: '开源生态',
      docs: '文档',
      demo: '演示环境',
      menu: '菜单',
      skip: '跳至主要内容',
      toLight: '切换至浅色主题',
      toDark: '切换至深色主题',
    },
    hero: {
      title: ['开源自托管运维控制面', '解决中小企业运维难题'],
      lead: 'Soha 将内网零信任访问、Kubernetes / 虚拟化 / Docker 资源管理、应用交付、可观测性与受控自动化排障统一到单一权限感知控制面。',
      start: '开始使用',
      demo: '体验在线演示',
      demoHint: 'v0.1.16 · Apache-2.0 · 演示账号 opensoha / opensoha',
      docs: '阅读文档',
      source: '查看源码',
      stackLabel: '支持的基础设施与协议',
      stack: [
        'Kubernetes',
        'KubeVirt & Proxmox VE',
        'Docker & Compose',
        'WireGuard & FreeRADIUS',
        'OIDC / SAML 2.0 / MFA',
        'CLI & MCP',
        'PostgreSQL 18',
        'Go 1.27 单二进制',
      ],
    },
    quickStart: {
      label: '快速启动',
      copy: '复制命令',
      copied: '已复制',
      failed: '复制失败',
      replay: '重放输出',
      modes: [
        {
          id: 'compose',
          label: 'Docker Compose',
          command: quickStartCommand,
          outputs: [
            '[+] Running 2/2  Container pgsql (Healthy) · soha (Healthy)',
            'GET http://localhost:8080/healthz  -> 200 {"postgres":"ok","status":"ok"}',
            'GET http://localhost:8080/readyz   -> 200 {"status":"ready"}',
            'Console ready at http://localhost:8080  (opensoha / opensoha)',
          ],
          note: '默认只监听本机回环地址，单镜像内置 API 与 Web 控制台；开放外部访问前请更换初始凭据与四项系统密钥。',
          linkLabel: '查看完整部署步骤',
          href: '/docs/tutorials/first-deploy',
        },
        {
          id: 'mcp',
          label: 'CLI & MCP',
          command: mcpQuickStartCommand,
          outputs: [
            '✓ Verified native soha binary checksum & cached launcher',
            '✓ Registered MCP stdio server + 9 presets in client config',
            'GATEWAY  k8s.pods.list        read   scope:cluster  audit:on',
            'GATEWAY  delivery.plan.apply  write  approval:req   audit:on',
          ],
          note: '通过 @opensoha/cli 直接操作工作台资源或接入受 RBAC、审批与审计约束的 MCP 协议。',
          linkLabel: 'CLI 与 MCP 教程',
          href: '/docs/tutorials/first-ai-gateway-mcp',
        },
        {
          id: 'helm',
          label: 'Helm / K8s',
          command: helmQuickStartCommand,
          outputs: [
            '"opensoha" has been added to your repositories',
            'NAME: soha  NAMESPACE: soha  STATUS: deployed',
            'Probe /readyz passing · PostgreSQL migrations applied',
            'Install soha-agent on internal clusters for outbound control',
          ],
          note: '支持多副本无状态 API 水平扩展与可选远程 Agent、Identity Outpost、Operator 独立升级。',
          linkLabel: '查看 Kubernetes 部署指南',
          href: '/docs/operations/deployment',
        },
      ],
    },
    workbench: {
      heading: '六个核心工作台，覆盖日常运维全链路',
      lead: '无需在 VPN 后台、K8s 面板、CI 流水线与告警平台之间反复切换，所有操作共享同一套身份、作用域与审计记录。',
      tabListLabel: '探索 Soha 产品能力',
      demoLink: '在演示环境查看',
      connectLink: 'Soha Connect 使用指南',
      expandLabel: '查看大图',
      closeLabel: '关闭预览',
      prevLabel: '上一个工作台',
      nextLabel: '下一个工作台',
      items: [
        {
          id: 'access',
          icon: 'shield',
          tab: '内网与安全',
          path: '/network-access/vpn/dashboard',
          title: '统一身份联邦与零信任内网访问',
          body: '管理员在控制台统一配置 Wi-Fi、有线准入和访问策略。员工在 Soha Connect 打开工作应用，外出时通过 WireGuard VPN 访问获授权的内网资源。',
          points: [
            '支持 internal_direct、external_vpn、external_vpn_ztna 等 5 种访问模式',
            '控制面只签发短期租约与授权策略，绝不中转业务数据流量',
            '内置 OIDC/SAML IdP、统一 MFA Step-up 与 ForwardAuth 单应用票据',
          ],
          linkLabel: '了解网络访问与身份模型',
          href: '/docs/operations/network-access',
          image: '/showcase/access.webp',
          imageAlt: 'OpenSoha 零信任 VPN 与接入监控面板：展示在线会话、可用 WireGuard 网关入口、连接成功率、P50/P95 延迟与入口健康表',
        },
        {
          id: 'compute',
          icon: 'server',
          tab: 'K8s 与计算',
          path: '/network/topology',
          title: '跨集群、虚拟机与 Docker 的统一操作面',
          body: '把 Kubernetes 集群、KubeVirt / Proxmox VE 虚拟机和 Docker Compose 主机纳入同一工作台，支持直连与 Agent 主动外连。',
          points: [
            '内网集群通过 Soha Agent 主动外连控制面，无需暴露入站端口',
            '支持 K8s 工作负载/Helm/CRD/YAML、PVE/KubeVirt 控制台与 Docker 卷浏览',
            '全部远程执行走持久化任务与 Runner claim/callback 链路并留存审计',
          ],
          linkLabel: '了解多集群与 Agent 模型',
          href: '/docs/architecture/multi-cluster-model',
          image: '/showcase/compute.webp',
          imageAlt: 'OpenSoha Kubernetes 网络与服务拓扑图：展示入口网关、灰度路由权重分配与后端 Service 资源解析关系',
        },
        {
          id: 'delivery',
          icon: 'layers',
          tab: '应用交付',
          path: '/execution-history',
          title: '蓝图、计划确认与可追溯的 CI/CD 执行',
          body: '围绕应用、服务与目标环境组织构建模板、交付蓝图、DAG 工作流与审批门禁，让每一次发布都具备完整上下文。',
          points: [
            '先生成交付计划并核对目标环境差异，确认后再由 Runner 执行',
            '统一管理构建模板、工作流、发布包、测试运行与镜像仓库',
            '将交付记录自动关联至可观测事件，排障时直接回溯变更来源',
          ],
          linkLabel: '查看第一次交付教程',
          href: '/docs/tutorials/first-delivery',
          image: '/showcase/delivery.webp',
          imageAlt: 'OpenSoha 持续交付执行记录看板：展示金丝雀灰度进度、生产人工审批门禁、协同发布批次与 Buildpacks 构建状态',
        },
        {
          id: 'observability',
          icon: 'activity',
          tab: '可观测与告警',
          path: '/monitoring-workbench/alerts',
          title: '指标、日志、链路、事件与值班闭环',
          body: '在同一 Explore 视图检索 Metrics、Logs、Traces 与集群事件，衔接告警规则、通知路由、排班升级与自愈策略。',
          points: [
            '告警触发时自动聚合日志、指标、K8s 事件与最近发布作为调查证据包',
            '支持通知策略、值班排班、升级链路与受控自愈工作流',
            '配套 soha-observability Helm chart，默认 logs-only 按需开启 OTLP',
          ],
          linkLabel: '了解监控与告警架构',
          href: '/docs/architecture/monitoring-and-alerting',
          image: '/showcase/observability.webp',
          imageAlt: 'OpenSoha 可观测性活跃告警台：展示 Prometheus、Loki 与 Kubernetes 告警严重度、处理状态、受影响集群范围与摘要',
        },
        {
          id: 'ai',
          icon: 'cpu',
          tab: '智能排障与 MCP',
          path: '/ai-gateway/manifest',
          title: '权限受控的排障网关、MCP 与助手互联',
          body: '内置 Heya 助手与外部 Claude / Codex / Cursor 共用统一网关，所有工具调用均经过脱敏、预算、审批与审计。',
          points: [
            '提供 9 套 MCP Preset 与 Agent Profile，通过 soha mcp 快速接入',
            '精细化 ToolGrant、作用域边界、高危写操作审批门禁与敏感输出脱敏',
            '支持 Heya Assistant Mesh 沉淀团队排障经验卡并受控交接',
          ],
          linkLabel: '了解网关与 MCP 架构',
          href: '/docs/architecture/ai-gateway',
          image: '/showcase/ai.webp',
          imageAlt: 'OpenSoha MCP 能力清单页面：展示当前主体权限摘要以及按风险等级、审批要求与作用域受控的运维工具目录',
        },
        {
          id: 'marketplace',
          icon: 'blocks',
          tab: '插件市场',
          path: '/plugins/marketplace',
          title: '可校验的仓库插件与多端扩展槽体系',
          body: '通过声明式插件包按需装配 Skills、MCP Presets、Connectors、存储驱动与 Web / 桌面 UI 扩展，安装与升级均固定提交与摘要。',
          points: [
            '支持官方仓库索引、GitHub/Gitea 受控来源与 SHA-256 清单摘要校验',
            '涵盖 manifest-only、Go 后端子进程、沙箱 Web UI 与桌面扩展四种形态',
            '插件仅声明所需能力与密钥，最终执行仍由 Soha RBAC 与审批体系裁决',
          ],
          linkLabel: '探索插件市场与开发指南',
          href: '/docs/marketplace',
          image: '/showcase/marketplace.webp',
          imageAlt: 'OpenSoha 插件市场页面：展示已校验的 Skill Pack、对象存储驱动、沙箱 Web 面板、Connector 与桌面扩展插件目录',
        },
      ] as WorkbenchTab[],
    },
    topology: {
      heading: '一个控制面，零数据面瓶颈',
      lead: '将身份认证、策略裁决、审批治理与操作审计集中在 Soha Core；高频业务流量、内网集群执行与端到端隧道始终留在你的自有基础设施内部。',
      leftTitle: '统一接入端',
      leftNodes: [
        { name: 'Web 控制台', sub: '内嵌 SPA · 9 工作台与 3D 空间' },
        { name: 'Soha Connect', sub: '应用门户 / VPN / 代理' },
        { name: 'Soha CLI', sub: '工作台命令与 MCP stdio' },
        { name: '自动化与编码代理', sub: 'Claude · Codex · Cursor' },
      ],
      centerTitle: 'Soha 控制平面',
      centerSub: 'Go 1.27 单二进制 · PostgreSQL 18',
      centerPills: ['OIDC / SAML / MFA', 'RBAC 与作用域授权', '网关策略与审批', '不可变审计日志'],
      rightTitle: '受管基础设施与边缘',
      rightNodes: [
        { name: '内网 K8s 集群', sub: 'Agent 主动外连 · 免开入站端口' },
        { name: 'KubeVirt / Proxmox VE', sub: '虚拟机生命周期与控制台' },
        { name: 'Docker & Compose', sub: '主机、容器、日志与卷浏览' },
        { name: 'WireGuard & Outpost', sub: '数据面直连 · ForwardAuth' },
      ],
      focuses: [
        {
          id: 'zero-relay',
          label: '控制面不转发业务流量',
          summary: 'Soha Core 只下发短期租约与策略；VPN / ZTNA 流量直接走端点与 Linux WireGuard 网关，避免控制面成为带宽瓶颈。',
          activeLeft: [0, 1],
          activeRight: [3],
          centerTags: ['OIDC / SAML / MFA', 'RBAC 与作用域授权'],
        },
        {
          id: 'outbound-agent',
          label: '内网集群主动外连免开端口',
          summary: '私有网络里的 Kubernetes 与主机通过 Soha Agent 主动建立出站连接并领取持久化任务，防火墙无需开放入站访问。',
          activeLeft: [0, 2],
          activeRight: [0, 1, 2],
          centerTags: ['RBAC 与作用域授权', '不可变审计日志'],
        },
        {
          id: 'governed-ops',
          label: '高危变更全链路审批与审计',
          summary: '无论是控制台操作、CLI 脚本还是外部 MCP 工具调用，均经过同一套作用域校验、敏感脱敏、人工审批与审计记录。',
          activeLeft: [0, 2, 3],
          activeRight: [0, 2],
          centerTags: ['网关策略与审批', '不可变审计日志'],
        },
      ] as TopologyFocus[],
    },
    bento: {
      heading: '面向工程团队构建，原生支持 CLI、契约与扩展',
      lead: '把命令行、公开契约、权限审批与插件扩展做成基础设施的一等能力，让小团队也能稳定维护复杂系统。',
      cli: {
        title: '一行命令接入命令行与 MCP 工具链',
        body: '通过 @opensoha/cli 在终端直接操作工作台资源，或将 9 套标准 MCP Preset 注入你正在使用的开发工具。',
        clients: [
          {
            id: 'codex',
            label: 'Codex',
            command: 'npx -y @opensoha/cli@latest setup --client codex --mode both',
            note: '写入已校验原生二进制路径与 MCP stdio 配置，后续启动零 npm 开销。',
          },
          {
            id: 'claude',
            label: 'Claude',
            command: 'npx -y @opensoha/cli@latest setup --client claude --mode mcp --base-url https://soha.internal.example',
            note: '私有化部署显式指向你的自托管实例地址，凭据与实例强绑定。',
          },
          {
            id: 'stdio',
            label: 'MCP stdio',
            command: 'npx -y @opensoha/cli@latest mcp --profile local',
            note: '适配任意支持标准 MCP stdio 协议的客户端与自动化脚本。',
          },
        ],
      },
      approval: {
        title: '只读排查自动聚合，写操作人类掌舵',
        body: '日志与指标读取自动脱敏放行；涉及重启、回滚或策略修改时自动暂停并进入审批链路。',
        replay: '重放流程',
        running: '执行中…',
        steps: [
          { stage: '01 证据聚合', detail: '合并告警、Pod 日志与最近发布 #418', status: '完成' },
          { stage: '02 权限与作用域校验', detail: '核验 ToolGrant 与 ns:prod 作用域边界', status: '通过' },
          { stage: '03 人工审批门禁', detail: 'RequiresApproval=true · SRE 一键批准', status: '已批准' },
          { stage: '04 受控执行与审计', detail: 'Runner 回调完成 · 写入不可变审计日志', status: '已归档' },
        ],
      },
      identity: {
        title: '企业级身份与零信任内网开箱即用',
        body: '内置 OIDC / SAML 2.0 / MFA Step-up、WireGuard、FreeRADIUS 与 ForwardAuth，策略与设备姿态实时联动。',
        modes: [
          { code: 'internal_direct', desc: '办公 Wi-Fi / 有线 802.1X 准入' },
          { code: 'external_vpn_ztna', desc: '远程 VPN + 受保护资源短期租约' },
          { code: 'external_direct_ztna', desc: '零普通内网暴露的单资源直连' },
        ],
      },
      plugins: {
        title: '契约驱动的插件生态与开放 SDK',
        body: '基于公开 soha/contracts（OpenAPI 0.2.5 + JSON Schema）开发扩展，支持从纯声明技能包到 Go 子进程驱动。',
        command: 'soha plugin search --query k8s',
        shapes: [
          { name: 'manifest-only', desc: 'Skills / MCP Presets / Hooks' },
          { name: 'backend-only', desc: 'Go 1.27 独立子进程扩展槽' },
          { name: 'web-only', desc: '@opensoha/plugin-ui-sdk 沙箱面板' },
          { name: 'app-bundled', desc: '桌面端打包扩展与多平台清单' },
        ],
      },
      core: {
        title: '单镜像交付，无外部前端依赖',
        body: '模块化 Go 单体控制面内嵌同提交构建的 React 控制台，支持单机试跑与多副本高可用部署。',
        specs: [
          { k: '控制面内核', v: 'Go 1.27.4 · Gin · client-go' },
          { k: '数据库', v: 'PostgreSQL 18.4 + pgvector 0.8.5' },
          { k: '公开契约', v: 'OpenAPI 0.2.5 · Go / TS SDK' },
          { k: '开源协议', v: 'Apache-2.0 · 完全自托管' },
        ],
      },
    } as BentoCopy,
    steps: {
      heading: '三步完成从首次部署到日常运维',
      items: [
        {
          title: '启动控制平面',
          body: '用 Docker Compose 60 秒本机试跑，或通过 Helm 安装到生产 Kubernetes。镜像内置 Web 控制台，无需单独维护前端服务。',
          link: '第一次部署',
          href: '/docs/tutorials/first-deploy',
        },
        {
          title: '接入集群与资源',
          body: '通过 kubeconfig 直连，或在内网集群部署 Soha Agent 主动外连，并按需接入 Proxmox VE、KubeVirt 与 Docker 主机。',
          link: '第一次接入集群',
          href: '/docs/tutorials/first-cluster',
        },
        {
          title: '交付、排障与扩展',
          body: '绑定应用目标环境并执行受控交付；接入 soha mcp 开展受审批约束的排障，并按需从插件市场扩展能力。',
          link: '第一次交付',
          href: '/docs/tutorials/first-delivery',
        },
      ],
    },
    ecosystem: {
      heading: '开源核心，模块化自托管生态',
      lead: '主仓统一维护 Core、内嵌 Web、Contracts、CLI、Agent、Skills 与 Connectors；Soha Connect 桌面客户端、Operator 与 Helm Chart 各自独立维护。',
      guideLink: '查看自托管部署指南',
      contractsLink: 'API 与 Contracts',
      label: 'OpenSoha 组成部分',
      items: [
        { name: 'Soha Server', body: 'API、SSO/MFA 鉴权、RBAC、网关、审计与内嵌 Web 控制台，单镜像交付（v0.1.16）。', href: '/docs/operations/deployment', external: false },
        { name: 'Soha Agent & Outpost', body: '运行在私有集群或主机内，主动外连控制面执行受控任务并提供 ForwardAuth。', href: '/docs/operations/agent-runtime', external: false },
        { name: 'Soha CLI', body: '原生 Go 命令行与 @opensoha/cli 启动器，提供工作台操作与 MCP stdio 入口。', href: '/docs/operations/soha-cli', external: false },
        { name: 'Soha Connect', body: '员工桌面客户端，集中访问工作应用、连接企业网络和 VPN，安装或更新公司软件。', href: '/docs/product/soha-connect', external: false },
        { name: 'Helm Charts', body: 'Kubernetes 生产部署套件，覆盖 Core、Agent、Operator 与可观测栈。', href: '/docs/operations/deployment', external: false },
        { name: 'Soha Operator', body: '可选 Kubernetes 控制器，在集群内执行 WorkloadCronJob 声明式自动化。', href: '/docs/operations/operator-runbooks', external: false },
        { name: 'Plugin Marketplace', body: '官方插件仓库索引与签名校验体系，按需装配 Skills、MCP 预设与驱动插件。', href: '/docs/marketplace', external: false },
      ],
    },
    demoBanner: {
      title: '不想先搭环境？立即进入公开演示控制台',
      body: '访问 demo.opensoha.com 直接体验包含示例集群、交付流水线与工作台的真实界面，或在本地 60 秒自托管启动。',
      credentialsLabel: '演示账号',
      credentials: 'opensoha / opensoha',
      primary: '打开 demo.opensoha.com',
      secondary: '本地快速部署',
    },
    footer: {
      tagline: '开源、自托管的企业运维控制面，由 OpenSoha 社区持续维护。',
      license: 'Apache-2.0 许可证',
      columns: [
        {
          title: '公开入口',
          links: [
            { label: '官网主站 (opensoha.com)', href: MAIN_SITE_URL, external: true },
            { label: '公开文档 (docs.opensoha.com)', href: DOCS_PUBLIC_URL, external: true },
            { label: '演示环境 (demo.opensoha.com)', href: DEMO_URL, external: true },
          ],
        },
        {
          title: '文档导航',
          links: [
            { label: '什么是 Soha', href: '/docs/product/what-is-soha', external: false },
            { label: 'Soha Connect 客户端', href: '/docs/product/soha-connect', external: false },
            { label: '第一次部署', href: '/docs/tutorials/first-deploy', external: false },
            { label: 'API 与 Contracts', href: '/docs/api/contracts', external: false },
            { label: '发布说明', href: '/docs/release-notes/v0-1-x', external: false },
          ],
        },
        {
          title: '开源仓库',
          links: [
            { label: 'opensoha/soha', href: GITHUB_URL, external: true },
            { label: 'opensoha/soha-docs', href: 'https://github.com/opensoha/soha-docs', external: true },
            { label: 'opensoha/soha-helm', href: 'https://github.com/opensoha/soha-helm', external: true },
            { label: 'opensoha/soha-connect', href: 'https://github.com/opensoha/soha-connect', external: true },
          ],
        },
      ],
    },
  },
  en: {
    nav: {
      capabilities: 'Capabilities',
      architecture: 'Architecture',
      ecosystem: 'Ecosystem',
      docs: 'Docs',
      demo: 'Live Demo',
      menu: 'Menu',
      skip: 'Skip to main content',
      toLight: 'Switch to light theme',
      toDark: 'Switch to dark theme',
    },
    hero: {
      title: ['Open-source operations', 'control plane for smaller teams'],
      lead: 'Soha unifies zero-trust internal access, Kubernetes / VM / Docker operations, application delivery, observability, and permissioned troubleshooting for your small or medium-sized business.',
      start: 'Get started',
      demo: 'Try Live Demo',
      demoHint: 'v0.1.16 · Apache-2.0 · Demo account: opensoha / opensoha',
      docs: 'Read the docs',
      source: 'View source',
      stackLabel: 'Supported infrastructure & protocols',
      stack: [
        'Kubernetes',
        'KubeVirt & Proxmox VE',
        'Docker & Compose',
        'WireGuard & FreeRADIUS',
        'OIDC / SAML 2.0 / MFA',
        'CLI & MCP',
        'PostgreSQL 18',
        'Go 1.27 Single Binary',
      ],
    },
    quickStart: {
      label: 'Quick start',
      copy: 'Copy command',
      copied: 'Copied',
      failed: 'Copy failed',
      replay: 'Replay output',
      modes: [
        {
          id: 'compose',
          label: 'Docker Compose',
          command: quickStartCommand,
          outputs: [
            '[+] Running 2/2  Container pgsql (Healthy) · soha (Healthy)',
            'GET http://localhost:8080/healthz  -> 200 {"postgres":"ok","status":"ok"}',
            'GET http://localhost:8080/readyz   -> 200 {"status":"ready"}',
            'Console ready at http://localhost:8080  (opensoha / opensoha)',
          ],
          note: 'Starts PostgreSQL and Soha on loopback only with the embedded Web console. Replace the initial credentials and all four system keys before exposing it.',
          linkLabel: 'Full deploy walkthrough',
          href: '/docs/tutorials/first-deploy',
        },
        {
          id: 'mcp',
          label: 'CLI & MCP',
          command: mcpQuickStartCommand,
          outputs: [
            '✓ Verified native soha binary checksum & cached launcher',
            '✓ Registered MCP stdio server + 9 presets in client config',
            'GATEWAY  k8s.pods.list        read   scope:cluster  audit:on',
            'GATEWAY  delivery.plan.apply  write  approval:req   audit:on',
          ],
          note: 'Operate workbench resources from the terminal with @opensoha/cli or expose MCP tools behind RBAC, approvals, and audit logs.',
          linkLabel: 'CLI & MCP guide',
          href: '/docs/tutorials/first-ai-gateway-mcp',
        },
        {
          id: 'helm',
          label: 'Helm / K8s',
          command: helmQuickStartCommand,
          outputs: [
            '"opensoha" has been added to your repositories',
            'NAME: soha  NAMESPACE: soha  STATUS: deployed',
            'Probe /readyz passing · PostgreSQL migrations applied',
            'Install soha-agent on internal clusters for outbound control',
          ],
          note: 'Run stateless multi-replica API pods with independently versioned Soha Agent, Identity Outpost, and Operator runtimes.',
          linkLabel: 'Kubernetes deployment guide',
          href: '/docs/operations/deployment',
        },
      ],
    },
    workbench: {
      heading: 'Six real workbenches across the full ops loop',
      lead: 'Stop stitching together separate VPN consoles, Kubernetes dashboards, CI runners, and alert routers. Every action shares one identity, scope, and audit ledger.',
      tabListLabel: 'Explore Soha capabilities',
      demoLink: 'Open in Live Demo',
      connectLink: 'Soha Connect guide',
      expandLabel: 'Expand view',
      closeLabel: 'Close preview',
      prevLabel: 'Previous workbench',
      nextLabel: 'Next workbench',
      items: [
        {
          id: 'access',
          icon: 'shield',
          tab: 'Access & Identity',
          path: '/network-access/vpn/dashboard',
          title: 'Unified identity federation & zero-trust access',
          body: 'Admins set Wi-Fi, Ethernet, and access policies in the console. Employees open apps in Soha Connect and use WireGuard VPN to reach authorized resources on the go.',
          points: [
            'Five access modes from internal_direct to external_vpn_ztna and direct ZTNA',
            'Control plane issues short-lived leases and never relays business traffic',
            'Built-in OIDC/SAML IdP, unified MFA step-up, and ForwardAuth single-app tickets',
          ],
          linkLabel: 'Explore network access & identity',
          href: '/docs/operations/network-access',
          image: '/showcase/access.webp',
          imageAlt: 'OpenSoha Zero-Trust VPN & Gateway Dashboard showing active sessions, WireGuard entrances, connection success rate, and P50/P95 RTT',
        },
        {
          id: 'compute',
          icon: 'server',
          tab: 'K8s & Compute',
          path: '/network/topology',
          title: 'Kubernetes, VMs, and Docker in one workspace',
          body: 'Operate Kubernetes clusters, KubeVirt / Proxmox VE virtual machines, and Docker Compose hosts via direct connection or outbound Agent.',
          points: [
            'Internal clusters dial out via Soha Agent with zero inbound firewall ports',
            'Manage K8s workloads/Helm/CRDs/YAML, VM consoles, and Docker volumes',
            'Durable runner claim/callback execution with complete operation audit trails',
          ],
          linkLabel: 'Explore multi-cluster & Agent model',
          href: '/docs/architecture/multi-cluster-model',
          image: '/showcase/compute.webp',
          imageAlt: 'OpenSoha Kubernetes Network Topology showing ingress entries, canary route weights, and resolved backend services',
        },
        {
          id: 'delivery',
          icon: 'layers',
          tab: 'App Delivery',
          path: '/execution-history',
          title: 'Blueprints, confirmed plans, and traceable releases',
          body: 'Bind applications and services to target environments with reusable build templates, DAG workflows, approvals, and execution records.',
          points: [
            'Generate and confirm delivery plans before configured runners execute',
            'Manage blueprints, release bundles, test runs, and container registries',
            'Correlate every rollout directly with alerts and logs during incidents',
          ],
          linkLabel: 'Walk through first delivery',
          href: '/docs/tutorials/first-delivery',
          image: '/showcase/delivery.webp',
          imageAlt: 'OpenSoha Delivery Execution Board showing canary rollout progress, production approval buttons, coordinated release batches, and builds',
        },
        {
          id: 'observability',
          icon: 'activity',
          tab: 'Observability',
          path: '/monitoring-workbench/alerts',
          title: 'Metrics, logs, traces, alerts, and on-call in context',
          body: 'Explore metrics, logs, traces, and Kubernetes events in one view, linked to alert rules, notification routing, schedules, and healing policies.',
          points: [
            'Alerts automatically bundle logs, metrics, events, and recent releases',
            'Built-in notification policies, escalation schedules, and on-call routing',
            'Ships with soha-observability chart (logs-only default, opt-in OTLP)',
          ],
          linkLabel: 'Explore monitoring & alerting',
          href: '/docs/architecture/monitoring-and-alerting',
          image: '/showcase/observability.webp',
          imageAlt: 'OpenSoha Active Alerts Console showing firing critical and warning alerts across Prometheus, Loki, and Kubernetes clusters',
        },
        {
          id: 'ai',
          icon: 'cpu',
          tab: 'Gateway & MCP',
          path: '/ai-gateway/manifest',
          title: 'Governed troubleshooting gateway, MCP, and mesh',
          body: 'Let built-in Heya or external Claude / Codex / Cursor clients invoke operational tools through one gateway with redaction, budgets, approvals, and audits.',
          points: [
            '9 built-in MCP presets and agent profiles ready via soha mcp',
            'Strict ToolGrants, scope boundaries, approval gates, and output redaction',
            'Heya Assistant Mesh captures team experience cards with scoped inquiry & handoff',
          ],
          linkLabel: 'Explore Gateway & MCP',
          href: '/docs/architecture/ai-gateway',
          image: '/showcase/ai.webp',
          imageAlt: 'OpenSoha MCP Capability Manifest showing subject permissions and governed operational tools with risk levels, approval gates, and scopes',
        },
        {
          id: 'marketplace',
          icon: 'blocks',
          tab: 'Marketplace',
          path: '/plugins/marketplace',
          title: 'Verifiable repository plugins & extension slots',
          body: 'Assemble Skills, MCP presets, Connectors, storage drivers, and sandboxed Web or Desktop UI slots pinned to exact commits and SHA-256 digests.',
          points: [
            'Supports the official repository index, GitHub/Gitea sources, and digest checks',
            'Four package shapes: manifest-only, Go subprocess, Web UI SDK, Desktop bundle',
            'Plugins declare capabilities; Soha RBAC and approvals still hold final authority',
          ],
          linkLabel: 'Explore plugin marketplace',
          href: '/docs/marketplace',
          image: '/showcase/marketplace.webp',
          imageAlt: 'OpenSoha Plugin Marketplace displaying verified Skill Packs, storage drivers, sandboxed Web panels, connectors, and desktop extensions',
        },
      ] as WorkbenchTab[],
    },
    topology: {
      heading: 'One control plane, zero data-plane bottleneck',
      lead: 'Keep identity, policy evaluation, approvals, and audit logs centralized in Soha Core while high-throughput traffic and remote execution stay inside your own infrastructure.',
      leftTitle: 'Clients & Tooling',
      leftNodes: [
        { name: 'Web Console', sub: 'Embedded SPA · 9 workbenches + 3D Space' },
        { name: 'Soha Connect', sub: 'Apps / VPN / proxy' },
        { name: 'Soha CLI', sub: 'Workbench commands + MCP stdio' },
        { name: 'Automation & Coding Agents', sub: 'Claude · Codex · Cursor' },
      ],
      centerTitle: 'Soha Control Plane',
      centerSub: 'Go 1.27 Single Binary · PostgreSQL 18',
      centerPills: ['OIDC / SAML / MFA', 'RBAC & Scope Grants', 'Gateway & Approvals', 'Immutable Audit Log'],
      rightTitle: 'Self-Hosted Targets',
      rightNodes: [
        { name: 'Private K8s Clusters', sub: 'Outbound Agent · zero inbound ports' },
        { name: 'KubeVirt / Proxmox VE', sub: 'VM lifecycle, images & console' },
        { name: 'Docker & Compose', sub: 'Hosts, containers, logs & volumes' },
        { name: 'WireGuard & Outpost', sub: 'Direct data plane · ForwardAuth' },
      ],
      focuses: [
        {
          id: 'zero-relay',
          label: 'Control plane never relays traffic',
          summary: 'Soha Core issues short-lived leases and policies only. VPN and ZTNA traffic flows directly between endpoints and Linux WireGuard gateways.',
          activeLeft: [0, 1],
          activeRight: [3],
          centerTags: ['OIDC / SAML / MFA', 'RBAC & Scope Grants'],
        },
        {
          id: 'outbound-agent',
          label: 'Zero inbound ports for internal clusters',
          summary: 'Soha Agent dials out from private networks to claim durable execution tasks and report status without punching inbound firewall holes.',
          activeLeft: [0, 2],
          activeRight: [0, 1, 2],
          centerTags: ['RBAC & Scope Grants', 'Immutable Audit Log'],
        },
        {
          id: 'governed-ops',
          label: 'Approval & audit on every high-risk action',
          summary: 'Console clicks, CLI automation, and external MCP calls share the same scope checks, redaction, human approval gates, and audit ledger.',
          activeLeft: [0, 2, 3],
          activeRight: [0, 2],
          centerTags: ['Gateway & Approvals', 'Immutable Audit Log'],
        },
      ] as TopologyFocus[],
    },
    bento: {
      heading: 'Built for engineering teams: CLI, contracts, and plugins',
      lead: 'CLI workflows, public contracts, approval gates, and plugin slots are first-class primitives designed for day-two operations.',
      cli: {
        title: 'Wire CLI & MCP workflows in one command',
        body: 'Use @opensoha/cli from the terminal or configure 9 curated MCP presets for the tools your engineering team already runs.',
        clients: [
          {
            id: 'codex',
            label: 'Codex',
            command: 'npx -y @opensoha/cli@latest setup --client codex --mode both',
            note: 'Caches the checksum-verified native binary so subsequent MCP startups skip npm.',
          },
          {
            id: 'claude',
            label: 'Claude',
            command: 'npx -y @opensoha/cli@latest setup --client claude --mode mcp --base-url https://soha.internal.example',
            note: 'Point --base-url to your self-hosted instance; stored tokens bind strictly to the server.',
          },
          {
            id: 'stdio',
            label: 'MCP stdio',
            command: 'npx -y @opensoha/cli@latest mcp --profile local',
            note: 'Standard MCP stdio transport compatible with any MCP-capable harness or script.',
          },
        ],
      },
      approval: {
        title: 'Automated evidence. Human sign-off on writes.',
        body: 'Read-only evidence gathering runs automatically with redaction; mutating actions pause at a verifiable approval gate.',
        replay: 'Replay pipeline',
        running: 'Running…',
        steps: [
          { stage: '01 Evidence bundle', detail: 'Merge alert, pod logs & release #418', status: 'Done' },
          { stage: '02 Policy & scope check', detail: 'Verify ToolGrant + ns:prod boundary', status: 'Pass' },
          { stage: '03 Human approval gate', detail: 'RequiresApproval=true · SRE sign-off', status: 'Approved' },
          { stage: '04 Audited execution', detail: 'Runner callback · immutable audit log', status: 'Audited' },
        ],
      },
      identity: {
        title: 'Enterprise identity & zero-trust built in',
        body: 'Built-in OIDC / SAML 2.0 / MFA Step-up, WireGuard, FreeRADIUS, and ForwardAuth bound to live device posture.',
        modes: [
          { code: 'internal_direct', desc: 'Office Wi-Fi / wired 802.1X admission' },
          { code: 'external_vpn_ztna', desc: 'Remote VPN + short-lived resource leases' },
          { code: 'external_direct_ztna', desc: 'Resource-scoped tunnel without broad LAN access' },
        ],
      },
      plugins: {
        title: 'Contract-driven plugins & multi-runtime SDKs',
        body: 'Extend Soha using public soha/contracts (OpenAPI 0.2.5 + JSON Schemas), from declarative skill packs to Go subprocess drivers.',
        command: 'soha plugin search --query k8s',
        shapes: [
          { name: 'manifest-only', desc: 'Skills / MCP Presets / Hooks' },
          { name: 'backend-only', desc: 'Go 1.27 subprocess capability slot' },
          { name: 'web-only', desc: '@opensoha/plugin-ui-sdk sandboxed UI' },
          { name: 'app-bundled', desc: 'Packaged desktop extensions & manifests' },
        ],
      },
      core: {
        title: 'Single-image delivery, zero external frontend server',
        body: 'A modular Go control plane embedding the same-commit React console—ready for single-host trials or stateless multi-replica clusters.',
        specs: [
          { k: 'Control plane', v: 'Go 1.27.4 · Gin · client-go' },
          { k: 'Database', v: 'PostgreSQL 18.4 + pgvector 0.8.5' },
          { k: 'Contracts', v: 'OpenAPI 0.2.5 · Go & TS SDKs' },
          { k: 'License', v: 'Apache-2.0 · 100% self-hosted' },
        ],
      },
    } as BentoCopy,
    steps: {
      heading: 'From first deploy to daily operations in three steps',
      items: [
        {
          title: 'Start the control plane',
          body: 'Boot locally with Docker Compose in 60 seconds, or install on Kubernetes with Helm. The image embeds the Web console—no separate frontend needed.',
          link: 'First deploy',
          href: '/docs/tutorials/first-deploy',
        },
        {
          title: 'Connect clusters & compute',
          body: 'Attach with a kubeconfig or install Soha Agent inside private networks to dial out, then register Proxmox VE, KubeVirt, or Docker hosts.',
          link: 'First cluster',
          href: '/docs/tutorials/first-cluster',
        },
        {
          title: 'Deliver, troubleshoot & extend',
          body: 'Bind applications to environments and confirm delivery plans, wire soha mcp for governed troubleshooting, and install plugins from verified repositories.',
          link: 'First delivery',
          href: '/docs/tutorials/first-delivery',
        },
      ],
    },
    ecosystem: {
      heading: 'Open-source core, modular self-hosted stack',
      lead: 'Root opensoha/soha owns Core, embedded Web, Contracts, CLI, Agent, Skills, and Connectors, with separate repositories for the Soha Connect desktop client, Operator, and Helm Chart.',
      guideLink: 'Deployment guide',
      contractsLink: 'API & Contracts',
      label: 'What OpenSoha is made of',
      items: [
        { name: 'Soha Server', body: 'API, SSO/MFA auth, RBAC, gateway, audit, and the embedded Web console in one image (v0.1.16).', href: '/docs/operations/deployment', external: false },
        { name: 'Soha Agent & Outpost', body: 'Runs inside private clusters or hosts, dials out for bounded tasks, and powers ForwardAuth.', href: '/docs/operations/agent-runtime', external: false },
        { name: 'Soha CLI', body: 'Native Go CLI and @opensoha/cli launcher for workbench commands and MCP stdio.', href: '/docs/operations/soha-cli', external: false },
        { name: 'Soha Connect', body: 'Desktop client for opening work apps, connecting to the office network or VPN, and installing or updating company software.', href: '/docs/product/soha-connect', external: false },
        { name: 'Helm Charts', body: 'Production Kubernetes charts for Core, Agent, Operator, and the observability stack.', href: '/docs/operations/deployment', external: false },
        { name: 'Soha Operator', body: 'Optional Kubernetes controller for cluster-local WorkloadCronJob automation.', href: '/docs/operations/operator-runbooks', external: false },
        { name: 'Plugin Marketplace', body: 'Official repository index and digest verification for Skills, MCP presets, and drivers.', href: '/docs/marketplace', external: false },
      ],
    },
    demoBanner: {
      title: 'Explore the live console before you deploy',
      body: 'Open demo.opensoha.com to inspect live workbenches with sample workloads, or boot your own self-hosted control plane locally in 60 seconds.',
      credentialsLabel: 'Demo account',
      credentials: 'opensoha / opensoha',
      primary: 'Launch demo.opensoha.com',
      secondary: 'Self-host locally',
    },
    footer: {
      tagline: 'Open-source, self-hosted operations control plane maintained by the OpenSoha community.',
      license: 'Apache-2.0 license',
      columns: [
        {
          title: 'Public Sites',
          links: [
            { label: 'Website (opensoha.com)', href: MAIN_SITE_URL, external: true },
            { label: 'Docs (docs.opensoha.com)', href: DOCS_PUBLIC_URL, external: true },
            { label: 'Live Demo (demo.opensoha.com)', href: DEMO_URL, external: true },
          ],
        },
        {
          title: 'Documentation',
          links: [
            { label: 'What is Soha', href: '/docs/product/what-is-soha', external: false },
            { label: 'Soha Connect desktop', href: '/docs/product/soha-connect', external: false },
            { label: 'First Deploy', href: '/docs/tutorials/first-deploy', external: false },
            { label: 'API & Contracts', href: '/docs/api/contracts', external: false },
            { label: 'Release Notes', href: '/docs/release-notes/v0-1-x', external: false },
          ],
        },
        {
          title: 'Repositories',
          links: [
            { label: 'opensoha/soha', href: GITHUB_URL, external: true },
            { label: 'opensoha/soha-docs', href: 'https://github.com/opensoha/soha-docs', external: true },
            { label: 'opensoha/soha-helm', href: 'https://github.com/opensoha/soha-helm', external: true },
            { label: 'opensoha/soha-connect', href: 'https://github.com/opensoha/soha-connect', external: true },
          ],
        },
      ],
    },
  },
}
