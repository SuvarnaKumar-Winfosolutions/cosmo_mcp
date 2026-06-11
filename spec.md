# Cosmos DB MCP Server — Read-only Spec

Overview
--------
This MCP server exposes read-only Cosmos DB operations for AI agents. It allows agents to:
- list Cosmos DB databases
- list containers inside a selected database
- read documents from a selected container

User Stories
------------
- As an AI agent, I want to list available Cosmos DB databases so I can choose a database to inspect.
- As an AI agent, I want to list containers in a selected database so I can explore data scopes.
- As an AI agent, I want to read documents from a container (with paging and optional simple filtering) so I can analyze data.

Functional Requirements
-----------------------
1. List Databases
   - Operation: `listDatabases()`
   - Returns: array of databases with `id`, `name` (if available), and optional metadata.

2. List Containers
   - Operation: `listContainers(databaseId)`
   - Input: `databaseId` (string)
   - Returns: array of containers with `id`, `name`, `partitionKey`, and optional metadata.

3. Read Documents
   - Operation: `readDocuments(databaseId, containerId, options)`
   - Inputs:
     - `databaseId` (string)
     - `containerId` (string)
     - `options` (object, optional): may include `pageSize` (int), `continuationToken` (string), and `filter` (simple query string or JSON predicate — server may restrict syntax)
   - Returns: `documents` (array), `continuationToken` (string|null), and `count` (int)

Common behavior
---------------
- All operations are read-only and must never expose any write/delete capabilities.
- Responses are JSON and use HTTP status codes (200 success, 4xx client errors, 5xx server errors).
- Support pagination for `readDocuments` via continuation tokens and `pageSize`.
- Validate inputs and return clear error messages for missing/invalid parameters.
- Performance: operations should stream or page results to avoid large memory use for big containers.

Acceptance Criteria
-------------------
- List Databases
  - Given valid server configuration, `listDatabases()` returns a non-empty array (or empty array if none) of objects containing `id`.
  - Response is JSON and returns HTTP 200 on success.

- List Containers
  - Given a valid `databaseId`, `listContainers(databaseId)` returns an array of containers with `id` and `partitionKey`.
  - If `databaseId` does not exist, the server returns a 404 or a well-documented error code.

- Read Documents
  - Given valid `databaseId` and `containerId`, `readDocuments(...)` returns an array of documents and, when results exceed `pageSize`, a non-null `continuationToken`.
  - Pagination: using a returned `continuationToken` fetches the next page and eventually returns `continuationToken: null` when done.
  - Filtering: when a simple `filter` is provided, returned documents match the filter; invalid filter syntax returns a 400 with an explanatory message.

- Security & Safety
  - The server exposes only read operations; no endpoint or command performs create/update/delete.
  - Access to the MCP server follows the host project's authentication and authorization model (agents without read permission receive 403).

Notes / Out of scope
--------------------
- Write, update, or delete operations are intentionally out of scope and must not be implemented.
- Detailed auth mechanisms (OAuth flows, token issuance) are out of scope; assume the MCP host provides agent authentication.

Minimal response shapes (examples)
---------------------------------
- listDatabases():
  ```json
  [ { "id": "db1" }, { "id": "db2" } ]
  ```

- listContainers("db1"):
  ```json
  [ { "id": "c1", "partitionKey": "/pk" } ]
  ```

- readDocuments("db1","c1",{ "pageSize": 2 }):
  ```json
  {
    "documents": [ { "id": "d1", "_rid": "...", "data": {} }, { "id": "d2" } ],
    "continuationToken": "abc123",
    "count": 2
  }
  ```
