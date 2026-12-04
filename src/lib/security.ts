/**
 * Edge & Cloudflare-compatible server-side security utilities (100% Web Standard APIs):
 * - Deep SSRF protection (IPv4/IPv6 private ranges, cloud metadata, DoH DNS validation)
 * - Request JSON body size enforcement (TextEncoder)
 * - Safe numeric clamping, upstream error redaction, Base64 conversion
 * - Image data-URL validation
 */

const CLOUD_METADATA_HOSTS = new Set([
  'metadata.google.internal',
  'metadata.goog',
  'instance-data',
  '169.254.169.254',
  '100.100.100.200',
  'fd00:ec2::254',
]);

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

const textEncoder = new TextEncoder();

function parseIpv4ToInt(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    value = (value << 8) | n;
  }
  return value >>> 0;
}

function isIpv4(ip: string): boolean {
  return parseIpv4ToInt(ip) !== null;
}

function isIpv6(ip: string): boolean {
  if (!ip.includes(':')) return false;
  return /^[0-9a-f:.]+$/i.test(ip);
}

function inIpv4Cidr(ipInt: number, base: string, prefixLen: number): boolean {
  const baseInt = parseIpv4ToInt(base);
  if (baseInt === null) return false;
  const mask = prefixLen === 0 ? 0 : (~0 << (32 - prefixLen)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

/**
 * Returns true if an IPv4 or IPv6 address belongs to a private, loopback,
 * link-local, CGNAT, multicast, or reserved range.
 */
export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, '');

  if (isIpv4(ip)) {
    const ipInt = parseIpv4ToInt(ip);
    if (ipInt === null) return true;
    return (
      inIpv4Cidr(ipInt, '0.0.0.0', 8) || // Current network
      inIpv4Cidr(ipInt, '10.0.0.0', 8) || // RFC 1918 private
      inIpv4Cidr(ipInt, '100.64.0.0', 10) || // CGNAT / Alibaba metadata
      inIpv4Cidr(ipInt, '127.0.0.0', 8) || // Loopback
      inIpv4Cidr(ipInt, '169.254.0.0', 16) || // Link-local / Cloud metadata
      inIpv4Cidr(ipInt, '172.16.0.0', 12) || // RFC 1918 private
      inIpv4Cidr(ipInt, '192.0.0.0', 24) || // IETF protocol
      inIpv4Cidr(ipInt, '192.0.2.0', 24) || // TEST-NET-1
      inIpv4Cidr(ipInt, '192.168.0.0', 16) || // RFC 1918 private
      inIpv4Cidr(ipInt, '198.18.0.0', 15) || // Benchmarking
      inIpv4Cidr(ipInt, '224.0.0.0', 4) || // Multicast
      inIpv4Cidr(ipInt, '240.0.0.0', 4) // Reserved / Broadcast
    );
  }

  if (isIpv6(ip)) {
    if (ip === '::' || ip === '::1') return true;
    if (ip.startsWith('fc') || ip.startsWith('fd')) return true; // ULA fc00::/7
    if (
      ip.startsWith('fe8') ||
      ip.startsWith('fe9') ||
      ip.startsWith('fea') ||
      ip.startsWith('feb')
    ) {
      return true; // Link-local fe80::/10
    }
    if (ip.startsWith('ff')) return true; // Multicast
    // IPv4-mapped IPv6 (::ffff:127.0.0.1 or ::ffff:7f00:1)
    const mappedV4 = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mappedV4) {
      return isPrivateOrReservedIp(mappedV4[1]);
    }
    const mappedHex = ip.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (mappedHex) {
      const hi = parseInt(mappedHex[1], 16);
      const lo = parseInt(mappedHex[2], 16);
      const v4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
      return isPrivateOrReservedIp(v4);
    }
    return false;
  }

  return false;
}

export function isCloudMetadataIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (CLOUD_METADATA_HOSTS.has(ip)) return true;
  if (isIpv4(ip)) {
    const ipInt = parseIpv4ToInt(ip);
    if (ipInt === null) return true;
    return inIpv4Cidr(ipInt, '169.254.0.0', 16) || ip === '100.100.100.200' || ip === '0.0.0.0';
  }
  return false;
}

/**
 * Resolves A and AAAA DNS records via DNS-over-HTTPS with Node.js dns.lookup fallback
 * (ideal for Vercel Serverless Node.js runtime).
 */
async function resolveHostIpsViaDoH(host: string): Promise<string[]> {
  const queryType = async (type: 'A' | 'AAAA'): Promise<string[]> => {
    try {
      const res = await fetch(
        `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${type}`,
        {
          headers: { Accept: 'application/dns-json' },
          signal: AbortSignal.timeout(2500),
        }
      );
      if (!res.ok) return [];
      const json = (await res.json()) as { Answer?: Array<{ type?: number; data?: string }> };
      return (json.Answer ?? [])
        .filter((a) => (a.type === 1 || a.type === 28) && typeof a.data === 'string')
        .map((a) => a.data as string);
    } catch {
      return [];
    }
  };

  const [v4, v6] = await Promise.all([queryType('A'), queryType('AAAA')]);
  const combined = [...v4, ...v6];
  if (combined.length > 0) return combined;

  // Fallback to native Node.js DNS resolver on Vercel Node runtime
  try {
    const dns = await import('node:dns/promises');
    const records = await dns.lookup(host, { all: true, verbatim: true });
    return records.map((r) => r.address);
  } catch {
    return [];
  }
}

