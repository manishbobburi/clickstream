import { StatusCodes } from 'http-status-codes';
import { AppError } from './appError.js';
import { RepositoryError } from '@click-stream/db';

export function mapRepositoryError(error: unknown): never {
  if (error instanceof RepositoryError) {
    switch (error.errorCode) {
      case 'PROJECT_NOT_FOUND':
        throw new AppError(error.message, StatusCodes.NOT_FOUND, error.errorCode);

      case 'USER_NOT_FOUND':
        throw new AppError(error.message, StatusCodes.NOT_FOUND, error.errorCode);

      case 'INVALID_PROJECT_LOGO_ASSET':
      case 'INVALID_AVATAR_ASSET':
        throw new AppError(error.message, StatusCodes.CONFLICT, error.errorCode);

      default:
        throw error;
    }
  }

  throw error;
}
