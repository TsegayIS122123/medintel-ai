import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, VersioningType, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug'],
    bufferLogs: true,
  });

  const config = app.get(ConfigService);
  const port = config.get<number>('PORT', 4000);
  const isProduction = config.get<string>('NODE_ENV') === 'production';

  // ── Security Middleware ────────────────────────────────────────────────────
  app.use(helmet());
  app.use(cookieParser());

  app.enableCors({
    origin: isProduction
      ? ['https://medintel.ai', 'https://app.medintel.ai']
      : ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-clinic-id'],
  });

  // ── API Versioning ─────────────────────────────────────────────────────────
  app.enableVersioning({ type: VersioningType.URI });
  app.setGlobalPrefix('api');

  // ── Validation Pipeline ────────────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // Strip unknown properties
      forbidNonWhitelisted: true, // Reject unknown properties
      transform: true,            // Auto-transform types (string "5" → number 5)
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // ── Swagger Documentation ──────────────────────────────────────────────────
  if (!isProduction) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('MedIntel AI — API Gateway')
      .setDescription(
        'Clinical intelligence API gateway for the MedIntel AI healthcare platform. ' +
        'Provides multi-tenant authentication, document management, and clinical query routing.',
      )
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('Authentication', 'User registration and JWT token management')
      .addTag('Health', 'Service liveness and readiness probes')
      .addServer(`http://localhost:${port}`, 'Local Development')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: { persistAuthorization: true },
    });

    logger.log(`Swagger docs available at http://localhost:${port}/docs`);
  }

  await app.listen(port);
  logger.log(`MedIntel AI Gateway running on http://localhost:${port}/api/v1`);
  logger.log(`Environment: ${config.get<string>('NODE_ENV', 'development')}`);
}

bootstrap();
