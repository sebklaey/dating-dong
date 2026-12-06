import test from "node:test";
import assert from "node:assert/strict";
import { authorizeAction, validateAccount, validateSession } from "../src/security.mjs";

const principal = { subject: "acct_123", scopes: ["profile:read", "profile:write"], expiresAt: "2099-01-01T00:00:00.000Z", revoked: false };

test("account contract accepts active account without credentials", () => {
  const r = validateAccount({ accountId: "acct_123", status: "active", createdAt: "2026-12-06T08:00:00Z" });
  assert.equal(r.valid, true);
  assert.equal(r.value.accountId, "acct_123");
});

test("session contract validates owner, purpose, state and expiry", () => {
  const r = validateSession({ sessionId: "ses_123", accountId: "acct_123", purpose: "edna_measurement", status: "pending", expiresAt: "2026-12-06T09:00:00Z" });
  assert.equal(r.valid, true);
});

test("authorization allows matching owner and required scope", () => {
  assert.equal(authorizeAction({ principal, ownerId: "acct_123", requiredScopes: ["profile:read"] }).allowed, true);
});

test("authorization denies cross-account access", () => {
  assert.equal(authorizeAction({ principal, ownerId: "acct_other" }).reason, "not_resource_owner");
});

test("authorization denies missing scopes", () => {
  assert.equal(authorizeAction({ principal, ownerId: "acct_123", requiredScopes: ["profile:delete"] }).reason, "missing_scope");
});

test("authorization denies expired and revoked principals", () => {
  assert.equal(authorizeAction({ principal: { ...principal, expiresAt: "2020-01-01T00:00:00Z" }, now: new Date("2026-12-06T08:00:00Z") }).reason, "expired");
  assert.equal(authorizeAction({ principal: { ...principal, revoked: true } }).reason, "revoked");
});

test("authorization requires explicit consent", () => {
  const r = authorizeAction({ principal, ownerId: "acct_123", requiredConsent: ["ednaSession"], consent: { ednaSession: false } });
  assert.equal(r.reason, "consent_not_granted");
});
