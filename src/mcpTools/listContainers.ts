import { getCosmosClient } from '../cosmos/client';
import { ContainerInfo } from '../cosmos/types';
import { mapCosmosError } from '../utils/errors';

export async function listContainers(databaseId: string): Promise<ContainerInfo[]> {
  if (!databaseId) throw { status: 400, code: 'BadRequest', message: 'databaseId is required' };
  try {
    const client = getCosmosClient();
    const database = client.database(databaseId);
    const iterator = database.containers.readAll();
    const { resources } = await iterator.fetchAll();
    return resources.map((c: any) => ({ id: c.id, partitionKey: c.partitionKey?.paths?.[0] || c.partitionKey, _rid: c._rid, ...c }));
  } catch (err: any) {
    throw mapCosmosError(err);
  }
}
