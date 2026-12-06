# Roadmap

Dating Dong is implemented as an independent project. Its own MCP server, application logic, data model and deployment are built here. EDNA, Beyond Protocol and LMN are optional integrations through isolated adapters; their servers and runtime are not reused.

This roadmap distinguishes planned work from implemented functionality. Nothing below should be treated as shipped until code and tests exist.

## Phase 0 — Independent foundation
- [x] Confirm public repository and default branch.
- [x] Add architecture and security/privacy baselines.
- [x] Create an independent MCP server package in `server/`.
- [x] Implement `dating.system.status` and `dating.system.capabilities`.
- [x] Add initial unit tests for the server's pure tool functions.
- [x] Add contribution and local development instructions; collaborator Klaus (Apps with Love) added.

## Phase 1 — Dating Dong core contracts
- [x] Define Dating Dong-owned versioned validation contracts for accounts, profiles, consent and sessions.
- [x] Define authentication trust boundary, authorization scopes, resource ownership, expiry and revocation rules.
- [x] Add contract tests and local server development instructions.
- [x] Define and test isolated external integration adapter boundaries.

## Phase 2 — Dating Dong sensor session proof of concept
- [x] Inspect the existing sensor engine API and define the project-local browser bundle boundary.
- [x] Copy the browser sensor engine into Dating Dong under the rights holder's explicit project authorization; retain source attribution.
- [x] Rename the browser export to DatingDongSensor and avoid the EDNA package, MCP server and hosted service.
- [x] Build an initial consent-gated, local-only browser session page.
- [x] Add a bundle smoke test (written; execution still pending).
- [x] Rename runtime-facing engine identifiers and browser export for Dating Dong; retain original source attribution and required seal.
- [ ] Inspect and validate browser permission handling on desktop and mobile devices.
- [ ] Build a Dating Dong-owned HTTPS sensor session page and server-side orchestration service.
- [ ] Implement consent, cancel and local measurement lifecycle.
- [ ] Implement short-lived session binding and replay protection.
- [ ] Add tests proving raw signals are not sent to the backend.
- [ ] Do not run or embed the EDNA MCP server.

## Phase 3 — Dating Dong services
- [ ] Implement account authentication and identity mapping.
- [ ] Implement profile and consent services with protected persistence.
- [ ] Add Dating Dong-owned MCP tools with server-side authorization.
- [ ] Add audit events that exclude sensitive content.

## Phase 4 — Discovery and connections
- [ ] Implement privacy-filtered discovery.
- [ ] Implement explainable, versioned matching.
- [ ] Implement connection requests, acceptance, blocking and reporting.
- [ ] Add abuse prevention and rate limits.

## Phase 5 — Optional integrations and validation
- [ ] Implement an isolated EDNA adapter against verified client contracts.
- [ ] Inspect and, if useful, implement a separate Beyond Protocol adapter.
- [ ] Inspect and, if useful, implement a separate LMN adapter.
- [ ] Ensure no shared runtime, credentials or databases.
- [ ] Run privacy, security, performance and usability tests.
- [ ] Validate EDNA independently before making validation claims.
