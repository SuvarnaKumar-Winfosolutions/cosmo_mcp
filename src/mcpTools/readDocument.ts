import { getCosmosClient } from "../cosmos/client";
import { ReadOptions, ReadResult } from "../cosmos/types";
import { mapCosmosError } from "../utils/errors";
import { getConfig } from "../config";

export async function readDocument(
  databaseId: string,
  containerId: string,
  options: ReadOptions = {}
): Promise<ReadResult> {
  if (!databaseId || !containerId) {
    throw {
      status: 400,
      code: "BadRequest",
      message: "databaseId and containerId are required"
    };
  }

  const cfg = getConfig();
  const pageSize = Math.min(
    options.pageSize || cfg.defaultPageSize,
    cfg.maxPageSize
  );

  // 🔥 FIX: normalize null → undefined
  const query = options.query ?? undefined;
  const continuationToken = options.continuationToken ?? undefined;

  try {
    const client = getCosmosClient();
    const container = client.database(databaseId).container(containerId);

    // =========================
    // QUERY MODE
    // =========================
    if (query) {
      const iterator = container.items.query(query, {
        maxItemCount: pageSize,
        continuationToken
      });

      const { resources, continuationToken: token } =
        await iterator.fetchNext();

      return {
        documents: resources || [],
        continuationToken: token || undefined,
        count: (resources || []).length
      };
    }

    // =========================
    // READ ALL MODE
    // =========================
    const iterator = container.items.readAll({
      maxItemCount: pageSize,
      continuationToken
    });

    const { resources, continuationToken: token } =
      await iterator.fetchNext();

    return {
      documents: resources || [],
      continuationToken: token || undefined,
      count: (resources || []).length
    };
  } catch (err: any) {
    throw mapCosmosError(err);
  }
}