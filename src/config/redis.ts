import type { RedisClientType } from 'redis';
import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

export type LifecycleState = 'idle' | 'connecting' | 'ready' | 'degraded' | 'shutting_down';

class RedisClient {
  private client: RedisClientType | null = null;
  private state: LifecycleState = 'idle';

  private setState(newState: LifecycleState): void {
    this.state = newState;
  }

  async connect(): Promise<void> {
    if (this.state === 'ready' || this.state === 'connecting') {
      console.log('⚡ Redis already connected or connecting');
      return;
    }

    if (this.state === 'shutting_down') {
      throw new Error('Cannot connect: Redis is shutting down');
    }

    this.setState('connecting');

    try {
      this.client = createClient({
        socket: {
          host: process.env.REDIS_HOST || '127.0.0.1',
          port: Number(process.env.REDIS_PORT) || 6379,
        },
        password: process.env.REDIS_PASSWORD?.trim() ? process.env.REDIS_PASSWORD : undefined,
      });

      this.client.on('connect', () => console.log('🔄 Redis connecting...'));
      this.client.on('ready', () => {
        this.setState('ready');
        console.log('✅ Redis connected successfully');
      });
      this.client.on('error', (err) => {
        if (this.state !== 'shutting_down') {
          this.setState('degraded');
        }
        console.error('❌ Redis Client Error:', err);
      });
      this.client.on('reconnecting', () => {
        if (this.state !== 'shutting_down') {
          this.setState('connecting');
        }
        console.log('🔄 Redis reconnecting...');
      });
      this.client.on('end', () => {
        if (this.state !== 'shutting_down') {
          this.setState('degraded');
        }
        console.log('🔌 Redis connection closed');
      });

      await this.client.connect();
    } catch (error) {
      this.setState('degraded');
      console.error('❌ Redis connection failed:', error);
      throw error;
    }
  }

  getClient(): RedisClientType {
    if (!this.client || this.state !== 'ready') {
      throw new Error('Redis client is not connected');
    }
    return this.client;
  }

  async disconnect(): Promise<void> {
    if (this.state === 'idle' || this.state === 'shutting_down') {
      return;
    }

    this.setState('shutting_down');

    try {
      if (this.client) {
        await this.client.quit();
      }
      this.setState('idle');
      console.log('👋 Redis disconnected');
    } catch (error: any) {
      this.setState('degraded');
      console.error('❌ Error disconnecting Redis:', error.message);
      throw error;
    }
  }

  isReady(): boolean {
    return this.state === 'ready';
  }

  async ping(): Promise<boolean> {
    if (this.state === 'idle' || this.state === 'shutting_down') {
      return false;
    }

    if (this.state === 'connecting') {
      return false;
    }

    if (!this.client) {
      this.setState('degraded');
      return false;
    }

    try {
      const result = await this.client.ping();
      if (this.state === 'degraded') {
        this.setState('ready');
        console.log('✅ Redis recovered from degraded state');
      }
      return result === 'PONG';
    } catch {
      if (this.state === 'ready') {
        this.setState('degraded');
        console.warn('⚠️ Redis connection degraded');
      }
      return false;
    }
  }

  getLifecycleState(): LifecycleState {
    return this.state;
  }

  async select(db: number): Promise<void> {
    if (!this.client || this.state !== 'ready') {
      throw new Error('Redis client is not connected');
    }
    await this.client.select(db);
  }

  async flushDb(): Promise<void> {
    if (!this.client || this.state !== 'ready') {
      throw new Error('Redis client is not connected');
    }
    await this.client.flushDb();
  }

  isOpen(): boolean {
    return this.state === 'ready' && this.client !== null;
  }
}

export const redisClient = new RedisClient();

export const connectRedis = async (): Promise<void> => {
  await redisClient.connect();
};

export const disconnectRedis = async (): Promise<void> => {
  await redisClient.disconnect();
};

export const getRedisStatus = async (): Promise<boolean> => {
  return redisClient.ping();
};

export const getRedisLifecycleState = (): LifecycleState => {
  return redisClient.getLifecycleState();
};
