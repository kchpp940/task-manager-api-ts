const ONE_SECOND = 1;
const ONE_MINUTE = 60 * ONE_SECOND;
const ONE_HOUR = 60 * ONE_MINUTE;
const ONE_DAY = 24 * ONE_HOUR;

function parseDurationToSeconds(duration: string): number {
  const match = duration.match(/^(\d+)(s|m|h|d)$/);
  if (!match) {
    throw new Error(
      `Invalid JWT_EXPIRE format: ${duration}. Use format like "7d", "24h", "60m", "3600s"`,
    );
  }

  const value = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case 's':
      return value * ONE_SECOND;
    case 'm':
      return value * ONE_MINUTE;
    case 'h':
      return value * ONE_HOUR;
    case 'd':
      return value * ONE_DAY;
    default:
      throw new Error(`Unsupported time unit: ${unit}`);
  }
}

const jwtExpireEnv = process.env.JWT_EXPIRE || '1d';
const jwtExpireInSeconds = parseDurationToSeconds(jwtExpireEnv);

export const jwtConfig = {
  secret: process.env.JWT_SECRET as string,
  expireIn: jwtExpireEnv,
  expireInSeconds: jwtExpireInSeconds,
};

if (!jwtConfig.secret) {
  console.warn('WARNING: JWT_SECRET is not set in environment variables');
}
