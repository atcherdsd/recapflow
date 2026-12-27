interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();
const CLEANUP_THRESHOLD = 500;

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtSec: number;
  retryAfterSec: number;
}

function pruneExpiredEntries(now: number): void {
  if (store.size <= CLEANUP_THRESHOLD) return;

  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}

export function checkRateLimit(
  key: string,
  limit = 10,
  windowMs = 60_000,
): RateLimitResult {
  const safeLimit = Math.max(1, Math.floor(limit));
  const safeWindowMs = Math.max(1_000, Math.floor(windowMs));
  const now = Date.now();

  pruneExpiredEntries(now);

  const current = store.get(key);

  if (!current || current.resetAt <= now) {
    const resetAt = now + safeWindowMs;
    store.set(key, { count: 1, resetAt });

    return {
      allowed: true,
      limit: safeLimit,
      remaining: Math.max(0, safeLimit - 1),
      resetAtSec: Math.ceil(resetAt / 1000),
      retryAfterSec: 0,
    };
  }

  const resetAtSec = Math.ceil(current.resetAt / 1000);
  const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));

  if (current.count >= safeLimit) {
    return {
      allowed: false,
      limit: safeLimit,
      remaining: 0,
      resetAtSec,
      retryAfterSec,
    };
  }

  current.count += 1;
  store.set(key, current);

  return {
    allowed: true,
    limit: safeLimit,
    remaining: Math.max(0, safeLimit - current.count),
    resetAtSec,
    retryAfterSec: 0,
  };
}
