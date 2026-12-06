# Dating Dong — Architecture

**Status:** Independent architecture baseline  
**Date:** 2026-12-06

## 1. Product model

Dating Dong is an AI-first connection network. It owns its application, data model, MCP server, service logic and deployment. External projects are optional integrations, never runtime foundations.

The AI client is the primary user interface. Dating Dong supplies narrowly scoped services through its own MCP server. EDNA is a separate browser experience used only when the user chooses to run a local measurement.

The protocol and service contracts remain client-neutral; ChatGPT is an initial target client, not a platform dependency.

## 2. Ownership boundary

Dating Dong independently owns:
- MCP server and tool definitions
- authentication and authorization
- profile and consent data models
- EDNA session orchestration
- discovery, matching and connection logic
- safety, moderation and audit policy
- deployment configuration, tests and release process

No source code, server process, database, credentials or deployment is shared with EDNA, Beyond Protocol or LMN. Optional integrations must be implemented as isolated adapters inside this repository, based on inspected and versioned contracts.

## 3. Components

### AI client
- Guides onboarding and profile creation.
- Explains discovery and matching results.
- Requests explicit consent before sharing information or initiating contact.
- Presents user-controlled connection and safety actions.

### Dating Dong MCP server
- Independently implemented in `server/`, using the official MCP SDK and stdio transport.
- Exposes only Dating Dong-owned tools.
- Authenticates the user and binds every operation to that user's identity as user-facing tools are added.
- Enforces scopes and consent server-side; model instructions are never an authorization mechanism.
- Returns structured, minimal data and auditable operation identifiers.

### EDNA local web session
- Opens at a dedicated HTTPS URL in the user's browser.
- Uses only browser APIs and signals actually available on that device.
- Displays the purpose, duration, permissions and data handling before measurement.
- Processes raw interaction signals locally wherever technically possible.
- Sends no raw signal stream to Dating Dong.
- Returns a short-lived, verifiable measurement result only after explicit user confirmation.
- Clearly labels the result as experimental until EDNA has passed independent validation.

### Dating Dong services
- Profile service: user-controlled profile data and visibility.
- Consent service: granular, revocable permissions.
- Session service: short-lived EDNA session lifecycle and proof verification.
- Discovery service: candidate retrieval under visibility and block rules.
- Matching service: explainable matching features and versioned scoring.
- Connection service: requests, acceptance, blocking and reporting.

### Optional integration adapters
- EDNA adapter: communicates with the EDNA client/engine through a documented contract. Dating Dong does not embed or run the EDNA MCP server.
- Beyond Protocol adapter: optional identity and verifiable-authorization integration, subject to verified API capabilities. Dating Dong retains its own account and authorization model.
- LMN adapter: optional transport/storage integration only for approved data classes. LMN is not Dating Dong's database or application runtime.

## 4. Primary EDNA flow

1. The AI client requests an EDNA session through the Dating Dong MCP server.
2. Dating Dong creates a random, short-lived session bound to the authenticated user and requested purpose.
3. The AI client gives the user the session URL and explains why it is needed.
4. The user opens the EDNA page and reviews consent and browser permissions.
5. EDNA measures locally and displays a result summary.
6. The user explicitly chooses whether to share the result.
7. The EDNA client submits a one-time proof bound to the session nonce, user, purpose, issue time and expiry.
8. Dating Dong verifies session binding, expiry, replay protection and proof integrity using its own session service.
9. The AI client receives only the minimum approved result and can continue the requested workflow.

A URL or session ID alone is not proof of a measurement. A browser page must not be able to assert a trusted result merely by posting arbitrary JSON.

## 5. Initial MCP capability groups

Implemented in the initial foundation:
- `dating.system.status`
- `dating.system.capabilities`

Planned Dating Dong-owned tools:
- `dating.profile` — create, read, update and delete the user's profile.
- `dating.consent` — inspect, grant and revoke granular permissions.
- `dating.edna.session` — create, inspect and complete a short-lived measurement session.
- `dating.discovery` — search eligible profiles and retrieve match explanations.
- `dating.connection` — request, accept, decline, block and report.
- `dating.safety` — privacy controls, abuse reports and account protections.

Every tool must enforce authentication, ownership, consent, rate limits and input validation independently of the AI client.

## 6. Data boundaries

| Data | Storage / handling |
| --- | --- |
| Raw EDNA signals | Local device processing; never sent to Dating Dong |
| EDNA result/proof | Minimal, purpose-bound, short-lived; share only with consent |
| Dating profile | Protected Dating Dong application database; user-controlled visibility |
| Private messages | Dedicated secure messaging design; never public-chain data |
| External identity credentials | Optional Beyond Protocol adapter; Dating Dong authorization remains authoritative |
| Audit events | Minimal metadata; no message bodies, profile contents or raw signals |
| LMN artifacts | Only explicitly approved, encrypted and non-sensitive artifacts |

## 7. Architectural constraints

- No cross-user profile access without explicit visibility rules.
- No AI agent may widen its own delegated scope.
- No contact action without the user's explicit approval.
- Consent revocation must take effect server-side.
- Blocking must be enforced in discovery and connection flows.
- Matching must not treat EDNA as a truth detector or claim certainty about a person's identity, intent or compatibility.
- Integrations must not create shared runtime or shared databases.
- Every integration must be based on inspected, versioned contracts rather than assumed endpoints.

### Dating Dong-owned sensor bundle (initial POC)

- A project-local browser copy of the sensor engine is stored at `app/src/sensor/dating-dong-sensor.js` and exposed as `DatingDongSensor`.
- The source provenance and rights-holder authorization are recorded in `app/src/sensor/NOTICE.md`.
- The initial UI lives at `app/sensor/`; it requires explicit local-session consent and does not submit, persist or export readings.
- The app does not import the EDNA npm package, run the EDNA MCP server, or call the hosted EDNA endpoint.
- This first POC is not yet connected to account authentication, server-side session binding, proof verification or matching.
