# Dating Dong — Architecture

**Status:** Initial architecture baseline  
**Date:** 2026-12-06

## 1. Product model

Dating Dong is an AI-first connection network. The AI client is the primary user interface; Dating Dong supplies narrowly scoped services through an MCP gateway. EDNA is a separate web experience used only when the user chooses to run a local measurement.

The system must not depend on a single AI vendor. ChatGPT is an initial target client, while the protocol and service contracts should remain client-neutral.

## 2. Components

### AI client
- Guides onboarding and profile creation.
- Explains discovery and matching results.
- Requests explicit consent before sharing information or initiating contact.
- Presents user-controlled connection and safety actions.

### MCP gateway
- Exposes versioned tools for profile, consent, discovery and connections.
- Authenticates the user and binds every operation to that user's identity.
- Enforces scopes and consent server-side; model instructions are never an authorization mechanism.
- Returns structured, minimal data and auditable operation identifiers.

### EDNA local web session
- Opens at a dedicated HTTPS URL in the user's browser.
- Uses only browser APIs and signals actually available on that device.
- Displays the purpose, duration, permissions and data handling before measurement.
- Processes raw interaction signals locally wherever technically possible.
- Sends no raw signal stream to the MCP server.
- Returns a short-lived, verifiable measurement result only after explicit user confirmation.
- Clearly labels the result as experimental until EDNA has passed independent validation.

### Resonance services
- Profile service: user-controlled profile data and visibility.
- Consent service: granular, revocable permissions.
- Discovery service: candidate retrieval under visibility and block rules.
- Matching service: explainable matching features and versioned scoring.
- Connection service: requests, acceptance, blocking and reporting.

### Infrastructure adapters
- Beyond Protocol adapter: identity and verifiable authorization integration, subject to actual API capabilities.
- LMN adapter: only approved, appropriately encrypted artifacts or non-sensitive protocol data. Private profiles, messages and raw EDNA signals must not be published to LMN or a public chain.

## 3. Primary EDNA flow

1. The AI client requests an EDNA session through the MCP gateway.
2. The gateway creates a random, short-lived session bound to the authenticated user and requested purpose.
3. The AI client gives the user the session URL and explains why it is needed.
4. The user opens the EDNA page and reviews consent and browser permissions.
5. EDNA measures locally and displays a result summary.
6. The user explicitly chooses whether to share the result.
7. EDNA submits a one-time proof bound to the session nonce, user, purpose, issue time and expiry.
8. The gateway verifies session binding, expiry, replay protection and proof integrity.
9. The AI client receives only the minimum approved result and can continue the requested workflow.

A URL or session ID alone is not proof of a measurement. A browser page must not be able to assert a trusted result merely by posting arbitrary JSON.

## 4. Initial MCP capability groups

Proposed tool groups (names are provisional, not implemented APIs):

- dating.profile — create, read, update and delete the user's profile.
- dating.consent — inspect, grant and revoke granular permissions.
- dating.edna — create, inspect and complete a short-lived measurement session.
- dating.discovery — search eligible profiles and retrieve match explanations.
- dating.connection — request, accept, decline, block and report.
- dating.safety — privacy controls, abuse reports and account protections.

Every tool must enforce authentication, ownership, consent, rate limits and input validation independently of the AI client.

## 5. Data boundaries

| Data | Storage / handling |
| --- | --- |
| Raw EDNA signals | Local device processing; never sent to Dating Dong |
| EDNA result/proof | Minimal, purpose-bound, short-lived; share only with consent |
| Dating profile | Protected application database; user-controlled visibility |
| Private messages | Dedicated secure messaging design; never public-chain data |
| Identity credentials | Through a verified Beyond Protocol integration |
| Audit events | Minimal metadata; no message bodies, profile contents or raw signals |
| LMN artifacts | Only explicitly approved, encrypted and non-sensitive artifacts |

## 6. Architectural constraints

- No cross-user profile access without explicit visibility rules.
- No AI agent may widen its own delegated scope.
- No contact action without the user's explicit approval.
- Consent revocation must take effect server-side.
- Blocking must be enforced in discovery and connection flows.
- Matching must not treat EDNA as a truth detector or claim certainty about a person's identity, intent or compatibility.
- Every integration must be based on inspected, versioned contracts rather than assumed endpoints.
