# Roadmap

This roadmap distinguishes planned work from implemented functionality. Nothing below should be treated as shipped until code and tests exist.

## Phase 0 — Repository foundation
- [x] Confirm public repository and default branch.
- [x] Add initial architecture and privacy baselines.
- [ ] Add contribution and local development instructions.

## Phase 1 — Contract and integration audit
- [ ] Inspect the current EDNA repository and identify real, callable interfaces.
- [ ] Inspect Beyond Protocol identity, credential and revocation interfaces.
- [ ] Inspect LMN MCP and storage interfaces.
- [ ] Record exact API contracts, authentication requirements and limitations.
- [ ] Define versioned TypeScript schemas and contract tests.

## Phase 2 — EDNA session proof of concept
- [ ] Build a minimal HTTPS EDNA session page.
- [ ] Implement consent, cancel and local measurement lifecycle.
- [ ] Implement short-lived session binding and replay protection.
- [ ] Add tests proving raw signals are not sent to the backend.

## Phase 3 — Dating Dong service foundation
- [ ] Define authentication and user identity mapping.
- [ ] Implement profile and consent services.
- [ ] Add MCP tools with server-side authorization.
- [ ] Add audit events that exclude sensitive content.

## Phase 4 — Discovery and connections
- [ ] Implement privacy-filtered discovery.
- [ ] Implement explainable, versioned matching.
- [ ] Implement connection requests, acceptance, blocking and reporting.
- [ ] Add abuse prevention and rate limits.

## Phase 5 — Integration and validation
- [ ] Integrate verified Beyond Protocol contracts.
- [ ] Integrate LMN only for approved data classes.
- [ ] Run privacy, security, performance and usability tests.
- [ ] Validate EDNA independently before making validation claims.
