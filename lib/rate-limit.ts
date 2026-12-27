interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtSec: number;
  retryAfterSec: number;
}

export function checkRateLimit(
  key: string,
  limit = 10,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  const current = store.get(key);

  if (!current || current.resetAt <= now) {
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    
    return {
      allowed: true,
      limit,
      remaining: limit - 1,
      resetAtSec: Math.ceil(resetAt / 1000),
      retryAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  const resetAtSec = Math.ceil(current.resetAt / 1000);
  const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));

  if (current.count >= limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetAtSec,
      retryAfterSec,
    };
  }

  current.count += 1;
  store.set(key, current);

  return {
    allowed: true,
    limit,
    remaining: limit - current.count,
    resetAtSec,
    retryAfterSec,
  };
}
