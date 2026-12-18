# Soha Connect local development

Soha Connect uses Wails 3 and its own React frontend. You need access to a running Soha Server. You can skip building the web console. To run the server on your machine, follow [Local Development](/en/docs/development/local-development/).

## Prepare your environment

Install Go 1.27.5, Node.js 22.12+ (or a supported 24 or 26 release), npm 10+, and the [Wails dependencies for your platform](https://v3.wails.io/). Building and running on macOS requires macOS 13 or later.

Clone the [client repository](https://github.com/opensoha/soha-connect) and install the pinned Wails CLI and frontend dependencies.

```sh
git clone https://github.com/opensoha/soha-connect.git
cd soha-connect
go install github.com/wailsapp/wails/v3/cmd/wails3@v3.0.0-beta.16
npm ci --prefix frontend
```

## Start the client

Make sure the directory where Go installs binaries is on your `PATH`. Run the following command from the `soha-connect` repository root.

```sh
wails3 task dev
```

The default server is `http://127.0.0.1:8080`. When the desktop window opens, check the server address, sign in with a test account, and confirm that Home loads the assigned apps.

To use a different server, change the address in the client settings. Setting `SOHA_SERVER_URL` before launch makes the address read-only in the client. For frontend-only development, use `VITE_API_PROXY_TARGET` to configure the Vite proxy.

## Build and verify

Run these commands from the repository root to check frontend types and build the desktop app for your current platform.

```sh
npm --prefix frontend run typecheck
wails3 task build
```

The build embeds `frontend/dist` in the desktop application. See the [client engineering guide](https://github.com/opensoha/soha-connect/blob/main/docs/development.md) for isolated test profiles, native network service checks, and signed installers. See [deployment and troubleshooting](/en/docs/operations/soha-connect/) for platform support.
