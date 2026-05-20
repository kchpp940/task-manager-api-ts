import { redisUtils, RedisUnavailableError } from '../utils/redisUtils.js';
import { redisKeys, REDIS_KEY_CONFIGS, RedisOperationMode } from '../config/redisKeys.js';
import { authErrors } from '../utils/authErrors.js';
import { rateLimitErrors } from '../utils/rateLimitErrors.js';

function wrapAuthRedisError(error: unknown): never {
  if (error instanceof RedisUnavailableError) {
    throw authErrors.sessionUnavailable();
  }
  throw error;
}

function wrapRateLimitRedisError(error: unknown): never {
  if (error instanceof RedisUnavailableError) {
    throw rateLimitErrors.serviceUnavailable();
  }
  throw error;
}

export class CacheService {
  private defaultTTL: number;

  constructor(defaultTTL = REDIS_KEY_CONFIGS.QUERY.defaultTTL) {
    this.defaultTTL = defaultTTL;
  }

  async cacheUser(email: string, userData: any, ttl?: number): Promise<void> {
    const key = redisKeys.user(email);
    await redisUtils.setJSON(key, userData, ttl || REDIS_KEY_CONFIGS.USER.defaultTTL);
  }

  async getCachedUser(email: string): Promise<any | null> {
    const key = redisKeys.user(email);
    return await redisUtils.getJSON(key);
  }

  async invalidateUser(email: string): Promise<void> {
    const key = redisKeys.user(email);
    await redisUtils.del(key);
  }

  async cacheQuery(queryKey: string, data: any, ttl?: number): Promise<void> {
    const key = redisKeys.query(queryKey);
    await redisUtils.setJSON(key, data, ttl || REDIS_KEY_CONFIGS.QUERY.defaultTTL);
  }

  async getCachedQuery<T>(queryKey: string): Promise<T | null> {
    const key = redisKeys.query(queryKey);
    return await redisUtils.getJSON<T>(key);
  }

  async createSession(sessionId: string, userId: string, ttl = REDIS_KEY_CONFIGS.SESSION.defaultTTL): Promise<void> {
    const key = redisKeys.session(sessionId);
    try {
      await redisUtils.setJSON(key, { userId, createdAt: Date.now() }, ttl, RedisOperationMode.FAIL_CLOSED);
    } catch (error) {
      wrapAuthRedisError(error);
    }
  }

  async getSession(sessionId: string) {
    const key = redisKeys.session(sessionId);
    try {
      return await redisUtils.getJSON(key, RedisOperationMode.FAIL_CLOSED);
    } catch (error) {
      wrapAuthRedisError(error);
    }
  }

  async deleteSession(sessionId: string) {
    const key = redisKeys.session(sessionId);
    try {
      await redisUtils.del(key, RedisOperationMode.FAIL_CLOSED);
    } catch (error) {
      wrapAuthRedisError(error);
    }
  }

  async incrementRateLimit(identifier: string, windowMs: number): Promise<number> {
    const key = redisKeys.rateLimit(identifier);
    try {
      const count = await redisUtils.incr(key, RedisOperationMode.FAIL_CONFIGURABLE);
      if (count === 1) {
        await redisUtils.expire(key, Math.ceil(windowMs / 1000), RedisOperationMode.FAIL_CONFIGURABLE);
      }
      return count;
    } catch (error) {
      wrapRateLimitRedisError(error);
    }
  }

  async getRateLimitCount(identifier: string) {
    const key = redisKeys.rateLimit(identifier);
    try {
      const value = await redisUtils.get(key, RedisOperationMode.FAIL_CONFIGURABLE);
      return value ? parseInt(value) : 0;
    } catch (error) {
      wrapRateLimitRedisError(error);
    }
  }

  async blacklistToken(token: string, expiresIn = REDIS_KEY_CONFIGS.TOKEN_BLACKLIST.defaultTTL) {
    const key = redisKeys.tokenBlacklist(token);
    try {
      await redisUtils.setEx(key, '1', expiresIn, RedisOperationMode.FAIL_CLOSED);
    } catch (error) {
      wrapAuthRedisError(error);
    }
  }

  async isTokenBlacklisted(token: string): Promise<boolean> {
    const key = redisKeys.tokenBlacklist(token);
    try {
      return await redisUtils.exists(key, RedisOperationMode.FAIL_CLOSED);
    } catch (error) {
      wrapAuthRedisError(error);
    }
  }

  async set(key: string, value: any, ttl?: number) {
    await redisUtils.setJSON(key, value, ttl || this.defaultTTL);
  }

  async get<T>(key: string) {
    return await redisUtils.getJSON<T>(key);
  }

  async delete(key: string) {
    await redisUtils.del(key);
  }

  async deleteByPattern(pattern: string) {
    return await redisUtils.deleteByPattern(pattern);
  }

  async exists(key: string) {
    return await redisUtils.exists(key);
  }

  async warmCache(key: string, fetchFn: () => Promise<any>, ttl?: number): Promise<any> {
    const cached = await this.get(key);
    if (cached) return cached;

    const data = await fetchFn();
    await this.set(key, data, ttl);

    return data;
  }
}

export const cacheService = new CacheService(parseInt(process.env.REDIS_TTL || String(REDIS_KEY_CONFIGS.QUERY.defaultTTL)));
