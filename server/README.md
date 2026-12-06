# Dating Dong server — local development

## Requirements
- Node.js 20 or newer
- npm

## Install and test

    cd server
    npm install
    npm test

## Start the MCP server

    npm start

The server uses MCP stdio transport. It is launched by an MCP-compatible client; it is not an HTTP web server.

## Security notes
- Do not commit credentials, tokens, private keys or real user data.
- Core contracts are pure validation and authorization helpers. No login provider, database, session store or production revocation mechanism is connected yet.
- Authorization helpers accept only principals created by trusted server-side authentication middleware. Never construct a trusted principal from arbitrary tool arguments.
- External services must use isolated adapters and must not share another project's server or database.
