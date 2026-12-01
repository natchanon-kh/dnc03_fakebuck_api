import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { DomainError } from '../errors/domain.error.js';

export interface ErrorBody {
  code: string;
  message: string;
  detail?: unknown;
}

export interface ErrorResponse {
  error: ErrorBody;
}

const STATUS_CODE_MAP: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.CONFLICT]: 'CONFLICT',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'UNPROCESSABLE_ENTITY',
  [HttpStatus.TOO_MANY_REQUESTS]: 'TOO_MANY_REQUESTS',
};

const DOMAIN_ERROR_STATUS_MAP: Record<string, HttpStatus> = {
  EMAIL_ALREADY_EXISTS: HttpStatus.CONFLICT,
  INVALID_CREDENTIALS: HttpStatus.UNAUTHORIZED,
};

function isInvalidJsonError(exception: unknown): boolean {
  if (!(exception instanceof SyntaxError)) return false;
  const record = exception as SyntaxError & { status?: number; type?: string };
  return record.status === 400 || record.type === 'entity.parse.failed';
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof DomainError) {
      const status =
        DOMAIN_ERROR_STATUS_MAP[exception.code] ?? HttpStatus.BAD_REQUEST;
      response.status(status).json({
        error: {
          code: exception.code,
          message: exception.message,
        },
      } satisfies ErrorResponse);
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = this.formatHttpException(exception, status);
      response.status(status).json({ error: body } satisfies ErrorResponse);
      return;
    }

    if (isInvalidJsonError(exception)) {
      response.status(HttpStatus.BAD_REQUEST).json({
        error: {
          code: 'INVALID_JSON',
          message: 'Invalid JSON payload',
        },
      } satisfies ErrorResponse);
      return;
    }

    this.logger.error(
      'Unhandled exception',
      exception instanceof Error ? exception.stack : String(exception),
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
    } satisfies ErrorResponse);
  }

  private formatHttpException(
    exception: HttpException,
    status: number,
  ): ErrorBody {
    const raw = exception.getResponse();
    const defaultCode = STATUS_CODE_MAP[status] ?? 'HTTP_ERROR';

    if (typeof raw === 'string') {
      return { code: defaultCode, message: raw };
    }

    if (typeof raw === 'object' && raw !== null) {
      const record = raw as Record<string, unknown>;
      const code =
        typeof record['code'] === 'string' ? record['code'] : defaultCode;
      const rawMessage = record['message'];
      const message =
        typeof rawMessage === 'string'
          ? rawMessage
          : Array.isArray(rawMessage)
            ? rawMessage.join(', ')
            : exception.message;

      const body: ErrorBody = { code, message };
      if (record['detail'] !== undefined) {
        body.detail = record['detail'];
      }
      return body;
    }

    return { code: defaultCode, message: exception.message };
  }
}
