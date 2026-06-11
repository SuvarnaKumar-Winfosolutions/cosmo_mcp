# Implementation Tasks — Cosmos MCP Server (read-only)

Small, ordered tasks implementing only read operations: list databases, list containers, read documents.

1) Scaffold project
   - Create `package.json` and `tsconfig.json` with TypeScript build scripts.
   - Verify `npm install` succeeds.
   - Verification: `npm run build` compiles without errors.

2) Add dependencies
   - Install `@azure/cosmos`, `@azure/identity` (optional), and `mcp-sdk` plus `typescript` and `ts-node` as dev deps.
   - Verification: packages present in `package.json` and `node_modules`.

3) Create Cosmos client factory
   - File: `src/cosmos/client.ts`
   - Implement: single exported `getCosmosClient()` that reads `COSMOS_ENDPOINT` and `COSMOS_KEY` (or uses AAD) and returns a shared `CosmosClient` instance.
   - Verification: unit test that client is created and does not throw with env vars mocked.

4) Add shared types and config
   - File: `src/cosmos/types.ts`, `src/config.ts`
   - Implement small DTOs (`DatabaseInfo`, `ContainerInfo`, `ReadOptions`) and env validation.
   - Verification: type-check passes.

5) Implement `listDatabases` tool
   - File: `src/mcpTools/listDatabases.ts`
   - Use `client.databases.readAll()` to return `{ id, _rid? }[]`.
   - Verification: mock Cosmos client to return sample DB list; tool returns expected shape.

6) Implement `listContainers` tool
   - File: `src/mcpTools/listContainers.ts`
   - Input: `{ databaseId }`. Use `client.database(databaseId).containers.readAll()`.
   - Verification: returns containers; invalid `databaseId` produces mapped 404 error.

7) Implement `readDocument` tool
   - File: `src/mcpTools/readDocument.ts`
   - Inputs: `{ databaseId, containerId, pageSize?, continuationToken?, query? }`.
   - Behavior: run query when provided; otherwise enumerate items with pagination. Enforce `pageSize` max.
   - Verification: pagination returns `continuationToken` when more pages exist; invalid query returns 400.

8) Add error mapping and utils
   - File: `src/utils/errors.ts`, `src/utils/logger.ts`
   - Implement: convert Cosmos errors to MCP-friendly errors; simple logger that avoids leaking secrets.
   - Verification: errors from mocked SDK map to correct HTTP/MCP codes.

9) MCP registration and bootstrap
   - File: `src/index.ts`
   - Implement: register `list_databases`, `list_containers`, `read_document` with MCP SDK and wire handlers to the tools.
   - Verification: start server locally and MCP client can invoke a tool (mock or integration test).

10) Add basic tests and linting
    - Add unit tests for each tool's input validation and error mapping.
    - Add `eslint`/`prettier` config.
    - Verification: `npm test` runs and lint passes.

11) Documentation
    - File: `README.md` with run instructions, env vars, and example requests.
    - Verification: README contains `npm run start` and example payloads.

12) Final review
    - Run a manual integration test against a non-production Cosmos account (or local emulator) to verify end-to-end behavior.
    - Update `tasks.md` with any discovered follow-ups.
