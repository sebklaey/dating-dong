# Security & Privacy Baseline

**Status:** Initial requirements; not a security audit.

## Core rules

1. Collect the minimum data required for a clearly stated purpose.
2. Keep raw EDNA interaction signals on the device.
3. Never put dating profiles, private messages, personal identifiers or raw EDNA signals on a public blockchain or public LMN storage.
4. Require explicit, granular consent for EDNA measurement, sharing a result, profile visibility, agent delegation and contacting another person.
5. Enforce authorization on the server. A prompt, model decision or client-side flag is not authorization.
6. Use short-lived, single-use EDNA sessions with cryptographically strong nonces and replay protection.
7. Bind each EDNA proof to the authenticated user, session, purpose, expiry and measurement version.
8. Make consent revocation, blocking, reporting and profile deletion available to the user.
9. Encrypt network traffic and sensitive stored data; design end-to-end encryption for private messaging before implementing messages.
10. Keep secrets out of source control and logs.

## EDNA-specific safeguards

- Explain what is measured and what is not measured.
- Request browser permissions only when needed.
- Provide a clear stop/cancel action.
- Do not silently activate camera, microphone, location or other device sensors.
- Do not transmit raw event streams.
- Make the user review and approve any result before it is shared.
- Treat measurements as probabilistic signals, not proof of a person's worth, truthfulness, identity or mental state.
- Do not present EDNA as validated until the documented validation criteria are met by independent testing.

## AI-agent boundaries

- Tools receive only the scopes needed for the requested action.
- Delegation is time-limited and revocable.
- Agents may prepare a connection request but may not send it without user approval.
- Agents may not reveal private profile fields or bypass blocks.
- All sensitive actions are auditable without recording private message content.

## Release gates

Before a public launch: threat model, privacy review, consent-flow tests, authorization tests, replay tests, abuse controls, deletion verification, dependency review and independent security assessment.
