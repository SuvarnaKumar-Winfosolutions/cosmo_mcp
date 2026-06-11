import "dotenv/config";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { listDatabases } from "./mcpTools/listDatabases";
import { listContainers } from "./mcpTools/listContainers";
import { readDocument } from "./mcpTools/readDocument";
import { queryDocuments } from "./mcpTools/queryDocuments";

import {
  ListToolsRequestSchema,
  CallToolRequestSchema
} from "@modelcontextprotocol/sdk/types.js";

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"; // For local Cosmos DB with self-signed certs. Remove in production!
const server = new Server(
  {
    name: "cosmos-mcp",
    version: "1.0.0"
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

// 1. Declare tools (IMPORTANT for MCP Inspector)
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "list_databases",
        description: "List Cosmos DB databases",
        inputSchema: {
          type: "object",
          properties: {}
        }
      },
      {
        name: "list_containers",
        description: "List containers in a database",
        inputSchema: {
          type: "object",
          properties: {
            databaseId: { type: "string" }
          },
          required: ["databaseId"]
        }
      },
      {
        name: "read_document",
        description: "Read a document from Cosmos DB",
        inputSchema: {
          type: "object",
          properties: {
            databaseId: { type: "string" },
            containerId: { type: "string" },
            options: { type: "object" }
          },
          required: ["databaseId", "containerId"]
        }
      }
      ,
      {
        name: "query_documents",
        description: "Run a parameterized SELECT query against a container (read-only)",
        inputSchema: {
          type: "object",
          properties: {
            databaseId: { type: "string" },
            containerId: { type: "string" },
            query: { type: "string" },
            parameters: { type: ["object", "array"] , description: "Named parameter object or array of {name,value}" },
            options: { type: "object" }
          },
          required: ["databaseId", "containerId", "query"]
        }
      }
    ]
  };
});

// 2. Execute tools
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "list_databases":
      return {
        content: [{ type: "text", text: JSON.stringify(await listDatabases()) }]
      };

    case "list_containers":
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(await listContainers((args as any).databaseId))
          }
        ]
      };

    case "read_document":
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              await readDocument(
                (args as any).databaseId,
                (args as any).containerId,
                (args as any).options || {}
              )
            )
          }
        ]
      };

    case "query_documents":
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              await queryDocuments(
                (args as any).databaseId,
                (args as any).containerId,
                {
                  query: (args as any).query,
                  parameters: (args as any).parameters,
                  pageSize: (args as any).options?.pageSize,
                  continuationToken: (args as any).options?.continuationToken,
                  partitionKey: (args as any).options?.partitionKey
                }
              )
            )
          }
        ]
      };

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

// 3. Start server (MCP Inspector uses stdio)
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.log("Cosmos MCP Server running...");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});