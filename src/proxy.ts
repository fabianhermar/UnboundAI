import { NextResponse, type NextRequest } from 'next/server';

/**
 * Tiered in-memory sliding-window rate limiter, Same-Origin guard,
 * and optional Access Token gate for /api/* routes.
 * For multi-instance deployments, swap the Map for Redis / Upstash.
 */
interface RateTier {
  windowMs: number;
  maxRequests: number;
  maxBodyBytes: number;
  bucketKey: string;
}

function resolveTier(pathname: string): RateTier {
  if (pathname.startsWith('/api/images/')) {
    return { windowMs: 60_000, maxRequests: 15, maxBodyBytes: 256 * 1024, bucketKey: 'images' };
  }
  if (pathname.startsWith('/api/video/')) {
    return { windowMs: 60_000, maxRequests: 10, maxBodyBytes: 4 * 1024 * 1024, bucketKey: 'video' };
  }
  if (pathname.startsWith('/api/chat')) {
    return { windowMs: 60_000, maxRequests: 35, maxBodyBytes: 8 * 1024 * 1024, bucketKey: 'chat' };
  }
  if (pathname.startsWith('/api/search')) {
    return { windowMs: 60_000, maxRequests: 25, maxBodyBytes: 16 * 1024, bucketKey: 'search' };
  }
  return { windowMs: 60_000, maxRequests: 60, maxBodyBytes: 64 * 1024, bucketKey: 'general' };
}

const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: NextRequest): string {
  const cfIp = req.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim().slice(0, 64);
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

function isSameOriginRequest(req: NextRequest): boolean {
  const secFetchSite = req.headers.get('sec-fetch-site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  const origin = req.headers.get('origin');
  if (!origin) return true; // Non-browser clients or same-origin requests without Origin header

  try {
    const originUrl = new URL(origin);
    const reqHost = req.headers.get('x-forwarded-host') || req.headers.get('host') || req.nextUrl.host;
    return originUrl.host.toLowerCase() === reqHost.toLowerCase();
  } catch {
    return false;
  }
}

export function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  const method = req.method.toUpperCase();
  const isMutating = method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE';

  // 1. Cross-Origin / CSRF guard on mutating API routes
  if (isMutating && !isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: 'Origen no permitido por política de seguridad.' },
      { status: 403 }
    );
  }

  // 2. Optional Server Access Token authentication (protects private deployments)
  const requiredToken = process.env.UNBOUND_ACCESS_TOKEN?.trim();
  const isHealthEndpoint = pathname === '/api/health';
  if (requiredToken && !isHealthEndpoint) {
    const providedToken =
      req.headers.get('x-unbound-token')?.trim() ||
      req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
      '';
    if (!providedToken || !constantTimeEquals(providedToken, requiredToken)) {
      return NextResponse.json(
        {
          error:
            'Acceso restringido. Configura el Token de Acceso del servidor en Ajustes → Seguridad.',
        },
        { status: 401 }
      );
    }
  }

  const tier = resolveTier(pathname);

  // 3. Content-Length pre-check for mutating requests
  if (isMutating) {
    const contentLengthHeader = req.headers.get('content-length');
    if (contentLengthHeader) {
      const parsedLen = Number(contentLengthHeader);
      if (Number.isFinite(parsedLen) && parsedLen > tier.maxBodyBytes) {
        return NextResponse.json(
          { error: 'El tamaño de la petición supera el límite permitido.' },
          { status: 413 }
        );
      }
    }
  }

  // 4. Tiered per-IP rate limiting
  const ip = getClientIp(req);
  const bucketId = `${ip}:${tier.bucketKey}`;
  const now = Date.now();
  const bucket = ipBuckets.get(bucketId);

  let remaining = tier.maxRequests - 1;
  let resetAt = now + tier.windowMs;

  if (!bucket || now > bucket.resetAt) {
    ipBuckets.set(bucketId, { count: 1, resetAt });
  } else if (bucket.count >= tier.maxRequests) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    return NextResponse.json(
      { error: 'Demasiadas peticiones. Espera un momento antes de reintentar.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(retryAfter),
          'X-RateLimit-Limit': String(tier.maxRequests),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil(bucket.resetAt / 1000)),
        },
      }
    );
  } else {
    bucket.count += 1;
    remaining = Math.max(0, tier.maxRequests - bucket.count);
    resetAt = bucket.resetAt;
  }

  // Periodic cleanup to keep memory bounded
  if (ipBuckets.size > 2000) {
    for (const [key, val] of ipBuckets) {
      if (now > val.resetAt) ipBuckets.delete(key);
    }
  }

  const response = NextResponse.next();
  response.headers.set('X-RateLimit-Limit', String(tier.maxRequests));
  response.headers.set('X-RateLimit-Remaining', String(remaining));
  response.headers.set('X-RateLimit-Reset', String(Math.ceil(resetAt / 1000)));
  return response;
}

export const config = {
  matcher: ['/api/:path*'],
};
