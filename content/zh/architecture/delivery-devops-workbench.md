# 应用交付 DevOps 工作台架构

## 定位与目标

Soha 应用交付工作台面向研发、测试、发布与平台运维团队，提供以**应用 → 环境 → 服务**为主路径的全栈持续交付操作面。

它不仅管理 Kubernetes 工作负载，而是通过统一控制面抽象，将应用目录、环境策略、多形态服务（Kubernetes 原生工作负载、Helm、Kustomize、GitOps/渐进发布、Docker Compose、虚拟机服务与 App/文件安装包）、动态流程编排、一等测试中心、不可变制品中心与多形态执行平面贯通在同一条可追溯证据链中。

## 核心设计原则

- **唯一控制面漏斗与动态流程解耦**：后台始终保留冻结的 `DeliveryPlan` / `DeliveryBatch` 与 `ExecutionTask` 审计骨架，同时前端与工作流模板支持 `schemaVersion=2` 动态阶段裁剪（开发联调可走极速「构建 → 部署」，生产受保护环境由服务端 `FloorPolicy` 强制兜底，不可绕过）。
- **单路径发布体验**：日常发版在「应用 → 环境 → 服务」页面内闭环回答四个核心问题——当前生效版本、候选版本与门禁缺口、下一步发布/补测动作、失败后恢复入口；全局各中心负责跨应用检索与治理。
- **三态事实分离**：严格区分**执行完成（Execution）**、**目标生效（Target Effective）**与**业务验证（Verification）**三层状态。任务退出码为 0 不等于目标已生效，也不等于版本可晋级生产。
- **实测版本求证**：测试门禁严格区分 `promotion_eligible`（可晋级通过）与 `diagnostic_only`（仅排障）。只有能证实测试实际命中目标候选版本摘要且无期间漂移（ABA）的运行记录才允许放行生产。
- **正交模型与受控动作**：服务目标将**槽位来源**（`local` / `cross_env_reference` / `unconfigured`）、**执行器类型**与**控制权**（`managed` / `observe_only` / `externally_controlled`）正交拆分，由服务端依据实时权限与状态返回 `allowedActions`，防止对观察态或跨环境引用目标露出误导写按钮。
- **控制面与执行面物理隔离**：长耗时构建、测试、容器同步、VM 远程发布与渠道分派全部通过 `ExecutionTask` 进入隔离执行平面或独立 `soha-agent` Runner，绝不在 HTTP handler 内联执行。

## 8 项零拼接词一级导航

交付工作台收敛为 8 项一级入口，全部入口及内部标签均遵循零「XX与XX」拼接词约束，并保留全部旧书签路由与单项权限自动落位兼容：

| 一级入口 | 路由 | 内部结构与定位 |
| --- | --- | --- |
| 总览 | `/delivery/overview` | 跨应用交付态势、待处理门禁与异常线索聚合 |
| 应用中心 | `/applications` | 日常交付主入口：应用目录、环境切换、单路径发布就绪条与自适应服务首屏 |
| 工作流中心 | `/workflows` | 动态交付工作流定义、DAG 编排、自动触发与批次运行 |
| 测试中心 | `/delivery/testing` | 三视图一等测试平台：`测试计划` / `执行记录` / `质量门禁` |
| 交付记录 | `/execution-history` | `交付批次`、`发布记录`、`构建记录`、`执行任务` 与异常排障 |
| 制品中心 | `/delivery/release-bundles` | `版本包`（多文件清单与签名）、`制品清单`（`sha256` 反查与受权下载）、`渠道分发` |
| 模板中心 | `/delivery/templates` | 版本化 `构建模板`、`部署模板`、`流程模板`，以及清晰标注为初始化脚手架的 `应用蓝图` |
| 基础设施 | `/delivery/infrastructure` | `环境目录`（含平台 `FloorPolicy`）、`镜像仓库`、`运行器池`（受控 Runner 身份与签名公钥） |

> 兼容承诺：旧深链（如 `/delivery/analysis`、`/releases`、`/build-templates`、`/deployment-templates`、`/workflow-templates`、`/delivery/blueprints`、`/delivery/environments`、`/registries`）继续有效并透传查询参数；仅持单项权限的用户通过旧书签或聚合入口访问时，自动落位到其有权限查看的标签页而不触发 403。

## 动态工作流与不可绕过的 FloorPolicy

### 动态阶段编排（`schemaVersion=2`）

