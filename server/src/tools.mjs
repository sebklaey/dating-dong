/**
 * Dating Dong's own MCP tool definitions.
 * This module deliberately has no dependency on EDNA, Beyond Protocol or LMN.
 */

export function getSystemStatus() {
  return {
    service: "dating-dong-mcp",
    status: "ok",
    version: "0.1.0",
    integrations: {
      edna: "not_connected",
      beyondProtocol: "not_connected",
      lmn: "not_connected"
    },
    note: "Independent Dating Dong server. No external project is called by this status tool."
  };
}

export function getCapabilities() {
  return {
    server: "dating-dong-mcp",
    protocol: "Model Context Protocol",
    capabilities: [
      "system.status",
      "system.capabilities"
    ],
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
  };
}
