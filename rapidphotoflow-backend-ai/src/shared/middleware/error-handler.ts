// Custom error class for Fastify
export class AppError extends Error {
  statusCode: number;
  errors?: any[];

  constructor(message: string, statusCode: number = 500, errors?: any[]) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Error factories
export const BadRequestError = (message: string, errors?: any[]) => new AppError(message, 400, errors);
export const UnauthorizedError = (message: string = 'Unauthorized') => new AppError(message, 401);
export const ForbiddenError = (message: string = 'Forbidden') => new AppError(message, 403);
export const NotFoundError = (message: string = 'Not found') => new AppError(message, 404);
export const ConflictError = (message: string) => new AppError(message, 409);
