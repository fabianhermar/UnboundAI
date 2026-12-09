import { arrayBufferToBase64 } from './security';

const MAX_IMAGE_RESPONSE_BYTES = 12 * 1024 * 1024; // 12 MB cap

export interface PollinationsImageOptions {
  prompt: string;
  model: string;
  width: number;
  height: number;
  seed: number;
  safeMode?: boolean;
  enhance?: boolean;
  timeoutMs?: number;
}

export interface PollinationsImageResult {
  ok: true;
  imageDataUrl: string;
  usedModel: string;
}

export interface PollinationsImageError {
  ok: false;
  status: number;
  error: string;
}

function buildCandidateModels(requested: string): Array<string | null> {
  const normalized = requested.trim().toLowerCase();
  const ordered: Array<string | null> = [normalized];
  for (const fallback of ['flux', 'sana', null]) {
    if (!ordered.includes(fallback)) {
      ordered.push(fallback);
    }
  }
  return ordered;
}

/**
 * Resilient Pollinations image generator with automatic model fallback & retry
 * for transient 402/403/500/502/503 responses (common on the free SDXL Turbo pool).
 */
export async function fetchPollinationsImage(
  opts: PollinationsImageOptions
): Promise<PollinationsImageResult | PollinationsImageError> {
  const encodedPrompt = encodeURIComponent(opts.prompt.slice(0, 1500));
  const candidates = buildCandidateModels(opts.model);
  const timeoutMs = opts.timeoutMs ?? 20_000;

  let lastStatus = 502;

  for (const candidate of candidates) {
    const params = new URLSearchParams({
      width: String(opts.width),
      height: String(opts.height),
      seed: String(opts.seed),
      nologo: 'true',
      safe: opts.safeMode ? 'true' : 'false',
    });
    if (opts.enhance) {
      params.set('enhance', 'true');
    }
    if (candidate) {
      params.set('model', candidate);
    }

    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?${params.toString()}`;

    // Up to 2 attempts on transient 503/502/429 before moving to next fallback model
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, {
          signal: AbortSignal.timeout(timeoutMs),
          headers: {
            Accept: 'image/jpeg, image/png, image/webp, image/*;q=0.8',
          },
        });

        lastStatus = res.status;

        if (!res.ok) {
          const isRetryable = res.status === 503 || res.status === 502 || res.status === 429;
          if (isRetryable && attempt === 0) {
            await new Promise((r) => setTimeout(r, 650));
            continue;
          }
          // Try next fallback model on 402/403/500/502/503
          break;
        }

        const contentType = (res.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
        if (!contentType.startsWith('image/') || contentType === 'image/svg+xml') {
          break;
        }

        const arrayBuffer = await res.arrayBuffer();
        if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > MAX_IMAGE_RESPONSE_BYTES) {
          break;
        }

        const base64 = arrayBufferToBase64(arrayBuffer);
        return {
          ok: true,
          imageDataUrl: `data:${contentType};base64,${base64}`,
          usedModel: candidate ?? 'default',
        };
      } catch {
        lastStatus = 504;
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 500));
          continue;
        }
        break;
      }
    }
  }

  return {
    ok: false,
    status: lastStatus,
    error: `El generador gratuito está saturado en este momento (HTTP ${lastStatus}). Reintenta en unos segundos o conecta tu API Key de Venice en Ajustes (⚙️).`,
  };
}
