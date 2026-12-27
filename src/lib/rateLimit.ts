import type { NextRequest } from 'next/server';

/** Small in-memory limiter. Enough for a single instance; resets when the server restarts. */
const hits = new Map<string, number[]>();

export function clientIp(request: NextRequest): string {
  // The last address is the one added by our own proxy; earlier ones can be forged by the caller.
  const cf = request.headers.get('cf-connecting-ip');
  if (cf) return cf;
  const chain = request.headers.get('x-forwarded-for')?.split(',') ?? [];
  return chain[chain.length - 1]?.trim() || 'unknown';
}

export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of Array.from(hits)) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  }
  return true;
}
