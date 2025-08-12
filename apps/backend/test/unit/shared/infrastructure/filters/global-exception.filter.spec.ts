import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { DomainException } from '../../../../../src/shared/domain/exceptions/domain.exception';
import { Response } from 'express';
import { GlobalExceptionFilter } from '../../../../../src/shared/infrastructure/fillers/global-exception.filter';

export class FakeDomainException extends DomainException {
  readonly code: string;

  constructor(message: string, code: string, details?: unknown) {
    super(message, details);
    this.code = code;
  }

  static withCode(code: string, details?: unknown): FakeDomainException {
    return new FakeDomainException(`Fake message for ${code}`, code, details);
  }
}

describe('GlobalExceptionFilter', () => {
  let filter: GlobalExceptionFilter;
  let mockResponse: Partial<Response>;
  let mockHost: Partial<ArgumentsHost>;

  beforeEach(() => {
    filter = new GlobalExceptionFilter();

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    const mockRequest = {};
    const mockNext = jest.fn();

    mockHost = {
      switchToHttp: () => ({
        getRequest: () => mockRequest,
        getResponse: () => mockResponse as Response,
        getNext: () => mockNext,
      }),
    } as ArgumentsHost;
  });

  it('should map known domain code to 404 (USER_NOT_FOUND)', () => {
    const ex = FakeDomainException.withCode('USER_NOT_FOUND', { userId: 'abc123' });

    filter.catch(ex, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(404);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: 404,
      message: 'Fake message for USER_NOT_FOUND',
      code: 'USER_NOT_FOUND',
      details: { userId: 'abc123' },
    });
  });

  it('should handle HttpException with string response', () => {
    const httpEx = new HttpException('Bad request', HttpStatus.BAD_REQUEST);

    filter.catch(httpEx, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: 400,
      message: 'Bad request',
      code: 'BAD_REQUEST',
    });
  });

  it('should handle HttpException with object response (with custom code and details)', () => {
    const httpEx = new HttpException(
      {
        message: 'Something went wrong',
        code: 'CUSTOM_CODE',
        details: { reason: 'Invalid data' },
      },
      HttpStatus.BAD_REQUEST
    );

    filter.catch(httpEx, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: 400,
      message: 'Something went wrong',
      code: 'CUSTOM_CODE',
      details: { reason: 'Invalid data' },
    });
  });

  it('should handle generic Error', () => {
    const err = new Error('Unexpected failure');

    filter.catch(err, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: 500,
      message: 'Unexpected failure',
      code: 'INTERNAL_ERROR',
    });
  });

  it('should handle unknown errors', () => {
    filter.catch(12345 as any, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(500);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: 500,
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    });
  });

  it('should fallback to default code if no code provided in HttpException object', () => {
    const httpEx = new HttpException(
      {
        message: 'Missing code field',
        details: { debug: true },
      },
      HttpStatus.UNAUTHORIZED
    );

    filter.catch(httpEx, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: 401,
      message: 'Missing code field',
      code: 'UNAUTHORIZED',
      details: { debug: true },
    });
  });

  it('should default to 400 if domain code is unknown', () => {
    const ex = FakeDomainException.withCode('SOME_UNKNOWN_CODE');

    filter.catch(ex, mockHost as ArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(400);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: 400,
      message: 'Fake message for SOME_UNKNOWN_CODE',
      code: 'SOME_UNKNOWN_CODE',
      details: undefined,
    });
  });
  const domainCodeStatusMapping = [
    { code: 'GAME_NOT_FOUND', expected: 404 },
    { code: 'USER_ALREADY_EXISTS', expected: 400 },
    { code: 'INVALID_TOKEN', expected: 401 },
    { code: 'ACCOUNT_DISABLED', expected: 403 },
    { code: 'ANNOUNCEMENT_EXISTING_ACTIVE_ANNOUNCEMENT', expected: 409 },
    { code: 'IGDB_API_UNAVAILABLE', expected: 503 },
    { code: 'IGDB_RATE_LIMIT_EXCEEDED', expected: 429 },
    { code: 'OPERATION_FAILED', expected: 500 },
    { code: 'UNKNOWN_CODE', expected: 400 },
  ];

  domainCodeStatusMapping.forEach(({ code, expected }) => {
    it(`should map domain code ${code} to status ${expected}`, () => {
      const ex = FakeDomainException.withCode(code);
      filter.catch(ex, mockHost as ArgumentsHost);
      expect(mockResponse.status).toHaveBeenCalledWith(expected);
    });
  });
});
