# Dating Dong MCP — Cloudflare Workers

This is the remote MCP deployment of Dating Dong. It is separate from the local stdio server in `server/`, which remains available for local MCP clients.

## Endpoints

- `POST /mcp` — MCP Streamable HTTP endpoint
- `GET /health` — simple deployment health check

The current server deliberately exposes only `dating.system.status` and `dating.system.capabilities`. It is a deployable transport foundation, not yet the complete Dating Dong dating backend. Profiles, consent persistence, EDNA session orchestration, matching, account authentication, and safety workflows are not implemented.

## Deploy

Requirements: a Cloudflare account with Workers enabled.

### Automated deployment from GitHub

The repository workflow deploys this Worker whenever files under `server/cloudflare/` change. Add these two GitHub Actions repository secrets first:

- `CLOUDFLARE_API_TOKEN` — a Cloudflare API token with permission to edit Workers.
- `CLOUDFLARE_ACCOUNT_ID` — the Cloudflare account ID.

After the first successful deployment, Cloudflare assigns a `*.workers.dev` hostname. In the Worker settings, add the variable `MCP_ALLOWED_HOSTNAME` with that exact hostname (without scheme or path). Until this is set, `/mcp` intentionally returns HTTP 503; `/health` remains available. After setting the variable, run the workflow again.

Verify `https://YOUR-WORKER-HOSTNAME/health`, then connect an MCP client to `https://YOUR-WORKER-HOSTNAME/mcp` using Streamable HTTP.

### Manual deployment

From this directory, run `npm install` and then `npm run deploy`. Complete the hostname configuration described above.

The hostname allowlist is required by the Cloudflare MCP handler to validate incoming Host headers and protect against DNS-rebinding/host-header abuse.

## Security boundary

The two currently exposed tools return public service metadata only. Do not add profile, personal, sensor, consent, or matching data until authentication, per-account authorization, durable storage, consent enforcement, and revocation are implemented and tested. CORS is not authentication.

## Local development

```sh
npm install
npm run dev
```

Wrangler serves the Worker locally. Configure `MCP_ALLOWED_HOSTNAME` for the local hostname before testing MCP requests.
