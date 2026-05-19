import { redisUtils } from '../utils/redisUtils.js';

export class CacheService {
  private defaultTTL: number;

  constructor(defaultTTL = 3600) {
    this.defaultTTL = defaultTTL;
  }

  private static getSessionKey(userId: string, jti: string): string {
    return `session:${userId}:${jti}`;
  }

  private static getBlacklistKey(jti: string): string {
    return `blacklist:${jti}`;
  }

  // ========================
  // USER CACHE (using email)
  // ========================

  async cacheUser(email: string, userData: any, ttl?: number): Promise<void> {
    const key = `user:${email}`;
    await redisUtils.setJSON(key, userData, ttl || this.defaultTTL);
  }

  async getCachedUser(email: string): Promise<any | null> {
    const key = `user:${email}`;
    return await redisUtils.getJSON(key);
  }

  async invalidateUser(email: string): Promise<void> {
    const key = `user:${email}`;
    await redisUtils.del(key);
  }

  // ===================================
  // Caching for all pages/queries
  // ===================================

  async cacheQuery(queryKey: string, data: any, ttl?: number): Promise<void> {
    const key = `query:${queryKey}`;
    await redisUtils.setJSON(key, data, ttl || this.defaultTTL);
  }

  async getCachedQuery<T>(queryKey: string): Promise<T | null> {
    const key = `query:${queryKey}`;
    return await redisUtils.getJSON<T>(key);
  }

  // =====================================
  // SESSIONS
  // =====================================

  async createSession(userId: string, jti: string, ttl: number): Promise<void> {
    const key = CacheService.getSessionKey(userId, jti);
    await redisUtils.setJSON(key, { userId, jti, createdAt: Date.now() }, ttl);
  }

  async getSession(userId: string, jti: string) {
    const key = CacheService.getSessionKey(userId, jti);
    return await redisUtils.getJSON(key);
  }

  async deleteSession(userId: string, jti: string) {
    const key = CacheService.getSessionKey(userId, jti);
    await redisUtils.del(key);
  }

  async deleteAllSessionsForUser(userId: string) {
    const pattern = `session:${userId}:*`;
    return await redisUtils.deleteByPattern(pattern);
  }

  // ======================================
  // RATE LIMIT
  // ======================================

  async incrementRateLimit(identifier: string, windowMs: number): Promise<number> {
    const key = `ratelimit:${identifier}`;
    const count = await redisUtils.incr(key);

    if (count === 1) {
      await redisUtils.expire(key, Math.ceil(windowMs / 1000));
    }

    return count;
  }

  async getRateLimitCount(identifier: string) {
    const key = `ratelimit:${identifier}`;
    const value = await redisUtils.get(key);
    return value ? parseInt(value) : 0;
  }

  // ======================================
  // TOKEN BLACKLIST
  // ======================================

  async blacklistToken(jti: string, expiresIn: number) {
    const key = CacheService.getBlacklistKey(jti);
    await redisUtils.setEx(key, '1', expiresIn);
  }

  async isTokenBlacklisted(jti: string) {
    const key = CacheService.getBlacklistKey(jti);
    return await redisUtils.exists(key);
  }

  // Generic helpers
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

export const cacheService = new CacheService(parseInt(process.env.REDIS_TTL || '3600'));
