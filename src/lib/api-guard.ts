import { NextResponse } from 'next/server';

/**
 * Runtime-safe API security guard for Cloudflare Workers & Node.js:
 * - Same-Origin / Anti-CSRF validation on mutating requests
 * - Optional Server Access Token gate (UNBOUND_ACCESS_TOKEN) in constant time
 * - Content-Length pre-check (413)
 * - Tiered per-IP sliding-window rate limiter with standard X-RateLimit-* headers
 *
 * Replaces Next.js 16 Node.js proxy.ts middleware (which is unsupported in OpenNext Cloudflare).
 */
export type ApiRateTierName = 'chat' | 'images' | 'video' | 'search' | 'general';

interface RateTier {
  windowMs: number;
  maxRequests: number;
  maxBodyBytes: number;
}

const RATE_TIERS: Record<ApiRateTierName, RateTier> = {
  chat: { windowMs: 60_000, maxRequests: 35, maxBodyBytes: 8 * 1024 * 1024 },
  images: { windowMs: 60_000, maxRequests: 15, maxBodyBytes: 256 * 1024 },
  video: { windowMs: 60_000, maxRequests: 10, maxBodyBytes: 4 * 1024 * 1024 },
  search: { windowMs: 60_000, maxRequests: 25, maxBodyBytes: 16 * 1024 },
  general: { windowMs: 60_000, maxRequests: 60, maxBodyBytes: 64 * 1024 },
};

const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  const vercelIp = req.headers.get('x-vercel-forwarded-for');
  if (vercelIp) return vercelIp.split(',')[0].trim().slice(0, 64);
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim().slice(0, 64);
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim().slice(0, 64);
  return 'local';
}

function constantTimeEquals(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

function isSameOriginRequest(req: Request): boolean {
  const secFetchSite = req.headers.get('sec-fetch-site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  const origin = req.headers.get('origin');
  if (!origin) return true;

  try {
    const originUrl = new URL(origin);
    const reqUrl = new URL(req.url);
    const reqHost = req.headers.get('x-forwarded-host') || req.headers.get('host') || reqUrl.host;
    return originUrl.host.toLowerCase() === reqHost.toLowerCase();
  } catch {
    return false;
  }
}

export function guardApiRequest(
  req: Request,
  tierName: ApiRateTierName,
  options?: { skipAuth?: boolean }
): { ok: true; headers: Record<string, string> } | { ok: false; response: NextResponse } {
  const method = req.method.toUpperCase();
  const isMutating =
    method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';

  // 1. Cross-Origin / CSRF guard on mutating API routes
  if (isMutating && !isSameOriginRequest(req)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Origen no permitido por política de seguridad.' },
        { status: 403, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      ),
    };
  }

  // 2. Optional Server Access Token authentication
  const requiredToken = process.env.UNBOUND_ACCESS_TOKEN?.trim();
  if (requiredToken && !options?.skipAuth) {
    const providedToken =
      req.headers.get('x-unbound-token')?.trim() ||
      req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
      '';
    if (!providedToken || !constantTimeEquals(providedToken, requiredToken)) {
      return {
        ok: false,
        response: NextResponse.json(
          {
            error:
              'Acceso restringido. Configura el Token de Acceso del servidor en Ajustes → Seguridad.',
          },
          { status: 401, headers: { 'Cache-Control': 'no-store, max-age=0' } }
        ),
      };
    }
  }

  const tier = RATE_TIERS[tierName];

  // 3. Content-Length pre-check for mutating requests
  if (isMutating) {
    const contentLengthHeader = req.headers.get('content-length');
    if (contentLengthHeader) {
      const parsedLen = Number(contentLengthHeader);
      if (Number.isFinite(parsedLen) && parsedLen > tier.maxBodyBytes) {
        return {
          ok: false,
          response: NextResponse.json(
            { error: 'El tamaño de la petición supera el límite permitido.' },
            { status: 413, headers: { 'Cache-Control': 'no-store, max-age=0' } }
          ),
        };
      }
    }
  }

  // 4. Tiered per-IP sliding-window rate limiter
  const ip = getClientIp(req);
  const bucketId = `${ip}:${tierName}`;
  const now = Date.now();
  const bucket = ipBuckets.get(bucketId);

  let remaining = tier.maxRequests - 1;
  let resetAt = now + tier.windowMs;

  if (!bucket || now > bucket.resetAt) {
    ipBuckets.set(bucketId, { count: 1, resetAt });
  } else if (bucket.count >= tier.maxRequests) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Demasiadas peticiones. Espera un momento antes de reintentar.' },
        {
          status: 429,
          headers: {
            'Cache-Control': 'no-store, max-age=0',
            'Retry-After': String(retryAfter),
            'X-RateLimit-Limit': String(tier.maxRequests),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(Math.ceil(bucket.resetAt / 1000)),
          },
        }
      ),
    };
  } else {
    bucket.count += 1;
    remaining = Math.max(0, tier.maxRequests - bucket.count);
    resetAt = bucket.resetAt;
  }

  if (ipBuckets.size > 2000) {
    for (const [key, val] of ipBuckets) {
      if (now > val.resetAt) ipBuckets.delete(key);
    }
  }

  return {
    ok: true,
    headers: {
      'X-RateLimit-Limit': String(tier.maxRequests),
      'X-RateLimit-Remaining': String(remaining),
      'X-RateLimit-Reset': String(Math.ceil(resetAt / 1000)),
    },
  };
}
