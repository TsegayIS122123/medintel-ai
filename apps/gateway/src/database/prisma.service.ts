import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';

/**
 * PrismaService manages the Prisma database connection lifecycle.
 *
 * It uses a lazy-initialization pattern: the actual PrismaClient is imported
 * and instantiated at runtime after `prisma generate` has been executed.
 * This keeps the TypeScript compilation clean before the client is generated.
 *
 * After prisma generate, you can add:
 *   implements PrismaClient
 * and replace the dynamic import with a static one.
 */
@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private client: any;

  constructor() {
    // Dynamic require avoids TS errors before `prisma generate` is run.
    // The generated client lives at the default output path node_modules/.prisma/client
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { PrismaClient } = require('@prisma/client');
    this.client = new PrismaClient({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'event', level: 'error' },
        { emit: 'event', level: 'warn' },
      ],
    });
  }

  async onModuleInit(): Promise<void> {
    await this.client.$connect();
    this.logger.log('Prisma connected to PostgreSQL');

    this.client.$on('query', (e: { duration: number; query: string }) => {
      if (e.duration > 200) {
        this.logger.warn(`Slow query (${e.duration}ms): ${e.query}`);
      }
    });

    this.client.$on('error', (e: { message: string }) => {
      this.logger.error(`Prisma error: ${e.message}`);
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.$disconnect();
    this.logger.log('Prisma disconnected from PostgreSQL');
  }

  /**
   * Sets the PostgreSQL session variable `app.current_clinic_id`
   * used by Row-Level Security (RLS) policies.
   */
  async withClinicContext<T>(clinicId: string, fn: () => Promise<T>): Promise<T> {
    return this.client.$transaction(async (tx: any) => {
      await tx.$executeRawUnsafe(
        `SET LOCAL app.current_clinic_id = '${clinicId}'`,
      );
      return fn();
    });
  }

  /**
   * Expose the Prisma client as a proxy so callers can do:
   *   this.prisma.user.findUnique(...)
   * without needing to reference this.prisma.client.user directly.
   */
  get user() { return this.client.user; }
  get organization() { return this.client.organization; }
  get clinic() { return this.client.clinic; }
  get department() { return this.client.department; }
  get medicalDocument() { return this.client.medicalDocument; }
  get documentChunk() { return this.client.documentChunk; }
  get chatHistory() { return this.client.chatHistory; }
  get feedback() { return this.client.feedback; }
  get auditLog() { return this.client.auditLog; }
  get guardrailsLog() { return this.client.guardrailsLog; }

  /** Expose raw query helpers */
  $queryRaw(...args: any[]) { return this.client.$queryRaw(...args); }
  $executeRawUnsafe(...args: any[]) { return this.client.$executeRawUnsafe(...args); }
  $transaction(...args: any[]) { return this.client.$transaction(...args); }
}
