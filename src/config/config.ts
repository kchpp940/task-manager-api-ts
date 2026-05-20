import 'dotenv/config';
import { envSchema } from './env.schema.js';

export interface DatabaseConfig {
  url: string;
}

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  ttl: number;
}

export interface JWTConfig {
  secret: string;
  expire: string;
}

export interface CloudinaryConfig {
  enabled: boolean;
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  authMaxRequests: number;
}

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  isProduction: boolean;
  isDevelopment: boolean;
  isTest: boolean;
}

export interface AppConfig {
  database: DatabaseConfig;
  redis: RedisConfig;
  jwt: JWTConfig;
  cloudinary: CloudinaryConfig;
  rateLimit: RateLimitConfig;
  server: ServerConfig;
}

export class ConfigValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigValidationError';
  }
}

let config: AppConfig | null = null;

export function loadConfig(): AppConfig {
  const { value: envVars, error } = envSchema.validate(process.env, {
    abortEarly: false,
  });

  if (error) {
    const errorMessages = error.details.map((detail) => detail.message).join('\n');
    throw new ConfigValidationError(
      'Environment configuration validation failed:\n' + errorMessages,
    );
  }

  const isCloudinaryEnabled = Boolean(
    envVars.CLOUDINARY_CLOUD_NAME && envVars.CLOUDINARY_API_KEY && envVars.CLOUDINARY_API_SECRET,
  );

  config = {
    database: {
      url: envVars.DATABASE_URL,
    },
    redis: {
      host: envVars.REDIS_HOST,
      port: envVars.REDIS_PORT,
      password: envVars.REDIS_PASSWORD || undefined,
      ttl: envVars.REDIS_TTL,
    },
    jwt: {
      secret: envVars.JWT_SECRET,
      expire: envVars.JWT_EXPIRE,
    },
    cloudinary: {
      enabled: isCloudinaryEnabled,
      cloudName: envVars.CLOUDINARY_CLOUD_NAME || '',
      apiKey: envVars.CLOUDINARY_API_KEY || '',
      apiSecret: envVars.CLOUDINARY_API_SECRET || '',
    },
    rateLimit: {
      windowMs: envVars.RATE_LIMIT_WINDOW_MS,
      maxRequests: envVars.RATE_LIMIT_MAX_REQUESTS,
      authMaxRequests: envVars.AUTH_RATE_LIMIT_MAX,
    },
    server: {
      port: envVars.PORT,
      nodeEnv: envVars.NODE_ENV,
      isProduction: envVars.NODE_ENV === 'production',
      isDevelopment: envVars.NODE_ENV === 'development',
      isTest: envVars.NODE_ENV === 'test',
    },
  };

  return config;
}

export function getConfig(): AppConfig {
  if (!config) {
    throw new Error(
      'Config has not been initialized. Call loadConfig() before accessing getConfig().',
    );
  }
  return config;
}
