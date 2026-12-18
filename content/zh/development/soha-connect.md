# Soha Connect 本地开发

Soha Connect 使用 Wails 3 和独立的 React 前端。开发桌面客户端只需要一个可访问的 Soha Server，无需构建 Web 控制台。若要在本机启动服务端，请参考[本地开发](/zh/docs/development/local-development/)。

## 准备环境

安装 Go 1.27.5、Node.js 22.12+（或受支持的 24、26 版本）、npm 10+ 和 [Wails 对应平台的依赖](https://v3.wails.io/)。macOS 构建和运行需要 macOS 13 或更高版本。

克隆[客户端仓库](https://github.com/opensoha/soha-connect)，安装与项目匹配的 Wails CLI 和前端依赖。

```sh
git clone https://github.com/opensoha/soha-connect.git
cd soha-connect
go install github.com/wailsapp/wails/v3/cmd/wails3@v3.0.0-beta.16
npm ci --prefix frontend
```

## 启动客户端

确认 Go 安装的可执行文件目录已加入 `PATH`，在 `soha-connect` 根目录运行以下命令。

```sh
wails3 task dev
```

默认服务地址为 `http://127.0.0.1:8080`。打开桌面窗口后，核对服务地址并使用测试账号登录，确认首页能加载已分配的应用。

使用其他服务端时，可以在客户端设置中更改地址。也可以在启动前设置环境变量 `SOHA_SERVER_URL`，此时客户端内的地址只读。仅运行前端时，用 `VITE_API_PROXY_TARGET` 配置 Vite 的代理目标。

## 构建与验证

在仓库根目录执行以下命令，检查前端类型并构建当前平台的桌面应用。

```sh
npm --prefix frontend run typecheck
wails3 task build
```

构建会将 `frontend/dist` 嵌入桌面应用。需要隔离测试配置、验证原生网络服务或制作签名安装包时，参阅[客户端工程指南](https://github.com/opensoha/soha-connect/blob/main/docs/development.md)。平台支持范围见[部署与排障](/zh/docs/operations/soha-connect/)。
