/**
 * In-memory rate limiter using sliding window algorithm
 * For production, consider using Redis or a distributed rate limiting solution
 */

import { getUserId } from './auth';

interface RateLimitStore {
  [key: string]: number[]; // Array of timestamps
}

const store: RateLimitStore = {};
const CLEANUP_INTERVAL = 60 * 1000; // Cleanup every minute

/**
 * Rate limiter configuration per route
 */
export const RATE_LIMIT_CONFIG = {
  // Authentication endpoints - strict limits
  'auth/login': { maxRequests: 10, windowMs: 15 * 60 * 1000 }, // 10 attempts per 15 min
  'auth/register': { maxRequests: 10, windowMs: 60 * 60 * 1000 }, // 10 per hour
  'auth/reset': { maxRequests: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour
  'auth/google': { maxRequests: 10, windowMs: 60 * 60 * 1000 }, // 10 per hour

  // AI endpoint - expensive operation
  'ai/generate-program': { maxRequests: 10, windowMs: 60 * 60 * 1000 }, // 10 per hour

  // Chat endpoint - moderate limits
  'chat': { maxRequests: 30, windowMs: 60 * 1000 }, // 30 per minute
  'chat/guest': { maxRequests: 20, windowMs: 60 * 60 * 1000 }, // 20 per hour

  contact: { maxRequests: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour
  agentcloud: { maxRequests: 10, windowMs: 60 * 1000 }, // 10 per minute

  // Default for other endpoints
  default: { maxRequests: 60, windowMs: 60 * 1000 }, // 60 per minute
} as const;

/**
 * Get client identifier from request
 */
export function getClientId(request: Request): string {
  // Only a verified session counts: a made-up cookie must not open a new bucket
  const userId = getUserId(request);
  if (userId) return `user_${userId}`;

  // Fallback to IP address (use X-Forwarded-For if behind proxy)
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return `ip_${forwardedFor.split(',')[0].trim()}`;
  }

  // Fallback to remote address using 'true-client-ip' or 'x-real-ip'
  const realIp = request.headers.get('x-real-ip') || request.headers.get('true-client-ip');
  if (realIp) {
    return `ip_${realIp}`;
  }

  // Last resort - use a consistent identifier from this connection
  return `unknown`;
}

/**
 * Check if request is within rate limit
 */
export function isRateLimited(key: string, configKey: string): { allowed: boolean; remaining: number; resetTime: number } {
  const config = RATE_LIMIT_CONFIG[configKey as keyof typeof RATE_LIMIT_CONFIG] || RATE_LIMIT_CONFIG.default;
  const now = Date.now();
  const windowStart = now - config.windowMs;

  // Initialize array for this key if not exists
  if (!store[key]) {
    store[key] = [];
  }

  // Remove timestamps outside the window
  store[key] = store[key].filter(timestamp => timestamp > windowStart);

  // Check if limit exceeded
  const requestCount = store[key].length;

  if (requestCount >= config.maxRequests) {
    return { allowed: false, remaining: 0, resetTime: Math.min(...store[key]) + config.windowMs };
  }

  // Record this request
  store[key].push(now);

  return {
    allowed: true,
    remaining: config.maxRequests - requestCount - 1,
    resetTime: now + config.windowMs,
  };
}

/**
 * Create rate limit headers response
 */
export function getRateLimitHeaders(key: string, configKey: string): Record<string, string> {
  const config = RATE_LIMIT_CONFIG[configKey as keyof typeof RATE_LIMIT_CONFIG] || RATE_LIMIT_CONFIG.default;
  const now = Date.now();
  const hits = (store[key] ?? []).filter((timestamp) => timestamp > now - config.windowMs);

  return {
    'X-RateLimit-Limit': config.maxRequests.toString(),
    'X-RateLimit-Remaining': Math.max(0, config.maxRequests - hits.length).toString(),
    'X-RateLimit-Reset': new Date((hits[0] ?? now) + config.windowMs).toISOString(),
  };
}

// Cleanup old entries periodically. Store keys do not carry their route, so keep the longest window.
const MAX_WINDOW_MS = Math.max(...Object.values(RATE_LIMIT_CONFIG).map((c) => c.windowMs));

setInterval(() => {
  const windowStart = Date.now() - MAX_WINDOW_MS;
  for (const key of Object.keys(store)) {
    store[key] = store[key].filter(timestamp => timestamp > windowStart);

    // Clean up empty arrays to prevent memory leaks
    if (store[key].length === 0) {
      delete store[key];
    }
  }
}, CLEANUP_INTERVAL);
