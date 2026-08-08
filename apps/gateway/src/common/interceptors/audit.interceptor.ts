import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request } from 'express';
import { PrismaService } from '../../database/prisma.service';

/**
 * AuditInterceptor records every successful write operation (POST, PUT, PATCH, DELETE)
 * to the immutable audit_logs table.
 *
 * This satisfies the healthcare compliance requirement that all mutations
 * to clinical data are traceable by user, action, IP, and timestamp.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);
  private readonly WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();

    // Only audit mutating HTTP methods
    if (!this.WRITE_METHODS.has(request.method)) {
      return next.handle();
    }

    return next.handle().pipe(
      tap(async () => {
        try {
          const user = request.user as { id?: string } | undefined;
          await this.prisma.auditLog.create({
            data: {
              userId: user?.id ?? null,
              logType: 'AUDIT',
              action: `${request.method} ${request.url}`,
              details: {
                body: this.sanitizeBody(request.body),
                params: request.params,
                query: request.query,
              },
              ipAddress:
                (request.headers['x-forwarded-for'] as string) ??
                request.socket?.remoteAddress ??
                null,
            },
          });
        } catch (error) {
          // Audit failures must never break the main request
          this.logger.error('Failed to write audit log', error);
        }
      }),
    );
  }

  /** Strip sensitive fields from request body before persisting in audit logs */
  private sanitizeBody(body: Record<string, unknown>): Record<string, unknown> {
    const SENSITIVE_FIELDS = new Set(['password', 'passwordHash', 'token', 'refreshToken', 'secret']);
    return Object.fromEntries(
      Object.entries(body ?? {}).filter(([key]) => !SENSITIVE_FIELDS.has(key)),
    );
  }
}
