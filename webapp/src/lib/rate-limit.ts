import { RateLimiterMemory } from "rate-limiter-flexible";
import { NextRequest } from "next/server";

const emailRateLimiter = new RateLimiterMemory({
  points: 1,
  duration: 86400,
  keyPrefix: "email_send",
});

const subscribeRateLimiter = new RateLimiterMemory({
  points: 5,
  duration: 3600,
  keyPrefix: "subscribe",
});

export async function checkEmailRateLimit(authorId: string): Promise<boolean> {
  try {
    await emailRateLimiter.consume(authorId);
    return true;
  } catch {
    return false;
  }
}

export async function checkSubscribeRateLimit(ip: string): Promise<boolean> {
  try {
    await subscribeRateLimiter.consume(ip);
    return true;
  } catch {
    return false;
  }
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}
