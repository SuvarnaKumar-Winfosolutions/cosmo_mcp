export const DEFAULT_PAGE_SIZE = 100;
export const MAX_PAGE_SIZE = 1000;

export function getConfig() {
  return {
    cosmosEndpoint: process.env.COSMOS_ENDPOINT || '',
    cosmosKey: process.env.COSMOS_KEY || '',
    useAad: (process.env.USE_AAD || 'false').toLowerCase() === 'true',
    defaultPageSize: Number(process.env.DEFAULT_PAGE_SIZE) || DEFAULT_PAGE_SIZE,
    maxPageSize: Number(process.env.MAX_PAGE_SIZE) || MAX_PAGE_SIZE
  };
}
