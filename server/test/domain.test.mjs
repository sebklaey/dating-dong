import test from "node:test";
import assert from "node:assert/strict";
import { validateConsent, validateProfile } from "../src/domain.mjs";

test("profile accepts a minimal private profile and normalizes values", () => {
  const result = validateProfile({
    displayName: "  Alex ",
    bio: " Hello ",
    interests: ["music", "music", " art "]
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.value.interests, ["music", "art"]);
  assert.equal(result.value.visibility, "private");
});

test("profile rejects invalid fields", () => {
  const result = validateProfile({ displayName: "", bio: "x".repeat(501), interests: [], visibility: "public" });
  assert.equal(result.valid, false);
  assert.equal(result.errors.length, 3);
});

test("consent requires explicit choices for every purpose", () => {
  assert.equal(validateConsent({ policyVersion: "2026-12" }).valid, false);
});

test("consent preserves explicit false values", () => {
  const result = validateConsent({
    policyVersion: "2026-12",
    profileDiscovery: false,
    ednaSession: true,
    matching: false
  });
  assert.equal(result.valid, true);
  assert.equal(result.value.profileDiscovery, false);
  assert.equal(result.value.ednaSession, true);
  assert.equal(result.value.matching, false);
});
