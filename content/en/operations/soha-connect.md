# Deploy and troubleshoot Soha Connect

Administrators assign apps, publish software, and manage network access in the Soha console. Employees sign in to [Soha Connect](/en/docs/product/soha-connect/) to use these services. Start with one app and one test device to verify sign-in and access before a wider rollout.

## Prepare for deployment

1. Confirm that employee devices can reach the organization’s HTTPS server and trust its certificate. Assign an app to the test account and verify the configured sign-in method.
2. For enterprise networking, follow the [Network Access Workbench guide](/en/docs/operations/network-access/) to configure sites, endpoints, resources, and policies. Authorize the test account and device, then review pending admission requests in the console.
3. Distribute an installer verified by your organization for each operating system and processor architecture. Use development builds and temporary CI artifacts only for testing. See the [client engineering guide](https://github.com/opensoha/soha-connect/blob/main/docs/development.md) for signing, service configuration examples, and packaging commands.

## Platforms and network services

| Platform | Deployment and maintenance | Network support |
| --- | --- | --- |
| Windows | Use the machine-wide installer. Verify that `SohaNetworkService` is installed. If it reports `awaiting_enrollment`, complete device enrollment and service provisioning. | Wi-Fi, wired admission, and managed WireGuard VPN. Configure proxy access according to policy. |
| macOS 13 or later | Install the Developer ID-signed bundle at `/Applications/Soha Connect.app`. Select **Enable network service** and approve the background item in System Settings. Update in place and select **Disable network service** before removal. | Wi-Fi admission and WireGuard VPN. macOS manages wired connections. |
| Linux | Requires systemd and a running NetworkManager 1.42 or later. An administrator installs the service for the designated desktop user and updates it with the app. AppImage requires a matching service package. | The native service supports Wi-Fi and wired admission only. Managed VPN and Mihomo are unavailable. |

The mobile preview covers the app portal, announcements, profile, and settings. Desktop enrollment, VPN, proxy, and software installation are unavailable on mobile.

## Publish software

In the console software catalog, provide the installer and version for each OS and architecture. Check visibility on a matching device, then verify download and installation. The client checks the file size and SHA-256 digest. The user completes installation through the system installer. Company software and Soha Connect itself have separate update processes.

## Troubleshoot by symptom

| Symptom | Check first |
| --- | --- |
| Sign-in succeeds but apps are missing | Confirm the server, account, organization, and app assignments. |
| An enrolled device cannot join the network | Check local service permissions, admission approval, certificate validity, and site policy separately. |
| VPN connects but a resource is unreachable | Check DNS, adapters, and tunnels in Network Doctor. Match the user, device, and time to the session, target resource, and access policy in the console. |
| A proxy node reports latency but the app cannot connect | Check the subscription source, active node, proxy mode, and whether the app uses that proxy. Latency measures only the probe. |
| Software is missing or verification fails | Check the OS, architecture, version, size, and digest. Verify the package source and keep integrity checks enabled. |

For further investigation, ask the employee to export redacted diagnostics. Review the contents before sharing and keep login tokens, subscription URLs, private keys, and raw credentials private.
