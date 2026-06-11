import { getCosmosClient } from '../cosmos/client';
import { DatabaseInfo } from '../cosmos/types';
import { mapCosmosError } from '../utils/errors';

export async function listDatabases(): Promise<DatabaseInfo[]> {
  try {
    const client = getCosmosClient();
    const iterator = client.databases.readAll();
    const { resources } = await iterator.fetchAll();
    return resources.map((r: any) => ({ id: r.id, _rid: r._rid, ...r }));
  } catch (err: any) {
    throw mapCosmosError(err);
  }
}
