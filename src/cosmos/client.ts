import { CosmosClient } from "@azure/cosmos";
import { getConfig } from "../config";

// Fix TypeScript namespace issue using InstanceType
type Client = InstanceType<typeof CosmosClient>;

let cachedClient: Client | undefined;

export function getCosmosClient(): Client {
  if (cachedClient) return cachedClient;

  const cfg = getConfig();

  if (!cfg.cosmosEndpoint) {
    throw new Error("COSMOS_ENDPOINT is not set");
  }

  if (!cfg.cosmosKey) {
    throw new Error("COSMOS_KEY is not set");
  }

  cachedClient = new CosmosClient({
    endpoint: cfg.cosmosEndpoint,
    key: cfg.cosmosKey
  });

  return cachedClient;
}