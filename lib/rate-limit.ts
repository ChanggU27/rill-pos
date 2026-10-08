import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

interface RateLimitResult {
  success: boolean;
  limit?: number;
  remaining?: number;
  reset?: number;
}

export interface RateLimiter {
  limit: (key: string) => Promise<RateLimitResult>;
}

const isConfigured = Boolean(
  process.env.UPSTASH_REDIS_REST_URL &&
  process.env.UPSTASH_REDIS_REST_TOKEN &&
  !process.env.UPSTASH_REDIS_REST_URL.includes("placeholder-url")
);

function createLimiter(
  prefix: string,
  maxRequests: number,
  windowSeconds: number
): RateLimiter {
  // Graceful fallback for local dev or offline testing
  if (!isConfigured) {
    return {
      limit: async (_key: string) => {
        if (process.env.NODE_ENV !== "test") {
          console.warn(
            `[RateLimit:${prefix}] Upstash Redis not configured. Bypassing rate limit.`
          );
        }
        return { success: true, limit: maxRequests, remaining: maxRequests, reset: 0 };
      },
    };
  }

  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });

  const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(maxRequests, `${windowSeconds} s`),
    analytics: true,
    prefix,
  });

  return {
    limit: async (key: string) => {
      try {
        return await ratelimit.limit(key);
      } catch (error) {
        console.error(
          `[RateLimit:${prefix}] Redis connection error. Failing open for store availability:`,
          error
        );
        return { success: true, limit: maxRequests, remaining: maxRequests, reset: 0 };
      }
    },
  };
}

// 10 login attempts per 60 seconds per IP+Account
export const loginRateLimiter: RateLimiter = createLimiter(
  "rl:auth:login",
  10,
  60
);

// 5 PIN attempts per 60 seconds for sensitive counter overrides
export const pinRateLimiter: RateLimiter = createLimiter(
  "rl:auth:pin",
  5,
  60
);
