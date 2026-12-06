# Dating Dong

**AI-first human connection and dating network.**

Dating Dong is designed around a simple idea: people interact with the service through the AI assistant they already use. A separate EDNA web experience performs explicitly consented, on-device interaction-signal measurements. The network connects identity, consent, discovery and matching through dedicated services.

## Product principles

- **AI-first interface:** ChatGPT and other compatible AI clients are the primary interaction surface.
- **Local-first EDNA:** raw interaction signals stay on the user's device; only an explicitly approved result or proof may leave it.
- **Human control:** no profile publication, contact, data sharing or delegated agent action without the relevant user consent.
- **Composable infrastructure:** integrate with EDNA, Beyond Protocol and LMN through documented interfaces rather than copying their implementations.
- **Privacy by design:** keep private profiles, messages and raw sensor data out of public ledgers and public network storage.

## System at a glance

1. **AI client** — conversation, onboarding, profile management, discovery and connection workflows.
2. **MCP gateway** — authenticated, scoped tools exposed to compatible AI clients.
3. **EDNA local session** — a separate browser page for local measurement, permissions and user confirmation.
4. **Resonance services** — profile, consent, discovery, matching and connection workflows.
5. **Trust and infrastructure adapters** — integration boundaries for Beyond Protocol and LMN.

See Architecture, Security & Privacy and Roadmap in this repository.

## Status

Initial repository foundation. This repository currently contains architecture and security foundations; the application, MCP server and EDNA session flow are not yet implemented. EDNA's measurement quality must be independently validated before any human-proof or matching claim is presented as established.

## Development

Implementation is planned in small, testable stages. Never commit secrets, personal profile data, private messages or raw EDNA measurements.
