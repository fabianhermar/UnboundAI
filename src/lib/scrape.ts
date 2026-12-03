import { validatePublicScrapeUrl } from './security';

export interface ScrapedPage {
  url: string;
  title: string;
  content: string;
}

const MAX_SCRAPE_BYTES = 512 * 1024; // 512 KB cap to prevent memory DoS
const MAX_REDIRECTS = 2;

/**
 * Extracts URLs from a user message (max 2) and fetches clean readable text
 * with strict SSRF protection (DoH DNS + redirect validation), content-type check,
 * byte-size cap, and tight timeout. 100% Web Standard APIs (Cloudflare-compatible).
 */
export function extractUrls(text: string, maxUrls = 2): string[] {
  const matches = text.match(/https?:\/\/[^\s<>)"']+/gi) ?? [];
  const unique: string[] = [];
  for (const raw of matches) {
    const cleaned = raw.replace(/[.,;!?]+$/, '');
    if (!unique.includes(cleaned)) {
      unique.push(cleaned);
    }
    if (unique.length >= maxUrls) break;
  }
  return unique;
}

async function readLimitedText(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) return '';
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      total += value.byteLength;
      if (total > maxBytes) {
        const overflow = total - maxBytes;
        chunks.push(value.subarray(0, value.byteLength - overflow));
        total = maxBytes;
        break;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(combined);
}

export async function scrapeUrl(url: string): Promise<ScrapedPage | null> {
  let currentUrl = url;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    let res: Response | null = null;

    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const check = await validatePublicScrapeUrl(currentUrl);
      if (!check.ok) return null;
      currentUrl = check.url;

      res = await fetch(currentUrl, {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'text/html, text/plain, application/json',
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location || hop === MAX_REDIRECTS) return null;
        try {
          currentUrl = new URL(location, currentUrl).toString();
        } catch {
          return null;
        }
        continue;
      }

      break;
    }

    if (!res || !res.ok) return null;

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isReadable =
      contentType.includes('text/html') ||
      contentType.includes('text/plain') ||
      contentType.includes('application/json') ||
      contentType.includes('application/xml') ||
      contentType.includes('text/markdown');
    if (!isReadable) return null;

    const html = await readLimitedText(res, MAX_SCRAPE_BYTES);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim().slice(0, 180) : currentUrl;

    const cleanText = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 6000);

    if (!cleanText) return null;
    return { url: currentUrl, title, content: cleanText };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
