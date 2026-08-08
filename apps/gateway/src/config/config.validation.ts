import {
  IsString,
  IsInt,
  IsBoolean,
  IsEnum,
  IsOptional,
  validateSync,
  Min,
  Max,
} from 'class-validator';
import { plainToInstance } from 'class-transformer';

enum NodeEnv {
  Development = 'development',
  Staging = 'staging',
  Production = 'production',
  Test = 'test',
}

enum VectorStoreProvider {
  PgVector = 'pgvector',
  Qdrant = 'qdrant',
  Weaviate = 'weaviate',
}

enum LLMProvider {
  Ollama = 'ollama',
  OpenAI = 'openai',
  Gemini = 'gemini',
  Anthropic = 'anthropic',
}

/**
 * Strongly-typed environment configuration class.
 * Every variable is validated at application startup.
 * The application will refuse to start if required variables
 * are missing or contain invalid values.
 */
class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsInt()
  @Min(1024)
  @Max(65535)
  PORT: number = 4000;

  @IsString()
  DATABASE_URL: string;

  @IsString()
  JWT_SECRET: string;

  @IsString()
  JWT_REFRESH_SECRET: string;

  @IsString()
  JWT_EXPIRES_IN: string = '15m';

  @IsString()
  JWT_REFRESH_EXPIRES_IN: string = '7d';

  @IsString()
  REDIS_HOST: string = 'localhost';

  @IsInt()
  REDIS_PORT: number = 6379;

  @IsString()
  @IsOptional()
  REDIS_PASSWORD?: string;

  @IsString()
  RABBITMQ_URL: string;

  @IsString()
  MINIO_ENDPOINT: string = 'localhost';

  @IsInt()
  MINIO_PORT: number = 9000;

  @IsString()
  MINIO_ACCESS_KEY: string;

  @IsString()
  MINIO_SECRET_KEY: string;

  @IsString()
  MINIO_BUCKET_NAME: string = 'medical-guidelines';

  @IsBoolean()
  MINIO_USE_SSL: boolean = false;

  @IsString()
  OLLAMA_BASE_URL: string = 'http://localhost:11434';

  @IsEnum(LLMProvider)
  LLM_PROVIDER: LLMProvider = LLMProvider.Ollama;

  @IsString()
  LLM_MODEL: string = 'llama3';

  @IsBoolean()
  ENABLE_OFFLINE_MODE: boolean = true;

  @IsBoolean()
  ENABLE_CLOUD_FALLBACK: boolean = false;

  @IsEnum(VectorStoreProvider)
  VECTOR_STORE_PROVIDER: VectorStoreProvider = VectorStoreProvider.PgVector;

  @IsBoolean()
  CLINICAL_SAFETY_AUDIT: boolean = true;

  @IsString()
  @IsOptional()
  OTEL_EXPORTER_OTLP_ENDPOINT?: string;

  @IsString()
  @IsOptional()
  OTEL_SERVICE_NAME?: string;
}

/**
 * Validates the environment variable configuration against the
 * EnvironmentVariables schema at application startup.
 * Throws a descriptive error listing all invalid/missing variables
 * if validation fails — this is a "fail fast" strategy.
 */
export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const messages = errors
      .map((e) => Object.values(e.constraints ?? {}).join(', '))
      .join('\n');
    throw new Error(
      `[Config] Invalid environment configuration:\n${messages}`,
    );
  }

  return validatedConfig;
}
