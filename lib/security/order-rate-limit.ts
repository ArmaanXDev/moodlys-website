import { Redis } from "@upstash/redis";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const recentHashes = new Map<string, number>();

let redis: Redis | null | undefined;

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) {
    redis = null;
    return null;
  }
  redis = new Redis({ url, token });
  return redis;
}

const KEY_PREFIX = "moodlys:rl:";

function pruneBuckets(now: number) {
  if (buckets.size < 2000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}

function pruneHashes(now: number) {
  for (const [stored, until] of recentHashes) {
    if (until < now) recentHashes.delete(stored);
  }
}

export function clientIpFromRequest(request: Request) {
  const vercel = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercel) return vercel.slice(0, 64);
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 64);
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return "unknown";
}

function consumeRateLimitMemory(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  pruneBuckets(now);
  const existing = buckets.get(key);
  if (!existing || existing.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true as const, remaining: limit - 1 };
  }
  if (existing.count >= limit) {
    return { ok: false as const, remaining: 0, retryAfterMs: existing.resetAt - now };
  }
  existing.count += 1;
  return { ok: true as const, remaining: limit - existing.count };
}

export async function consumeRateLimit(key: string, limit: number, windowMs: number) {
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const storeKey = `${KEY_PREFIX}${key}`;

  const client = getRedis();
  if (client) {
    try {
      const count = await client.incr(storeKey);
      if (count === 1) {
        await client.expire(storeKey, windowSec);
      }
      if (count > limit) {
        const ttl = await client.ttl(storeKey);
        const retryAfterMs = (ttl > 0 ? ttl : windowSec) * 1000;
        return { ok: false as const, remaining: 0, retryAfterMs };
      }
      return { ok: true as const, remaining: limit - count };
    } catch (error) {
      console.warn("Upstash rate limit unavailable; using in-memory fallback.", error);
    }
  }

  return consumeRateLimitMemory(key, limit, windowMs);
}

function consumeIdempotencyMemory(hash: string, windowMs: number) {
  const now = Date.now();
  pruneHashes(now);
  const until = recentHashes.get(hash);
  if (until && until > now) return false;
  recentHashes.set(hash, now + windowMs);
  return true;
}

export async function consumeIdempotency(hash: string, windowMs = 60_000) {
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const storeKey = `${KEY_PREFIX}idem:${hash}`;

  const client = getRedis();
  if (client) {
    try {
      const set = await client.set(storeKey, "1", { nx: true, ex: windowSec });
      if (set === null) return false;
      return true;
    } catch (error) {
      console.warn("Upstash idempotency unavailable; using in-memory fallback.", error);
    }
  }

  return consumeIdempotencyMemory(hash, windowMs);
}
