interface AuthConfig {
  jwtSecret: string;
  jwtExpire: string;
  defaultTokenTTL: number;
}

function parseJwtExpire(expireStr: string): number {
  const match = expireStr.match(/^(\d+)([smhd])$/);
  if (!match) return 86400;

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case 's':
      return value;
    case 'm':
      return value * 60;
    case 'h':
      return value * 3600;
    case 'd':
      return value * 86400;
    default:
      return 86400;
  }
}

function loadAuthConfig(): AuthConfig {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET not set in environment');
  }

  const jwtExpire = process.env.JWT_EXPIRE || '1d';

  return {
    jwtSecret,
    jwtExpire,
    defaultTokenTTL: parseJwtExpire(jwtExpire),
  };
}

export const authConfig = loadAuthConfig();
