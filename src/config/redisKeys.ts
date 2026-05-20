export enum RedisOperationMode {
  FAIL_OPEN = 'FAIL_OPEN',
  FAIL_CLOSED = 'FAIL_CLOSED',
  FAIL_CONFIGURABLE = 'FAIL_CONFIGURABLE',
}

export interface RedisKeyConfig {
  prefix: string;
  defaultTTL: number;
  mode: RedisOperationMode;
}

export const REDIS_KEY_CONFIGS = {
  USER: {
    prefix: 'user:',
    defaultTTL: parseInt(process.env.REDIS_TTL_USER || '3600'),
    mode: RedisOperationMode.FAIL_OPEN,
  },
  QUERY: {
    prefix: 'query:',
    defaultTTL: parseInt(process.env.REDIS_TTL_QUERY || '3600'),
    mode: RedisOperationMode.FAIL_OPEN,
  },
  SESSION: {
    prefix: 'session:',
    defaultTTL: 86400,
    mode: RedisOperationMode.FAIL_CLOSED,
  },
  RATE_LIMIT: {
    prefix: 'ratelimit:',
    defaultTTL: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000') / 1000,
    mode: RedisOperationMode.FAIL_CONFIGURABLE,
  },
  TOKEN_BLACKLIST: {
    prefix: 'blacklist:',
    defaultTTL: 86400,
    mode: RedisOperationMode.FAIL_CLOSED,
  },
} satisfies Record<string, RedisKeyConfig>;

export const REDIS_KEY_PREFIXES = Object.fromEntries(
  Object.entries(REDIS_KEY_CONFIGS).map(([key, config]) => [key, config.prefix])
) as Record<keyof typeof REDIS_KEY_CONFIGS, string>;

export const REDIS_TTL = Object.fromEntries(
  Object.entries(REDIS_KEY_CONFIGS).map(([key, config]) => [key, config.defaultTTL])
) as Record<keyof typeof REDIS_KEY_CONFIGS, number>;

export const redisKeys = {
  user(email: string): string {
    return `${REDIS_KEY_CONFIGS.USER.prefix}${email}`;
  },

  query(queryKey: string): string {
    return `${REDIS_KEY_CONFIGS.QUERY.prefix}${queryKey}`;
  },

  session(sessionId: string): string {
    return `${REDIS_KEY_CONFIGS.SESSION.prefix}${sessionId}`;
  },

  rateLimit(identifier: string): string {
    return `${REDIS_KEY_CONFIGS.RATE_LIMIT.prefix}${identifier}`;
  },

  tokenBlacklist(token: string): string {
    return `${REDIS_KEY_CONFIGS.TOKEN_BLACKLIST.prefix}${token}`;
  },
};

export function getKeyMode(key: string): RedisOperationMode {
  for (const config of Object.values(REDIS_KEY_CONFIGS)) {
    if (key.startsWith(config.prefix)) {
      return config.mode;
    }
  }
  return RedisOperationMode.FAIL_OPEN;
}