- 工作流配方支持 `schemaVersion=2`（完全兼容既有 `schemaVersion=1` 存量模板与历史运行），支持按环境按需组合 `build`、`test_plan`、`preflight`、`approval`、`deploy`、`health` 阶段。
- 省略 `health` 阶段时，部署完成即可正常终结；后台 `compileDeliveryDAG` 仍会为每次部署冻结不可变的 `DeliveryPlan` 与目标快照，保证事后可审计与可回滚。

### 两级合并的不可绕过下限（`FloorPolicy`）

`FloorPolicy` 在**平台环境目录**（`delivery_environments.floor_policy`）与**应用环境绑定**（`application_environments.release_policy.floorPolicy`）两级声明并取并集，强制在计划生成、计划确认与执行前由服务端统一裁决：

| 字段 | 作用层级 | 语义 |
| --- | --- | --- |
| `requirePreflight` | 平台环境 / 应用环境 | 禁止跳过干跑或配置预检 |
| `requireApproval` | 平台环境 / 应用环境 | 强制人工审批，生产环境默认强制开启 |
| `requireSignedBundle` | 平台环境 / 应用环境 | 强制版本包具备经 `delivery_signing_keys` Ed25519 公钥校验通过的密码学签名 |
| `requiredTestPlanKeys` | 平台环境（跨应用稳定键） | 按稳定 `plan_key`（如 `smoke`）声明必选测试，应用环境继承并解析冻结为具体 `id + version` |
| `requiredTestPlanIds` | 应用环境 | 声明该应用环境下必选的精确测试计划 ID |
| `allowedTestSourceEnvIds` | 应用环境 | 显式声明允许跨环境采信的测试来源环境（例如允许生产环境采信 `test` 环境且与候选包摘要一致的可晋级证据） |

服务端同时区分两类阻断错误码：

- `floor_policy_tightened`：计划创建或审批后环境策略被收紧，提示重新生成交付计划。
- `floor_policy_evidence_missing`：策略未变但缺少必选测试或签名证据，引导补跑测试或完成签名。
- 历史直调写入口 `POST /api/v1/releases/trigger` 已受 `FloorPolicy` 拦截保护，配置了强制下限或审批保护的环境禁止绕过交付计划直接改写工作负载。

## 正交服务模型与自适应服务首屏

### 正交三轴与确定性端点解析

单环境下的服务目标由三个正交维度共同表达，并由服务端输出 `allowedActions`：

1. **槽位来源**：`local`（本环境独立目标）、`cross_env_reference`（跨环境引用，绝不露出「申请接管」）、`unconfigured`（未配置）。
2. **目标执行器**：覆盖 `deployment_image`、`manifest_ssa`（YAML/Kustomize/GitOps/Argo Rollouts/Operator）、`helm_release`、`docker_compose`、`vm_package`、`artifact_publish`。
3. **控制权**：`managed`（完全托管）、`observe_only`（只读观察，须经专用 `PUT .../ownership` CAS 接口并校验集群资源 `UID` 后方可接管）、`externally_controlled`（受外部控制器管控）。

`${{ envRef.* }}` 变量引用与测试中心 Runner 共用同一确定性端点解析器，统一投影 Kubernetes（`Service` / `Ingress` / `Gateway API`）、Docker Compose（映射端口与代理域名）、VM 主机与 App 渠道地址。无端点服务（如纯 `CronJob`）明确标记无端点；多端点服务要求通过 `${{ envRef.<env>.<svc>.endpoints.<name> }}` 精确选择，避免隐式随机挑选。

### 自适应服务详情标签

服务页顶部提供单路径**发布就绪条**（同源消费服务端实时观测版本与只读门禁裁决，不自行在前端推断假绿灯），主体按服务执行器自适应呈现首屏标签（全部保留 `?serviceTab=` 历史深链兼容）：

| 服务形态 | 默认首屏标签 | 关键能力 |
| --- | --- | --- |
| Kubernetes / Helm / GitOps / Operator | `Pods` / `指标` / `资源关系` / `配置` / `构建` / `测试` / `记录` | 实时 Pod 卡片、容器日志与终端、资源关系图、五类原生受控写动作（按 `allowedActions` 与 RBAC 裁剪） |
| Docker Compose | `容器` / `配置` / `构建` / `测试` / `记录` | 容器运行状态、镜像摘要、重启次数、映射端口与域名端点、受权限门控的日志与终端入口、受控配置文件制品挂载 |
| 虚拟机服务（`vm_package`） | `主机实例` / `配置` / `构建` / `测试` / `记录` | 双通道（`ssh_relay` / `vm_agent`）主机矩阵、逐主机三态（`已切换` / `仍在旧版` / `结果未知`）、脱敏命令变更预览与精准恢复动作 |
| App / 文件发行包（`artifact_publish`） | `渠道版本` / `配置` / `构建` / `测试` / `记录` | 当前各渠道生效版本、`等待渠道确认` 徽章、渠道实际选用文件 `sha256` 清单、签名徽章与受权下载 |

