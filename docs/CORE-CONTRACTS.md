# Dating Dong core contracts

**Contract version:** 1.0.0  
**Status:** Initial validation layer implemented; not yet connected to persistence or authenticated accounts.

## Profile

- `displayName`: required string, 1–40 characters.
- `bio`: optional string, maximum 500 characters.
- `interests`: up to 20 strings, each 1–40 characters.
- `visibility`: `private` by default, or `discoverable`.
- Unknown fields are not copied into the normalized value.

## Consent

Consent is purpose-specific and requires an explicit boolean for each field:
- `profileDiscovery`
- `ednaSession`
- `matching`

Every consent record includes a `policyVersion`. An explicit `false` is preserved; omission is not treated as consent.

## Boundaries

These functions validate and normalize input only. They do not authenticate a user, authorize ownership, store records, establish legal consent, or run an EDNA measurement. Those responsibilities must be implemented and tested in their respective service layers before production use.

## Account and session

Account records use a Dating Dong-owned account ID, lifecycle status (active, suspended or deleted) and creation timestamp. Credentials are deliberately not part of the account record.

Session records bind a session ID to an account, a declared purpose, lifecycle status and expiry. Session nonce storage, one-time consumption and proof verification are not implemented yet.

## Authorization

See [AUTHORIZATION.md](./AUTHORIZATION.md) for the trusted-principal boundary, scopes, ownership, expiry, revocation and consent enforcement contract. The pure helpers are implemented in server/src/security.mjs; they do not replace credential verification or a production revocation store.

## Local development

See [server/README.md](../server/README.md) for Node.js requirements and install, test and start commands.
