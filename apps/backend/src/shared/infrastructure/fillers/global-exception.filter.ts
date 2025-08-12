import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { DomainException } from '../../domain/exceptions/domain.exception';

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
      case 'RESOURCE_NOT_FOUND':
        return HttpStatus.NOT_FOUND;

      case 'USER_ALREADY_EXISTS':
      case 'INVALID_CREDENTIALS':
      case 'INVALID_DISCORD_ID':
      case 'GAME_SEARCH_FAILED':
      case 'INVALID_SEARCH_REQUEST':
      case 'INVALID_USER_ID':
      case 'ANNOUNCEMENT_TITLE_TOO_LONG':
      case 'ANNOUNCEMENT_TITLE_TOO_SHORT':
      case 'ANNOUNCEMENT_TITLE_EMPTY':
      case 'ANNOUNCEMENT_DESCRIPTION_TOO_LONG':
      case 'ANNOUNCEMENT_DESCRIPTION_TOO_SHORT':
      case 'ANNOUNCEMENT_DESCRIPTION_EMPTY':
      case 'ANNOUNCEMENT_TAGS_EMPTY':
      case 'ANNOUNCEMENT_INVALID_PLAYER_COUNT':
      case 'ANNOUNCEMENT_TOO_MANY_PLAYERS':
      case 'ANNOUNCEMENT_PAST_DATE':
      case 'ANNOUNCEMENT_INVALID_STATUS_TRANSITION':
      case 'ANNOUNCEMENT_INVALID_STATUS':
      case 'ANNOUNCEMENT_INVALID_SESSION_DATE_FORMAT':
      case 'ANNOUNCEMENT_SESSION_DATE_TOO_FAR':
      case 'ANNOUNCEMENT_NOT_MANUAL_STATUS':
      case 'ANNOUNCEMENT_CANNOT_REDUCE_PLAYER_COUNT':
      case 'ANNOUNCEMENT_INVALID_ID':
        return HttpStatus.BAD_REQUEST;

      case 'INVALID_TOKEN':
      case 'EXPIRED_TOKEN':
      case 'MISSING_TOKEN':
      case 'REFRESH_TOKEN_NOT_FOUND':
      case 'DISCORD_AUTH_FAILED':
      case 'UNAUTHORIZED_ACTION':
        return HttpStatus.UNAUTHORIZED;

      case 'ACCOUNT_DISABLED':
      case 'FORBIDDEN_ACTION':
      case 'ANNOUNCEMENT_NOT_OWNER':
      case 'ANNOUNCEMENT_CANNOT_LEAVE_SELF':
      case 'ANNOUNCEMENT_NOT_PARTICIPANT':
      case 'ANNOUNCEMENT_CANNOT_LEAVE_CLOSED':
      case 'ANNOUNCEMENT_CANNOT_LEAVE_CANCELLED':
      case 'ANNOUNCEMENT_CANNOT_EDIT_CLOSED':
      case 'ANNOUNCEMENT_CANNOT_EDIT_CANCELLED':
        return HttpStatus.FORBIDDEN;

      case 'ANNOUNCEMENT_EXISTING_ACTIVE_ANNOUNCEMENT':
      case 'ANNOUNCEMENT_DUPLICATE_PARTICIPANT':
      case 'ANNOUNCEMENT_SELF_JOIN':
      case 'ANNOUNCEMENT_FULL':
        return HttpStatus.CONFLICT;

      case 'IGDB_API_UNAVAILABLE':
        return HttpStatus.SERVICE_UNAVAILABLE;

      case 'IGDB_RATE_LIMIT_EXCEEDED':
        return HttpStatus.TOO_MANY_REQUESTS;

      case 'OPERATION_FAILED':
        return HttpStatus.INTERNAL_SERVER_ERROR;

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
