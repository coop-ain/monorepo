import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { DomainException } from '../../domain/exceptions/domain.exception';

/**
 * Standard format for all error responses.
 */
interface ErrorResponse {
  statusCode: number;
  message: string;
  code: string;
  details?: Record<string, unknown>;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const errorResponse = this.buildErrorResponse(exception);
    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private buildErrorResponse(exception: unknown): ErrorResponse {
    if (exception instanceof DomainException) {
      return {
        statusCode: this.mapDomainCodeToStatus(exception.code),
        message: exception.message,
        code: exception.code,
        details: this.ensureRecord(exception.details),
      };
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        return {
          statusCode: status,
          message: res,
          code: this.defaultCodeForStatus(status),
        };
      }

      if (this.isHttpErrorObject(res)) {
        return {
          statusCode: status,
          message: res.message,
          code: res.code ?? this.defaultCodeForStatus(status),
          details: res.details,
        };
      }
    }

    if (exception instanceof Error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: exception.message,
        code: 'INTERNAL_ERROR',
      };
    }

    // Fallback
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    };
  }

  private isHttpErrorObject(
    obj: unknown
  ): obj is { message: string; code?: string; details?: Record<string, unknown> } {
    return typeof obj === 'object' && obj !== null && 'message' in obj;
  }

  private mapDomainCodeToStatus(code: string): HttpStatus {
    switch (code) {
      case 'GAME_NOT_FOUND':
      case 'USER_NOT_FOUND':
        return HttpStatus.NOT_FOUND;

      case 'USER_ALREADY_EXISTS':
      case 'INVALID_CREDENTIALS':
      case 'INVALID_DISCORD_ID':
      case 'GAME_SEARCH_FAILED':
        return HttpStatus.BAD_REQUEST;

      case 'INVALID_TOKEN':
      case 'EXPIRED_TOKEN':
      case 'MISSING_TOKEN':
      case 'REFRESH_TOKEN_NOT_FOUND':
      case 'DISCORD_AUTH_FAILED':
        return HttpStatus.UNAUTHORIZED;

      case 'ACCOUNT_DISABLED':
        return HttpStatus.FORBIDDEN;

      case 'IGDB_API_UNAVAILABLE':
        return HttpStatus.SERVICE_UNAVAILABLE;

      case 'IGDB_RATE_LIMIT_EXCEEDED':
        return HttpStatus.TOO_MANY_REQUESTS;

      default:
        return HttpStatus.BAD_REQUEST;
    }
  }

  private defaultCodeForStatus(status: HttpStatus): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.INTERNAL_SERVER_ERROR:
        return 'INTERNAL_ERROR';
      default:
        return 'UNHANDLED_ERROR';
    }
  }
  private ensureRecord(value: unknown): Record<string, unknown> | undefined {
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      return value as Record<string, unknown>;
    }
    return undefined;
  }
}
