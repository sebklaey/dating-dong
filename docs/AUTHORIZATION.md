# Authentication, authorization and ownership contract

**Contract version:** 1.0.0  
**Status:** Pure contract helpers implemented. No login provider, token verification, database or production revocation store is connected.

## Trusted identity boundary

- Authentication middleware or a future provider adapter must cryptographically verify credentials before creating a principal.
- A principal contains subject, scopes, expiresAt and revocation state.
- Never accept a principal object supplied by an untrusted client.
- The helper in server/src/security.mjs evaluates an already trusted principal; it does not verify JWTs, API keys or signatures.

## Ownership and scopes

- Load every private resource with its authoritative owner ID from Dating Dong storage.
- Access is allowed only when principal.subject equals resource.ownerId.
- Cross-account access is denied by default.
- Each operation declares minimum scopes, for example profile:read, profile:write or consent:revoke.
- The AI model and client-side UI are never authorization authorities.

## Expiry, revocation and consent

- Expired or revoked principals are denied.
- Sessions have an owner, fixed purpose, explicit lifecycle state and expiry.
- Missing consent is not consent; every required consent flag must be explicitly true.
- Production must persist revocation and enforce it on every request. This repository currently contains only the contract helper, not a revocation service.

## Account and session records

Account records contain a Dating Dong account ID, lifecycle status and creation timestamp. Authentication credentials are not stored in this record.

Session records contain a session ID, account ID, purpose, lifecycle status and expiry. Nonce storage, one-time consumption and proof verification are later implementation work.

## Adapter boundary

External identity or EDNA integrations must implement a Dating Dong-owned adapter interface. Adapters may translate verified external results into internal contracts; they may not bypass Dating Dong ownership, scopes, consent, expiry or revocation checks.