function validateUrlSyntax(
  rawUrl: string,
  opts: { allowLoopback: boolean; requireHttpsInProd: boolean; emptyError: string }
): { ok: true; url: string; parsed: URL; isLoopback: boolean } | { ok: false; error: string } {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return { ok: false, error: opts.emptyError };
  }
  if (trimmed.length > 2048) {
    return { ok: false, error: 'La URL supera la longitud máxima permitida.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'La URL proporcionada no es válida.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'Solo se permiten direcciones HTTP o HTTPS.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: 'No se permiten credenciales incrustadas en la URL.' };
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host || CLOUD_METADATA_HOSTS.has(host) || host.endsWith('.internal')) {
    return { ok: false, error: 'Dirección bloqueada por política de seguridad (SSRF).' };
  }

  const isLoopback = LOOPBACK_HOSTS.has(host) || host.startsWith('127.');
  if (isLoopback && !opts.allowLoopback) {
    return { ok: false, error: 'Acceso a direcciones locales bloqueado por seguridad (SSRF).' };
  }

  if (isIpv4(host) || isIpv6(host)) {
    if (isCloudMetadataIp(host)) {
      return { ok: false, error: 'Dirección bloqueada por política de seguridad (SSRF).' };
    }
    if (!opts.allowLoopback && isPrivateOrReservedIp(host)) {
      return { ok: false, error: 'Dirección de red privada bloqueada por seguridad (SSRF).' };
    }
  }

  if (
    opts.requireHttpsInProd &&
    process.env.NODE_ENV === 'production' &&
    parsed.protocol === 'http:' &&
    !isLoopback
  ) {
    return { ok: false, error: 'En producción el endpoint personalizado debe usar HTTPS.' };
  }

  return { ok: true, url: trimmed, parsed, isLoopback };
}

/**
 * Strict SSRF validator for public web scraping (Agent Mode URL reader).
 * Blocks all private, loopback, link-local, metadata IPs and validates DNS via DoH.
 */
export async function validatePublicScrapeUrl(
  rawUrl: string
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const syntax = validateUrlSyntax(rawUrl, {
    allowLoopback: false,
    requireHttpsInProd: false,
    emptyError: 'URL vacía.',
  });
  if (!syntax.ok) return syntax;

  const host = syntax.parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host.endsWith('.local') || host.endsWith('.localhost')) {
    return { ok: false, error: 'Dominios locales bloqueados por seguridad (SSRF).' };
  }

  if (!isIpv4(host) && !isIpv6(host)) {
    const ips = await resolveHostIpsViaDoH(host);
    for (const ip of ips) {
      if (isPrivateOrReservedIp(ip)) {
        return { ok: false, error: 'El dominio resuelve a una IP privada bloqueada (SSRF).' };
      }
    }
  }

  return { ok: true, url: syntax.url };
}

/**
 * SSRF validator for user-configured custom OpenAI-compatible endpoints (RunPod, vLLM, Ollama).
 * Blocks cloud metadata & private network probing in production unless explicitly opted in.
 */
export async function validateCustomEndpointUrl(
  rawUrl: string
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const allowLocal =
    process.env.NODE_ENV !== 'production' ||
    String(process.env.UNBOUND_ALLOW_LOCAL_CUSTOM_ENDPOINT) === 'true';

  const syntax = validateUrlSyntax(rawUrl, {
    allowLoopback: allowLocal,
    requireHttpsInProd: true,
    emptyError: 'Configura la URL base del Endpoint Personalizado en Ajustes.',
  });
  if (!syntax.ok) return syntax;

  const host = syntax.parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!isIpv4(host) && !isIpv6(host) && !syntax.isLoopback) {
    const ips = await resolveHostIpsViaDoH(host);
    for (const ip of ips) {
      if (isCloudMetadataIp(ip)) {
        return { ok: false, error: 'Dirección bloqueada por política de seguridad (SSRF).' };
      }
      if (!allowLocal && isPrivateOrReservedIp(ip)) {
        return { ok: false, error: 'Red privada bloqueada en producción por seguridad (SSRF).' };
      }
    }
  }

  return { ok: true, url: syntax.url };
}

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

/**
 * Reads and parses a JSON request body while strictly enforcing a maximum byte limit.
 * Uses standard TextEncoder so it works identically on Cloudflare Workers and Node.js.
 */
export async function readJsonBodyWithLimit<T>(
  req: Request,
  maxBytes: number
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const contentLength = req.headers.get('content-length');
  if (contentLength) {
    const parsedLen = Number(contentLength);
    if (Number.isFinite(parsedLen) && parsedLen > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: 'El tamaño de la petición supera el límite permitido.',
      };
    }
  }

  try {
    const text = await req.text();
    if (textEncoder.encode(text).byteLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: 'El tamaño de la petición supera el límite permitido.',
      };
    }
    const data = JSON.parse(text) as T;
    if (!data || typeof data !== 'object') {
      return { ok: false, status: 400, error: 'Cuerpo JSON inválido.' };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, status: 400, error: 'Cuerpo JSON inválido.' };
  }
}

/**
 * Redacts potential API keys or bearer tokens from upstream error strings before returning to client.
 */
export function sanitizeUpstreamError(raw: string, maxLen = 240): string {
  return raw
    .replace(/Bearer\s+[A-Za-z0-9._\-+/=]+/gi, 'Bearer [REDACTED]')
    .replace(/\b(sk-[A-Za-z0-9_\-]{8,}|venice-[A-Za-z0-9_\-]{8,})\b/gi, '[REDACTED_KEY]')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Validates that an image payload is a safe raster data URL (rejects SVG/scripts/remote URLs).
 */
export function isSafeImageDataUrl(value: unknown, maxBytes = 4 * 1024 * 1024): value is string {
  if (typeof value !== 'string') return false;
  if (value.length > maxBytes) return false;
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(value);
}

/**
 * Pure Web Standard ArrayBuffer -> Base64 encoder (no Node.js Buffer dependency).
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}
