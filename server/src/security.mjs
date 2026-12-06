/**
 * Dating Dong authorization contract helpers.
 * Principals must come from trusted middleware after credential verification.
 * These helpers do not verify JWTs, API keys, passwords or signatures.
 */
const isDate = (v) => typeof v === "string" && Number.isFinite(Date.parse(v));

export function validateAccount(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { valid: false, errors: ["account must be an object"] };
  const errors = [];
  if (typeof input.accountId !== "string" || !input.accountId.trim()) errors.push("accountId is required");
  if (!["active", "suspended", "deleted"].includes(input.status)) errors.push("status must be active, suspended or deleted");
  if (!isDate(input.createdAt)) errors.push("createdAt must be an ISO-compatible date");
  if (errors.length) return { valid: false, errors };
  return { valid: true, value: { schemaVersion: "1.0.0", accountId: input.accountId.trim(), status: input.status, createdAt: new Date(input.createdAt).toISOString() } };
}

export function validateSession(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { valid: false, errors: ["session must be an object"] };
  const errors = [];
  if (typeof input.sessionId !== "string" || !input.sessionId.trim()) errors.push("sessionId is required");
  if (typeof input.accountId !== "string" || !input.accountId.trim()) errors.push("accountId is required");
  if (!["edna_measurement", "profile_review"].includes(input.purpose)) errors.push("purpose is unsupported");
  if (!["pending", "completed", "cancelled", "revoked", "expired"].includes(input.status)) errors.push("status is invalid");
  if (!isDate(input.expiresAt)) errors.push("expiresAt must be an ISO-compatible date");
  if (errors.length) return { valid: false, errors };
  return { valid: true, value: { schemaVersion: "1.0.0", sessionId: input.sessionId.trim(), accountId: input.accountId.trim(), purpose: input.purpose, status: input.status, expiresAt: new Date(input.expiresAt).toISOString() } };
}

/**
 * ownerId must be loaded from the protected resource, not trusted from caller input.
 * principal must have been authenticated by trusted server-side middleware.
 */
export function authorizeAction({ principal, ownerId, requiredScopes = [], consent = null, requiredConsent = [], now = new Date() }) {
  const deny = (reason) => ({ allowed: false, reason });
  if (!principal || typeof principal !== "object") return deny("unauthenticated");
  if (typeof principal.subject !== "string" || !principal.subject) return deny("invalid_principal");
  if (principal.revoked === true) return deny("revoked");
  if (!isDate(principal.expiresAt) || Date.parse(principal.expiresAt) <= now.getTime()) return deny("expired");
  if (ownerId !== undefined && principal.subject !== ownerId) return deny("not_resource_owner");
  const scopes = Array.isArray(principal.scopes) ? principal.scopes : [];
  if (requiredScopes.some((scope) => !scopes.includes(scope))) return deny("missing_scope");
  if (requiredConsent.length && (!consent || typeof consent !== "object")) return deny("consent_missing");
  if (requiredConsent.some((key) => consent[key] !== true)) return deny("consent_not_granted");
  return { allowed: true, subject: principal.subject };
}