## 一等测试中心与实测版本证明

测试中心（`/delivery/testing`）以 `delivery_test_plans` 与 `delivery_test_runs` 为核心数据对象，支持独立触发与工作流 `test_plan` 节点两条路径：

- **支持的测试类型**：`unit`、`api`、`ui`、`smoke`、`performance`、`security` 及 `manual_checklist`（人工核验强制要求 `submittedBy != approver`）。
- **报告解析与安全沙箱**：原生解析 JUnit XML（防御 XXE 实体注入）与 Soha JSON 结构化报告；零用例或全部跳过禁止产出 `promotion_eligible`；HTML/Allure 报告仅在受严格 CSP 约束的沙箱内预览。
- **共享上传票据与任务隔离**：测试报告上传票据归属 `execution` 共享层（绑定 `execution_attempt`、任务态与体积上限）；`test_plan` 任务结果严格与不可变 `ReleaseBundle` 隔离，绝不回写篡改版本包状态。
- **防错配实测版本证明（`observed_target_proof`）**：
  - 服务端在测试窗口内直接采样集群就绪 Pod 的容器真实运行摘要（`ImageID`）及 Helm/Deployment `generation`/`observedGeneration`/资源 `UID`/`referenceId`，按 `(service, target, container)` 逐项比对，检测窗口内重发漂移（ABA）。
  - 若目标环境实测运行 `v1` 而测试表单选定候选包 `v2`，即使全部用例通过，结论也强制降级为 `diagnostic_only`，生产门禁拒绝放行；人工直传报告正文同样仅得 `diagnostic_only`。

## 非容器不可变制品与密码学验签

工作台已解除构建与交付链路对容器镜像（OCI）的单一假设，通过统一 `BuildSourceConfig.artifactOutputSpec` 支持三类输出：

- **`oci_image`**：保持 Dockerfile、平台构建模板、Buildpacks 与外部 GitLab 流水线既有路径 100% 兼容。
- **`file_artifact` 与 `app_package`**：支持无 Dockerfile 与无容器定义的二进制、静态包、安装包与多架构产物构建；冻结不可变 `packageFiles[]` 清单及确定性 `manifestDigest`。
- **防伪造上传与 2 GiB 分片直传**：Runner 通过短期上传票据执行单流 O(1) 或分片流式直传至受控对象存储；回调阶段服务端核对已落盘对象与实算 `sha256`，凡伪造摘要、未上传或路径穿越一律判 `failed (invalid_artifact)` 且绝不将版本包置为 `ready`。
- **受控 Runner 身份与签名密钥擦除**：管理员在 `delivery_runner_identities` 登记可信 `agentId` 与标签，携带签名 `SecretLease` 的任务仅派发给受控登记 Runner；独立 `soha-agent` 以 `0600` 权限临时落盘签名凭据，任务结束或异常中止时强制覆零擦除。
- **真 Ed25519 验签与反向溯源**：通过 `delivery_signing_keys` 管理 Ed25519 公钥并执行真密码学验签；支持按多文件 `manifestDigest` 无重构跨环境/跨渠道晋级，以及输入任意已发出文件 `sha256` 反向追溯构建、测试、审批与渠道发布记录。

## 多形态目标交付（Compose / VM / App 渠道）

### Docker Compose 运行态融合与受控配置挂载

- 服务详情通过 `GET .../compose-runtime` 只读投影容器状态、镜像摘要、重启次数与暴露端口/域名，严格复用 `docker.projects.view` 与应用环境读权限。
- `DockerDeliveryConfiguration.configFileMounts` 在配置与计划阶段从已校验的 `file_artifact` 版本包冻结逐文件 `sha256`，严拒路径穿越、符号链接与覆写 `.env`；在 Agent 配置文件落盘通道正式启用前，含非空 `configFileMounts` 的实际预检与部署派发默认 fail-closed 返回不支持错误，避免未落盘误报成功。

### 虚拟机服务双通道（`ssh_relay` + `vm_agent`）与部分成功恢复

