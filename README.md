# Dating Dong

**AI-first human connection and dating network.**

Dating Dong is designed around a simple idea: people interact with the service through the AI assistant they already use. Dating Dong has its own application codebase, its own MCP server and its own service boundaries.

## Product principles

- **Independent implementation:** Dating Dong owns its MCP server, application logic, data model and deployment. It does not reuse or run another project's server.
- **AI-first interface:** ChatGPT and other compatible AI clients are the primary interaction surface.
- **Local-first EDNA:** raw interaction signals stay on the user's device; only an explicitly approved result or proof may leave it.
- **Human control:** no profile publication, contact, data sharing or delegated agent action without the relevant user consent.
- **Isolated integrations:** EDNA, Beyond Protocol and LMN may be connected later through Dating Dong-owned adapters and inspected contracts. Their servers and runtime are not part of Dating Dong.
- **Privacy by design:** keep private profiles, messages and raw sensor data out of public ledgers and public network storage.

## System at a glance

1. **AI client** — conversation, onboarding, profile management, discovery and connection workflows.
2. **Dating Dong MCP server** — independently implemented server and authenticated tool boundary.
3. **EDNA session** — a separate browser experience for local measurement, permissions and user confirmation.
4. **Resonance services** — profile, consent, discovery, matching and connection workflows.
5. **Integration adapters** — isolated Dating Dong modules for optional Beyond Protocol and LMN connectivity.

## Standalone MCP server

The first independent MCP server foundation lives in `server/`.

Implemented tools:
- `dating.system.status`
- `dating.system.capabilities`

Run locally:

```bash
cd server
npm install
npm test
npm start
```

The server uses the official MCP SDK and stdio transport. It does not import, proxy or launch EDNA, Beyond Protocol or LMN. Integration states are explicitly reported as not connected.

## Status

The repository contains the initial architecture, privacy baseline and standalone MCP server foundation. Profile, consent, EDNA session, discovery, matching and connection services are planned, not yet shipped. EDNA's measurement quality must be independently validated before any human-proof or matching claim is presented as established.

Never commit secrets, personal profile data, private messages or raw EDNA measurements.
