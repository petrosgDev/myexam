export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const BadRequest = (message: string, details?: unknown) =>
  new AppError(message, 400, 'BAD_REQUEST', details);
export const Unauthorized = (message = 'Authentication required') =>
  new AppError(message, 401, 'UNAUTHORIZED');
export const Forbidden = (message = 'Access denied') => new AppError(message, 403, 'FORBIDDEN');
export const NotFound = (message = 'Resource not found') => new AppError(message, 404, 'NOT_FOUND');
export const Conflict = (message: string) => new AppError(message, 409, 'CONFLICT');
