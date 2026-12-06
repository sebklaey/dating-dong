/**
 * Dating Dong core domain contracts.
 * Pure validation only: persistence and identity authorization are separate layers.
 */

export const PROFILE_SCHEMA_VERSION = "1.0.0";
export const CONSENT_SCHEMA_VERSION = "1.0.0";

const ALLOWED_VISIBILITY = new Set(["private", "discoverable"]);

export function validateProfile(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, errors: ["profile must be an object"] };
  }

  const errors = [];
  const displayName = typeof input.displayName === "string" ? input.displayName.trim() : "";
  const bio = typeof input.bio === "string" ? input.bio.trim() : "";
  const interests = Array.isArray(input.interests) ? input.interests : null;
  const visibility = input.visibility ?? "private";

  if (displayName.length < 1 || displayName.length > 40) {
    errors.push("displayName must contain 1–40 characters");
  }
  if (bio.length > 500) errors.push("bio must contain at most 500 characters");
  if (!interests || interests.length > 20 ||
      interests.some((item) => typeof item !== "string" || item.trim().length < 1 || item.trim().length > 40)) {
    errors.push("interests must be an array of at most 20 strings, each 1–40 characters");
  }
  if (!ALLOWED_VISIBILITY.has(visibility)) {
    errors.push("visibility must be private or discoverable");
  }

  if (errors.length) return { valid: false, errors };

  return {
    valid: true,
    value: {
      schemaVersion: PROFILE_SCHEMA_VERSION,
      displayName,
      bio,
      interests: [...new Set(interests.map((item) => item.trim()))],
      visibility
    }
  };
}

const CONSENT_KEYS = ["profileDiscovery", "ednaSession", "matching"];

export function validateConsent(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, errors: ["consent must be an object"] };
  }

  const errors = [];
  if (typeof input.policyVersion !== "string" || !input.policyVersion.trim()) {
    errors.push("policyVersion is required");
  }
  for (const key of CONSENT_KEYS) {
    if (typeof input[key] !== "boolean") errors.push(`${key} must be an explicit boolean`);
  }
  if (errors.length) return { valid: false, errors };

  return {
    valid: true,
    value: {
      schemaVersion: CONSENT_SCHEMA_VERSION,
      policyVersion: input.policyVersion.trim(),
      profileDiscovery: input.profileDiscovery,
      ednaSession: input.ednaSession,
      matching: input.matching
    }
  };
}
