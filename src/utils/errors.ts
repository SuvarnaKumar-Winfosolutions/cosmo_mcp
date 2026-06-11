export class ServiceError extends Error {
  status: number;
  code: string;
  retryAfterMs?: number | undefined;

  constructor(status: number, code: string, message: string, retryAfterMs?: number) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryAfterMs = retryAfterMs;
    Object.setPrototypeOf(this, ServiceError.prototype);
  }

  toJSON() {
    return { status: this.status, code: this.code, message: this.message, retryAfterMs: this.retryAfterMs };
  }
}

export function mapCosmosError(err: any): ServiceError {
  const status = err?.code || err?.statusCode || err?.status || (err?.statusCode === 0 ? 500 : 500);
  const message = err?.message || String(err || 'Unknown error');

  if (status === 404) {
    return new ServiceError(404, 'NotFound', message);
  }
  if (status === 403) {
    return new ServiceError(403, 'Forbidden', message);
  }
  if (status === 429) {
    const retryAfter = err?.retryAfterInMs || err?.retryAfterMs;
    return new ServiceError(429, 'Throttled', message, retryAfter);
  }
  if (status >= 400 && status < 500) {
    return new ServiceError(400, 'BadRequest', message);
  }
  return new ServiceError(500, 'InternalError', message);
}
