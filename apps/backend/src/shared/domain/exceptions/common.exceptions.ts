import { DomainException } from './domain.exception';

export class CommonException extends DomainException {
  readonly code: string;

  private constructor(message: string, code: string, details?: unknown) {
    super(message, details);
    this.code = code;
  }

  static invalidUserId(): CommonException {
    return new CommonException('User ID is required and cannot be empty', 'INVALID_USER_ID');
  }

  static resourceNotFound(resource: string, id?: string): CommonException {
    const message = id ? `${resource} with ID ${id} not found` : `${resource} not found`;
    return new CommonException(message, 'RESOURCE_NOT_FOUND', { resource, id });
  }

  static operationFailed(operation: string, reason?: string): CommonException {
    const message = reason ? `${operation} failed: ${reason}` : `${operation} failed`;
    return new CommonException(message, 'OPERATION_FAILED', { operation, reason });
  }

  static unauthorized(action: string): CommonException {
    return new CommonException(`You are not authorized to ${action}`, 'UNAUTHORIZED_ACTION', {
      action,
    });
  }

  static forbidden(action: string, reason?: string): CommonException {
    const message = reason ? `Cannot ${action}: ${reason}` : `Cannot ${action}`;
    return new CommonException(message, 'FORBIDDEN_ACTION', { action, reason });
  }
}
