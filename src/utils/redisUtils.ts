import { redisClient } from '../config/redis.js';
import { RedisOperationMode, getKeyMode } from '../config/redisKeys.js';

const FALLBACK_LOG_THROTTLE = 60000;
let lastFallbackLog = 0;

function logFallback(operation: string, key?: string): void {
  const now = Date.now();
  if (now - lastFallbackLog > FALLBACK_LOG_THROTTLE) {
    console.warn(`⚠️ Redis fallback: ${operation}${key ? ` for key "${key}"` : ''}`);
    lastFallbackLog = now;
  }
}

export class RedisUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RedisUnavailableError';
  }
}

function resolveMode(key: string, explicitMode?: RedisOperationMode): RedisOperationMode {
  return explicitMode || getKeyMode(key);
}

function shouldFailOpen(key: string, explicitMode?: RedisOperationMode): boolean {
  const mode = resolveMode(key, explicitMode);
  if (mode === RedisOperationMode.FAIL_CLOSED) return false;
  if (mode === RedisOperationMode.FAIL_OPEN) return redisClient.isFallbackEnabled();
  return redisClient.isFallbackEnabled();
}

function handleFallback<T>(
  operation: string,
  key: string,
  fallbackValue: T,
  explicitMode?: RedisOperationMode,
): T {
  const mode = resolveMode(key, explicitMode);
  if (mode === RedisOperationMode.FAIL_CLOSED) {
    throw new RedisUnavailableError(`Redis unavailable for ${operation} on key "${key}"`);
  }
  logFallback(operation, key);
  return fallbackValue;
}

function handleError<T>(
  error: unknown,
  operation: string,
  key: string,
  fallbackValue: T,
  explicitMode?: RedisOperationMode,
): T {
  console.error(`Redis ${operation} error for key "${key}":`, error);
  const mode = resolveMode(key, explicitMode);
  if (mode === RedisOperationMode.FAIL_CLOSED) {
    throw error instanceof Error ? error : new RedisUnavailableError(String(error));
  }
  logFallback(`${operation} (error)`, key);
  return fallbackValue;
}

export const redisUtils = {
  async setEx(key: string, value: string, ttl: number, mode?: RedisOperationMode): Promise<void> {
    if (!redisClient.isAvailable()) {
      handleFallback<void>('setEx', key, undefined, mode);
      return;
    }
    try {
      const client = redisClient.getClient();
      await client.setEx(key, ttl, value);
    } catch (error) {
      handleError<void>(error, 'setEx', key, undefined, mode);
    }
  },

  async get(key: string, mode?: RedisOperationMode): Promise<string | null> {
    if (!redisClient.isAvailable()) {
      return handleFallback<string | null>('get', key, null, mode);
    }
    try {
      const client = redisClient.getClient();
      return await client.get(key);
    } catch (error) {
      return handleError<string | null>(error, 'get', key, null, mode);
    }
  },

  async del(key: string, mode?: RedisOperationMode): Promise<number> {
    if (!redisClient.isAvailable()) {
      return handleFallback<number>('del', key, 0, mode);
    }
    try {
      const client = redisClient.getClient();
      return await client.del(key);
    } catch (error) {
      return handleError<number>(error, 'del', key, 0, mode);
    }
  },

  async setJSON(key: string, value: any, ttl?: number, mode?: RedisOperationMode): Promise<void> {
    const stringValue = JSON.stringify(value);
    if (ttl) {
      await this.setEx(key, stringValue, ttl, mode);
    } else {
      if (!redisClient.isAvailable()) {
        handleFallback<void>('setJSON', key, undefined, mode);
        return;
      }
      try {
        const client = redisClient.getClient();
        await client.set(key, stringValue);
      } catch (error) {
        handleError<void>(error, 'setJSON', key, undefined, mode);
      }
    }
  },

  async getJSON<T>(key: string, mode?: RedisOperationMode): Promise<T | null> {
    const value = await this.get(key, mode);
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch (error) {
      console.error('Error parsing JSON from Redis:', error);
      return null;
    }
  },

  async exists(key: string, mode?: RedisOperationMode): Promise<boolean> {
    if (!redisClient.isAvailable()) {
      return handleFallback<boolean>('exists', key, false, mode);
    }
    try {
      const client = redisClient.getClient();
      const result = await client.exists(key);
      return result === 1;
    } catch (error) {
      return handleError<boolean>(error, 'exists', key, false, mode);
    }
  },

  async incr(key: string, mode?: RedisOperationMode): Promise<number> {
    if (!redisClient.isAvailable()) {
      return handleFallback<number>('incr', key, 1, mode);
    }
    try {
      const client = redisClient.getClient();
      return await client.incr(key);
    } catch (error) {
      return handleError<number>(error, 'incr', key, 1, mode);
    }
  },

  async expire(key: string, seconds: number, mode?: RedisOperationMode): Promise<number> {
    if (!redisClient.isAvailable()) {
      return handleFallback<number>('expire', key, 0, mode);
    }
    try {
      const client = redisClient.getClient();
      return await client.expire(key, seconds);
    } catch (error) {
      return handleError<number>(error, 'expire', key, 0, mode);
    }
  },

  async ttl(key: string, mode?: RedisOperationMode): Promise<number> {
    if (!redisClient.isAvailable()) {
      return handleFallback<number>('ttl', key, -1, mode);
    }
    try {
      const client = redisClient.getClient();
      return await client.ttl(key);
    } catch (error) {
      return handleError<number>(error, 'ttl', key, -1, mode);
    }
  },

  async deleteByPattern(pattern: string, mode?: RedisOperationMode): Promise<number> {
    if (!redisClient.isAvailable()) {
      return handleFallback<number>('deleteByPattern', pattern, 0, mode);
    }
    try {
      const client = redisClient.getClient();
      const keys = await client.keys(pattern);
      if (keys.length === 0) return 0;
      return await client.del(keys);
    } catch (error) {
      return handleError<number>(error, 'deleteByPattern', pattern, 0, mode);
    }
  },
};
