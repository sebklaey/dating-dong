# Dating Dong Sensor Engine — provenance and authorization

Dating Dong bundles an independent copy of the browser sensor engine from the SEBKLAEY/EDNA repository.

- Source repository: https://github.com/sebklaey/EDNA
- Source file: src/edna.js
- Source commit blob: d2ca3283d15ba73e5a93977786ddcc786eaca01e
- Bundled path: app/src/sensor/dating-dong-sensor.js
- Rights holder: Sebastian Kläy / SEBKLAEY Agency
- Authorization: the rights holder expressly authorized this copy for the Dating Dong project in the ChatGPT conversation on 2026-12-06.

The bundled file retains the original copyright and attribution notices. Its browser global is renamed to `DatingDongSensor` so the Dating Dong app loads its own bundled copy rather than a remote EDNA package or service.

This authorization records the owner's project-specific instruction; it does not purport to amend the EDNA repository's general license for third parties. Any distribution or commercial licensing to third parties remains subject to the rights holder's terms.

The engine is bundled as source in this repository. Dating Dong does not import, call, proxy, or launch the existing EDNA MCP server, hosted endpoint, database, billing, or account system.
