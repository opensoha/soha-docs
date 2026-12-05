---
title: Heya Assistant Mesh & 3D Space Map
description: Operate Heya Assistant Mesh assets, inquiries, and delegations, and understand the Web-only boundary of 3D Space Map.
---

# Heya Assistant Mesh & 3D Space Map

## Heya Assistant Mesh

Heya Assistant Mesh enables teams to curate reusable experience assets and assistant reception profiles, run audited cross-assistant inquiries, coordinate multi-endpoint delegations, and govern ownership inheritance.

- **Core capabilities**:
  - **Assets**: Structured operational knowledge cards with scoped visibility and reuse feedback.
  - **Reception profiles & inquiries**: Scoped cross-assistant Q&A with audit trails.
  - **Delegations & inheritance**: Controlled multi-endpoint task delegation and asset transfer (`access.users.inherit-heya-assets` for admin inheritance).
- **Policy-delegated shared MCP capabilities (candidate)**: Shared MCP capability assets support selecting from an allowlist of 12 read-only AI Gateway tools via `toolName`, enforcing exact non-wildcard `ToolGrant` scoping, read-only risk checks, `RequiresApproval` preservation, and structured output redaction.
- **CLI and MCP surface**:
  - CLI: `soha ai mesh assets|profile|inquiries|delegations|inheritance`.
  - AI Gateway / MCP: `assistant_mesh.assets.list`, `assistant_mesh.inquiries.list`, `assistant_mesh.inquiries.get`, `assistant_mesh.delegations.list` (`ai.gateway.invoke` + `observe.ai.chat`).

## 3D Space Map

3D Space Map (`/space/{office,machine-room,assistants,network}`) provides an interactive browser-based 3D visualization of office floor plans, machine rooms, personal assistant visits, and corporate network topology.

- **Permission boundaries**:
  - Office, Assistants, and Corporate Network views require portal access (`workbench.home.view` + `identity.portal.view`).
  - Machine Room requires `space_map.machine_room.view`.
  - Layout editing and seat-map imports require `space_map.layouts.manage`; AI-assisted import and avatar generation additionally require `observe.ai.chat`.
  - Organization-wide assistant visit audit (`space_map.assistant_visits.view_all`) is opt-in and not granted to built-in roles by default.
- **Scope boundary (non-CLI / non-MCP)**: 3D Space Map is explicitly a **Web-only visual workspace** and is not a target for `soha-cli` commands or MCP tools. Desktop users open `/space/office` in their browser via the Soha App shortcut.
