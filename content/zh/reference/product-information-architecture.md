# 产品信息架构

## 一级导航

### 工作台

- 门户首页（`/portal`）：应用入口、个人收件箱与通知
- 3D 空间工作台（`/space/office`）：交互式三维办公区、机房拓扑、助手动态与企业网络视图（Web 专属）
- K8s 平台工作台（`/`）：多集群资产、工作负载、网络、存储、Helm 与 CRD
- 计算工作台（`/compute`）：统一汇聚虚拟化（KubeVirt / Proxmox VE）与 Docker 主机 / Compose 管理
- 交付工作台（`/delivery/overview`）：总览、应用中心、工作流中心、测试中心、交付记录、制品中心、模板中心、基础设施（8 项零拼接词一级入口，支持 K8s/Helm/Kustomize/GitOps/Compose/VM/App 全形态交付）
- AI 工作台（`/ai-workbench/overview`）：Chat / Heya 调查、AI Gateway、MCP / Skills 与 Heya Assistant Mesh
- 监控工作台（`/monitoring-workbench`）：统一 Explore、Dashboard、告警、通知、自愈与值班
- 内网与安全工作台（`/internal-workbench/overview`）：应用目录与托管、身份联邦（OIDC / SAML / MFA）、Outpost、Wi-Fi / WireGuard VPN / ZTNA 网络接入与软件库
- 系统与设置（`/settings/overview`）：访问控制（用户、角色、组织、策略、作用域授权）、运行时配置、插件管理、审计与操作日志

### 全局治理与入口

- 访问控制与身份联邦
- 系统与插件市场
- 运行时与登录设置
- 公开文档（`/docs/` 默认重定向至 `https://docs.opensoha.com/`）

## MVP 页面清单

### K8s 工作台

- 集群总览卡片
- namespace 分布
- 最近事件列表
- 最近审计列表

### 交付工作台

- 总览（`/delivery/overview`）
- 应用中心（`/applications`，含应用详情、单路径发布就绪条与全形态自适应服务首屏）
- 工作流中心（`/workflows`，动态阶段配方与自动触发）
- 测试中心（`/delivery/testing`：`测试计划` / `执行记录` / `质量门禁`）
- 交付记录（`/execution-history`：`交付批次` / `发布记录` / `构建记录` / `执行任务`）
- 制品中心（`/delivery/release-bundles`：`版本包` / `制品清单` / `渠道分发`）
- 模板中心（`/delivery/templates`：`构建模板` / `部署模板` / `流程模板` / `应用蓝图`）
- 基础设施（`/delivery/infrastructure`：`环境目录` / `镜像仓库` / `运行器池`）

### 计算工作台（虚拟化与 Docker）

- 计算总览与宿主目录
- 虚拟机清单、KubeVirt / Proxmox VE 集群目录、镜像目录、规格目录与操作记录
- Docker 主机资产、Compose 项目、容器、服务、端口映射、日志、Shell 与卷文件浏览

### 内网与安全工作台

- 内网应用目录、应用托管（App Hosting）与 Outpost ForwardAuth
- 身份提供方（OIDC / SAML / 第三方登录）与统一 MFA Step-up
- 网络访问工作台（Wi-Fi/有线准入、WireGuard VPN、ZTNA 与 mihomo 策略）
- 基于 S3 兼容对象存储的软件库

### 门户首页与 3D 空间工作台

- 应用门户、收件箱与控制面备份入口
- 办公区、机房、助手访客与公司网络三维视图

### AI 工作台

- Chat / Heya 会话式调查与自动化入口
- AI Gateway、MCP Preset / ToolGrant 与 Skills 管理
- Heya Assistant Mesh 经验卡、问询、委派与交接治理

### 监控工作台

- 服务与健康总览
- Metrics、Traces、Logs、Events 统一 Explore
- Dashboard
- 告警与事件
- Provider、数据源、集成、规则、通知、自愈和值班的运营与配置入口

### 集群

- 集群清单
- 集群详情摘要
- namespace 数量和能力标签

### 工作负载

- 集群选择
- namespace 下拉选择
- Deployment 列表
- Pod 列表
- Controller 列表
- 带 Tab 的独立详情页

## 优先级顺序

1. K8s 工作台
2. 虚拟化工作台
3. 交付工作台
4. AI 工作台
5. 监控工作台
6. 全局治理页面
7. 其余实现缺口

## 占位模块

以下模块已在平台合同中预留，但尚未作为真实工作台启用：

- CMDB
