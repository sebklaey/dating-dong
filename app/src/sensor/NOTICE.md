# Dating Dong Sensor Engine — provenance and authorization

Dating Dong bundles an independent, project-local copy of the browser sensor engine from the SEBKLAEY/EDNA repository.

- Source repository: https://github.com/sebklaey/EDNA
- Source file: src/edna.js
- Source commit blob: d2ca3283d15ba73e5a93977786ddcc786eaca01e
- Bundled path: app/src/sensor/dating-dong-sensor.js
- Rights holder: Sebastian Kläy / SEBKLAEY Agency
- Authorization: the rights holder expressly authorized copying the engine into the Dating Dong project in the ChatGPT conversation on 2026-12-06.

## Scope

The rights holder's project-specific authorization permits copying and adapting this engine for inclusion in the Dating Dong codebase and Dating Dong app. The code retains its original copyright attribution. Internal runtime identifiers and the browser export were renamed for the Dating Dong application.

This authorization is limited to the Dating Dong project. It does not transfer ownership of the original engine or grant rights to reuse it in unrelated products. Any third-party licensing or distribution terms remain for the rights holder to determine.

The original EDNA license is preserved in [EDNA-LICENSE.txt](./EDNA-LICENSE.txt). This notice records the owner's project-specific permission for Dating Dong; it is not a general replacement license for the EDNA repository.

## Independence boundary

The bundled code runs locally in the Dating Dong browser app. Dating Dong does not import the EDNA npm package, run or call the EDNA MCP server, call the hosted EDNA endpoint, or use EDNA's account, billing, database or deployment infrastructure.
