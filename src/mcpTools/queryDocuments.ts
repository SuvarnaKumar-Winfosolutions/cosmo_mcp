import { getCosmosClient } from "../cosmos/client";
import { QueryOptions, QueryResult } from "../cosmos/types";
import { mapCosmosError } from "../utils/errors";
import { getConfig } from "../config";

function isSelectOnly(sql: string) {
  if (!sql) return false;
  const trimmed = sql.trim().toLowerCase();
  if (!trimmed.startsWith("select")) return false;

  // Reject obvious non-read tokens
  const forbidden = [
    "insert",
    "update",
    "delete",
    "create",
    "drop",
    "merge",
    "replace",
    "truncate",
    "exec",
    "execute",
    "alter"
  ];

  for (const f of forbidden) {
    if (trimmed.includes(" " + f + " ") || trimmed.includes("\n" + f + " ")) {
      return false;
    }
  }

  // Disallow multiple statements separated by semicolon
  if (trimmed.includes(";")) return false;

  return true;
}

function normalizeParameters(
  params?: { [name: string]: any } | Array<{ name: string; value: any }>
) {
  if (!params) return [] as Array<{ name: string; value: any }>;
  if (Array.isArray(params)) return params;
  return Object.keys(params).map((k) => {
    const name = k.startsWith("@") ? k : "@" + k;
    return { name, value: (params as any)[k] };
  });
}

export async function queryDocuments(
  databaseId: string,
  containerId: string,
  options: QueryOptions
): Promise<QueryResult> {
  if (!databaseId || !containerId) {
    throw {
      status: 400,
      code: "BadRequest",
      message: "databaseId and containerId are required"
    };
  }

  if (!options || !options.query) {
    throw { status: 400, code: "BadRequest", message: "query is required" };
  }

  if (!isSelectOnly(options.query)) {
    throw { status: 400, code: "ERR_QUERY_NOT_READ_ONLY", message: "Only SELECT queries are allowed" };
  }

  const cfg = getConfig();
  const pageSize = Math.min(options.pageSize || cfg.defaultPageSize, cfg.maxPageSize);
  const continuationToken = options.continuationToken ?? undefined;

  try {
    const client = getCosmosClient();
    const container = client.database(databaseId).container(containerId);

    const parameters = normalizeParameters(options.parameters);

    const querySpec: any = { query: options.query };
    if (parameters.length) querySpec.parameters = parameters;

    const iterator = container.items.query(querySpec, {
      maxItemCount: pageSize,
      continuationToken,
      partitionKey: (options as any).partitionKey
    } as any);

    const { resources, continuationToken: token } = await iterator.fetchNext();

    return {
      documents: resources || [],
      continuationToken: token || undefined,
      count: (resources || []).length
    };
  } catch (err: any) {
    throw mapCosmosError(err);
  }
}