- **同一冻结配置，双通道执行**：`VMDeliveryConfiguration` 在出计划阶段按每台主机冻结具体通道（`ssh_relay` 复用 `virtualization/ssh_command` 受控 SSH 中转，`vm_agent` 由独立 `soha-agent` 本机执行），绝不在执行期残留 `auto`。
- **命令权限隔离与排他锁**：修改 `unpackCommand`、`preSwitchCommands`、`reloadCommand`、`healthCheck.command` 必须具备独立权限 `virtualization.vm-access.update`，递增 `commandRevision` 并在审批与执行前展示脱敏 diff 及校验 `expectedCommandRevision`；数据库部分唯一索引强制 `(vmId, deployDir)` 互斥锁。
- **原子切换与逐主机恢复**：两通道均在核验 `sha256` 后再解压并原子切换 `current` 软链（`vm_agent` 使用 `os.OpenRoot` 与 `os.Rename` 且拦截 tar/zip-slip）；分波次发布发生失联或探针失败时，逐主机如实呈现 `switched` / `unchanged` / `unknown`，取消支持 `cancel_requested → canceled / unknown` 兜底，并可精准执行 `reprobe`（补查未知主机）、`retry_failed_hosts`（存在 `unknown` 主机时阻断盲目重试）与 `create_rollback_plan`（仅回滚 `switched` 主机）。

### App 安装包多渠道分发

- 支持三类受控渠道：`soha_software_library`（在发布请求内将已校验制品流式写入并登记至企业软件库）、`object_storage_or_apphosting`（向受控前缀写不可变版本清单并拒绝异摘要覆写，或交由应用托管发布）与 `controlled_webhook`（经 `netguard` 出口围栏拦截内网/元数据地址、强制配置 `webhookSecretRef` 并附带时间戳绑定的 HMAC-SHA256 签名）。
- 外部 Webhook 仅返回 2xx 时状态严格保持 `pending_channel_ack`（等待渠道确认），直至收到携带一次性确认令牌与有效时间窗签名的 `/ack` 回执，或经带响应实证校验的 `reprobe` 确认后才流转至 `published_visible`；记录 `selectedFileDigests[]` 支撑按安装包 `sha256` 全链路反查。

## 权限模型（活跃权限键）

工作台所有接口与前端入口均仅使用活跃细粒度权限键，不包含已弃用的 `.manage` 别名：

- 应用与环境：`delivery.applications.view`、`delivery.application.update`、`delivery.application-environments.view`、`delivery.application-environments.create`、`delivery.application-environments.update`、`delivery.application-environments.delete`
- 发布与工作流：`delivery.releases.view`、`delivery.releases.trigger`、`delivery.workflows.view`、`delivery.workflows.trigger`
- 制品与模板：`delivery.release-bundles.view`、`delivery.execution-tasks.view`、`delivery.registries.view`、`delivery.build-templates.{view,create,update,delete}`、`delivery.deployment-templates.{view,create,update,delete}`、`delivery.workflow-templates.{view,create,update,delete}`、`delivery.template-sources.{view,create,update,delete,sync}`
- 平台级受控信任基础设施：可信 Runner 身份（`PUT/DELETE /delivery/runner-identities/:agentID`）与全局 Ed25519 验签公钥（`applicationId` 为空）要求平台级权限 `settings.system-integrations.{view,create,update,delete}`；应用级验签公钥要求 `delivery.application-environments.{create,delete}` 及对应应用写作用域。
- 跨工作台最小联合权限：Docker Compose 运行态联合要求 `docker.projects.view`；VM 运行态联合要求 `virtualization.vms.view`；VM 发版、补查、重试与回滚联合要求 `delivery.releases.trigger` + `virtualization.vms.connect`，取消在途 VM 发版（`POST .../vm-deployments/:deploymentID/cancel`）仅要求 `delivery.releases.trigger`；VM 远程命令变更独立要求 `virtualization.vm-access.update`。

## 验证边界说明

上述架构能力、OpenAPI 公开契约、PostgreSQL 迁移守卫（`0002`–`0006`）、Core/Agent/CLI 竞态单测、架构边界、圈复杂度与 Web 类型/单测/构建/路由基线均已在工作区候选版本完成验证；真实 PostgreSQL 实库迁移演练、实机多 Linux VM（`ssh_relay` + `vm_agent` 混部）、实机 Docker 主机、外部 S3/MinIO 2 GiB 分片传输、真实 K3s/Prometheus 与端到端浏览器验收仍属于目标部署环境现场验收项，详见 [应用交付控制面基线](./application-delivery.md)。
