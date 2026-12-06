import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer({
    name: "dating-dong",
    version: "0.1.0"
  });

  server.registerTool(
    "dating.system.status",
    {
      description: "Return the health and independent integration state of the Dating Dong MCP service.",
      inputSchema: {}
    },
    async () => ({
      content: [{
        type: "text",
        text: JSON.stringify({
          service: "dating-dong-mcp",
          status: "ok",
          version: "0.1.0",
          transport: "streamable-http",
          hosting: "cloudflare-workers",
          integrations: {
            edna: "not_connected",
            beyondProtocol: "not_connected",
            lmn: "not_connected"
          },
          implementationStatus: "foundation"
        }, null, 2)
      }]
    })
  );

  server.registerTool(
    "dating.system.capabilities",
    {
      description: "List implemented and planned Dating Dong MCP capability domains.",
      inputSchema: {}
    },
    async () => ({
      content: [{
        type: "text",
        text: JSON.stringify({
          server: "dating-dong-mcp",
          protocol: "Model Context Protocol",
          transport: "Streamable HTTP",
          endpoint: "/mcp",
          capabilities: ["system.status", "system.capabilities"],
          plannedDomains: [
            "profile",
            "consent",
            "edna-session",
            "discovery",
            "connections",
            "safety"
          ],
          implementationStatus: "foundation",
          integrations: {
            edna: "adapter not implemented",
            beyondProtocol: "adapter not implemented",
            lmn: "adapter not implemented"
          }
        }, null, 2)
      }]
    })
  );

  return server;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      return Response.json({
        service: "dating-dong-mcp",
        status: "ok",
        transport: "streamable-http",
        endpoint: "/mcp"
      });
    }

    if (url.pathname !== "/mcp") {
      return new Response("Not found", { status: 404 });
    }

    const allowedHostname = env.MCP_ALLOWED_HOSTNAME;
    if (!allowedHostname || allowedHostname === "SET_AFTER_FIRST_DEPLOY") {
      return Response.json(
        { error: "MCP_ALLOWED_HOSTNAME must be configured with the deployed Worker hostname." },
        { status: 503 }
      );
    }

    const allowedHostnames = allowedHostname
      .split(",")
      .map((hostname) => hostname.trim().toLowerCase())
      .filter(Boolean);

    const handler = createMcpHandler(createServer, {
      route: "/mcp",
      allowedHostnames
    });

    return handler(request, env, ctx);
  }
};
