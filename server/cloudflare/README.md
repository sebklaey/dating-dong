# Dating Dong MCP — Cloudflare Workers

This is the remote MCP deployment of Dating Dong. It is separate from the local stdio server in `server/`, which remains available for local MCP clients.

## Endpoints

- `POST /mcp` — MCP Streamable HTTP endpoint
- `GET /health` — simple deployment health check

The current server deliberately exposes only `dating.system.status` and `dating.system.capabilities`. It is a deployable transport foundation, not yet the complete Dating Dong dating backend. Profiles, consent persistence, EDNA session orchestration, matching, account authentication, and safety workflows are not implemented.

## Deploy

Requirements: a Cloudflare account with Workers enabled and Node.js 20+.

1. From this directory, install dependencies: `npm install`.
2. Deploy once: `npm run deploy`.
3. Cloudflare assigns a `*.workers.dev` hostname. Set the Worker variable `MCP_ALLOWED_HOSTNAME` to that exact hostname (without scheme or path) in the Cloudflare dashboard, or with Wrangler.
4. Redeploy, then verify `https://YOUR-WORKER-HOSTNAME/health`.
5. Connect an MCP client to `https://YOUR-WORKER-HOSTNAME/mcp` using Streamable HTTP.

The hostname allowlist is required by the Cloudflare MCP handler to validate incoming Host headers and protect against DNS-rebinding/host-header abuse.

## Security boundary

The two currently exposed tools return public service metadata only. Do not add profile, personal, sensor, consent, or matching data until authentication, per-account authorization, durable storage, consent enforcement, and revocation are implemented and tested. CORS is not authentication.

## Local development

```sh
npm install
npm run dev
```

Wrangler serves the Worker locally. Configure `MCP_ALLOWED_HOSTNAME` for the local hostname before testing MCP requests.
