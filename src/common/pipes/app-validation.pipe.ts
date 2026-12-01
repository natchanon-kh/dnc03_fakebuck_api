import {
  BadRequestException,
  Injectable,
  StandardSchemaValidationPipe,
} from '@nestjs/common';

function formatIssuePath(
  path: readonly (PropertyKey | { key: PropertyKey })[] | undefined,
): string {
  if (!path || path.length === 0) return 'body';
  return path
    .map((segment) =>
      typeof segment === 'object' && segment !== null && 'key' in segment
        ? String(segment.key)
        : String(segment),
    )
    .join('.');
}

@Injectable()
export class AppValidationPipe extends StandardSchemaValidationPipe {
  constructor() {
    super({
      exceptionFactory: (issues) =>
        new BadRequestException({
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          detail: issues.map((issue) => ({
            field: formatIssuePath(issue.path),
            message: issue.message,
          })),
        }),
    });
  }
}
