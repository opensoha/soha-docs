# Soha Connect

Soha Connect is the desktop client for accessing company apps and networks. Join the office network, connect to a VPN while traveling, or install tools from your organization’s software catalog. Administrators assign apps, set network policies, and review admission requests in the Soha console.

## Sign in for the first time

1. Ask your administrator for the installer for your computer and your organization’s Soha server address. After installation, check the address on the sign-in screen. Contact your administrator if a managed address needs to change.
2. Use your work credentials or a third-party sign-in method enabled by your organization. Complete any authentication prompts.
3. Open **Home** to see announcements and assigned apps. Search within the page to narrow the list, then select an app to open it. Use the sidebar search to find items across pages.
4. If an app requires internal access, check device enrollment under **Security** and follow your organization’s admission instructions. Administrators handle any required approvals in the console.

## Choose a connection

| Scenario | What to do | How to verify |
| --- | --- | --- |
| Working in the office | In **Network**, select Wi-Fi or Ethernet, choose the network or adapter, and complete authentication. | Check the active connection and the IP address assigned to your device. |
| Accessing internal apps remotely | In **VPN**, keep automatic endpoint selection and connect. If policy allows, open the list to compare latency and select an endpoint manually. | Wait for the connected status, then open the target app. |
| Routing selected traffic through a proxy | In **Proxy**, use the managed configuration. If your organization allows personal subscriptions, select a node and test its latency. | Check that Mihomo is running and try the app that needs the proxy. |

Device enrollment, network connectivity, and application permissions are separate checks. A connected VPN only gives access to resources allowed by policy. System proxy and TUN controls depend on the platform, network service permissions, and organization policy. See [platform support](/en/docs/operations/soha-connect/).

## Install and update software

Select **Apps** in the sidebar and search the software catalog by name. The catalog shows packages that match your operating system and processor architecture. An update is offered when the client recognizes your installed version and finds a newer one.

Choose install or update and confirm the download. The client verifies the file size and SHA-256 digest before opening the system installer. Follow the OS prompts to finish. If verification fails, stop and ask your administrator to check the package version. Soha Connect itself has a separate update configuration.

## Troubleshooting

- **An app is missing from Home.** Clear the search, confirm your account, and ask your administrator to check the assignment.
- **The VPN connects but an app fails to open.** Try another app. Open **Network Doctor** in **Settings** and select **Run Check** to inspect DNS, certificates, and tunnels. Share the time and affected app with your administrator. Use **Export Redacted Diagnostics** if needed.
- **Security shows virus scanning or a security checkup.** Both are interface previews. They do not run scans. Keep using your organization’s security software.

Administrators can follow the [deployment and troubleshooting guide](/en/docs/operations/soha-connect/). Developers can follow the [local development guide](/en/docs/development/soha-connect/) to build the desktop client from source.
