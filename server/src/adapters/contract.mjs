/**
 * Minimal boundary for optional external integrations.
 * Core domain code does not import or launch another project's MCP server.
 */
export function validateAdapter(adapter) {
  if (!adapter || typeof adapter !== "object" || typeof adapter.name !== "string" || !adapter.name.trim()) {
    return { valid: false, errors: ["adapter name is required"] };
  }
  if (typeof adapter.getCapabilities !== "function") {
    return { valid: false, errors: ["getCapabilities must be a function"] };
  }
  return { valid: true, value: { name: adapter.name.trim() } };
}
