import { redisUtils } from '../utils/redisUtils.js';
import { AuthSessionError } from '../errors/AuthSessionError.js';

export interface SessionData {
  userId: number;
  jti: string;
  createdAt: number;
}

export class SessionStore {
  private getSessionKey(jti: string): string {
    return `session:${jti}`;
  }

  private getBlacklistKey(jti: string): string {
    return `blacklist:${jti}`;
  }

  async createSession(jti: string, userId: number, ttlSeconds: number): Promise<void> {
    try {
      const key = this.getSessionKey(jti);
      const data: SessionData = {
        userId,
        jti,
        createdAt: Date.now(),
      };
      await redisUtils.setJSON(key, data, ttlSeconds);
    } catch {
      throw new AuthSessionError();
    }
  }

  async getValidSession(jti: string): Promise<SessionData> {
    try {
      const key = this.getSessionKey(jti);
      const session = await redisUtils.getJSON<SessionData>(key);
      if (!session) {
        throw new AuthSessionError();
      }
      return session;
    } catch (error) {
      if (error instanceof AuthSessionError) throw error;
      throw new AuthSessionError();
    }
  }

  async deleteSession(jti: string): Promise<void> {
    try {
      await redisUtils.del(this.getSessionKey(jti));
    } catch {
      // 删除失败不抛出，避免影响登出流程
    }
  }

  async addToBlacklist(jti: string, ttlSeconds: number): Promise<void> {
    try {
      const key = this.getBlacklistKey(jti);
      await redisUtils.setEx(key, '1', ttlSeconds);
    } catch {
      // 黑名单写入失败不抛出
    }
  }

  async isBlacklisted(jti: string): Promise<boolean> {
    try {
      return await redisUtils.exists(this.getBlacklistKey(jti));
    } catch {
      // Redis 异常时保守处理，认为已拉黑
      return true;
    }
  }
}

export const sessionStore = new SessionStore();
