import { NextResponse } from 'next/server';
import { resolveModel } from '@/shared/models';
import {
  arrayBufferToBase64,
  clampNumber,
  readJsonBodyWithLimit,
  sanitizeUpstreamError,
} from '@/lib/security';
import { guardApiRequest } from '@/lib/api-guard';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_IMAGE_RESPONSE_BYTES = 12 * 1024 * 1024; // 12 MB cap

interface ImageRequestBody {
  modelId?: string;
  prompt?: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  steps?: number;
  seed?: number;
  safeMode?: boolean;
  keys?: {
    venice?: string;
  };
}

export async function POST(req: Request) {
  const guard = guardApiRequest(req, 'images');
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBodyWithLimit<ImageRequestBody>(req, 256 * 1024);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }
  const body = parsed.data;

  const model = body.modelId ? resolveModel(body.modelId, 'image') : undefined;
  if (!model) {
    return NextResponse.json({ error: 'Modelo de imagen no encontrado.' }, { status: 400 });
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 2000) : '';
  if (!prompt) {
    return NextResponse.json({ error: 'Escribe un prompt para generar la imagen.' }, { status: 400 });
  }

  const width = clampNumber(body.width, 256, 1536, 1024);
  const height = clampNumber(body.height, 256, 1536, 1024);
  const steps = clampNumber(body.steps, 8, 50, 25);
  const seed =
    typeof body.seed === 'number' && Number.isFinite(body.seed)
      ? Math.abs(Math.floor(body.seed))
      : Math.floor(Math.random() * 1_000_000_000);

  const safeMode = Boolean(body.safeMode);

  // 1. Free provider: Pollinations.ai
  if (model.provider === 'pollinations') {
    const encodedPrompt = encodeURIComponent(prompt);
    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?model=${encodeURIComponent(
      model.apiModelId
    )}&width=${width}&height=${height}&seed=${seed}&nologo=true&safe=${safeMode ? 'true' : 'false'}`;

    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(45_000) });
      if (!res.ok) {
        return NextResponse.json(
          { error: `Error del generador gratuito (${res.status}). Intenta de nuevo.` },
          { status: 502 }
        );
      }

      const contentType = (res.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
      if (!contentType.startsWith('image/') || contentType === 'image/svg+xml') {
        return NextResponse.json(
          { error: 'El generador devolvió un formato de imagen no válido.' },
          { status: 502 }
        );
      }

      const arrayBuffer = await res.arrayBuffer();
      if (arrayBuffer.byteLength > MAX_IMAGE_RESPONSE_BYTES) {
        return NextResponse.json(
          { error: 'La imagen generada supera el límite de tamaño seguro.' },
          { status: 502 }
        );
      }

      const base64 = arrayBufferToBase64(arrayBuffer);

      return NextResponse.json(
        {
          imageDataUrl: `data:${contentType};base64,${base64}`,
          seed,
          modelId: model.id,
        },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    } catch {
      return NextResponse.json(
        { error: 'No se pudo generar la imagen (tiempo de espera agotado o error de red).' },
        { status: 502 }
      );
    }
  }

  // 2. Venice.ai Image API
  if (model.provider === 'venice') {
    const apiKey = body.keys?.venice?.trim() || process.env.VENICE_API_KEY || '';
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Falta tu API Key de Venice. Agrégala en Ajustes (⚙️) o usa FLUX.1 Schnell (Gratis).',
        },
        { status: 401 }
      );
    }

    try {
      const res = await fetch('https://api.venice.ai/api/v1/image/generate', {
        method: 'POST',
        signal: AbortSignal.timeout(45_000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model.apiModelId,
          prompt,
          negative_prompt: typeof body.negativePrompt === 'string' ? body.negativePrompt.slice(0, 1000) : '',
          width,
          height,
          steps,
          seed,
          safe_mode: safeMode,
          hide_watermark: true,
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => 'Error desconocido');
        return NextResponse.json(
          { error: `Error de Venice Image (${res.status}): ${sanitizeUpstreamError(errText, 240)}` },
          { status: 502 }
        );
      }

      const data = (await res.json()) as { images?: string[] };
      const b64 = data.images?.[0];
      if (!b64 || typeof b64 !== 'string') {
        return NextResponse.json({ error: 'Venice no devolvió ninguna imagen.' }, { status: 502 });
      }

      const imageDataUrl = b64.startsWith('data:image/') ? b64 : `data:image/png;base64,${b64}`;
      return NextResponse.json(
        { imageDataUrl, seed, modelId: model.id },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    } catch {
      return NextResponse.json(
        { error: 'Error conectando con Venice Image. Reintenta en unos segundos.' },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({ error: 'Proveedor de imagen no soportado.' }, { status: 400 });
}
