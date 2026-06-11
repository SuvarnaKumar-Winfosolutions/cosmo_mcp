export interface DatabaseInfo {
  id: string;
  _rid?: string;
  [key: string]: any;
}

export interface ContainerInfo {
  id: string;
  partitionKey?: string;
  _rid?: string;
  [key: string]: any;
}

export interface ReadOptions {
  pageSize?: number;
  continuationToken?: string | null;
  query?: string;
}

export interface ReadResult {
  documents: any[];
  continuationToken?: string | null;
  count: number;
}

export interface QueryOptions {
  query: string;
  parameters?: { [name: string]: any } | Array<{ name: string; value: any }>;
  pageSize?: number;
  continuationToken?: string | null;
  partitionKey?: any;
}

export interface QueryResult {
  documents: any[];
  continuationToken?: string | null;
  count: number;
}
