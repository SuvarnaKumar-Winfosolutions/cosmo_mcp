# Cosmos MCP Server — Design Plan

Purpose
-------
Design a read-only Cosmos DB MCP server for AI agents using Node.js, TypeScript, the MCP SDK, and the Azure Cosmos DB SDK. The server will implement three MCP tools: `list_databases`, `list_containers`, and `read_document`.

Required Techstack
---------------------
- Node.js (already installed)
- TypeScript(Already installed)
- MCP SDK (use host-provided MCP SDK package; placeholder: `mcp-sdk`)
- Azure Cosmos DB SDK: `@azure/cosmos`
- Azure Identity (optional, for AAD): `@azure/identity`
- Runtime/dev: `ts-node`, `nodemon` (optional)
- Build/test: `eslint`, `prettier`, `jest` (optional)

Example `package.json` deps (minimal):

{
  "dependencies": {
    "@azure/cosmos": "^4.x",
    "@azure/identity": "^2.x",
    "mcp-sdk": "^1.x"
  },
  "devDependencies": {
    "typescript": "^5.x",
    "ts-node": "^10.x"
  }
}

Architecture
------------
MCP client → MCP server → Azure Cosmos DB

- MCP client: an AI agent or host that invokes MCP tools via the host's MCP client integration.
- MCP server: TypeScript service that registers MCP tools and translates tool calls to Cosmos SDK operations.
- Cosmos DB: Azure Cosmos account storing databases, containers, and documents.

MCP Tool Design
---------------
Tools exposed to agents (read-only):

1) `list_databases`
   - Inputs: none
   - Output: [{ id: string, _rid?: string, metadata?: {} }]
   - Behavior: enumerates databases in the configured Cosmos account. Uses `CosmosClient.databases.readAll()`.

2) `list_containers`
   - Inputs: `{ databaseId: string }`
   - Output: [{ id: string, partitionKey: string, _rid?: string, metadata?: {} }]
   - Behavior: lists containers for `databaseId` using `client.database(databaseId).containers.readAll()`.
   - Errors: return 404 if database not found.

3) `read_document`
   - Inputs: `{ databaseId: string, containerId: string, pageSize?: number, continuationToken?: string, query?: string }`
   - Output: `{ documents: any[], continuationToken?: string|null, count: number }`
   - Behavior:
     - If `query` provided, run it via `container.items.query(query, { maxItemCount: pageSize, continuationToken })`.
     - Otherwise, return items via `readAll()` with pagination.
     - Enforce `pageSize` limits (e.g., max 1000) to avoid large responses.

Folder structure
----------------
- `src/`
  - `index.ts` — MCP server bootstrap and registration
  - `mcpTools/`
    - `listDatabases.ts`
    - `listContainers.ts`
    - `readDocument.ts`
  - `cosmos/`
    - `client.ts` — Cosmos client factory and connection helpers
    - `types.ts` — shared types and interfaces
  - `utils/`
    - `errors.ts` — error mapping and helpers
    - `logger.ts` — minimal logging wrapper
  - `config.ts` — env/config validation
- `package.json`, `tsconfig.json`, `README.md`

