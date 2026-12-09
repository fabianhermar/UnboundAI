import { NextResponse } from 'next/server';
import { resolveModel } from '@/shared/models';
import {
  clampNumber,
  isSafeImageDataUrl,
  readJsonBodyWithLimit,
  sanitizeUpstreamError,
} from '@/lib/security';
import { guardApiRequest } from '@/lib/api-guard';
import { fetchPollinationsImage } from '@/lib/pollinations';

export const runtime = 'nodejs';
export const maxDuration = 60;

interface ImageRequestBody {
  modelId?: string;
  prompt?: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  steps?: number;
  seed?: number;
  safeMode?: boolean;
  qualityProfile?: 'quality' | 'speed' | 'cost';
  referenceImageDataUrl?: string;
  referenceStrength?: number;
  keys?: {
    venice?: string;
  };
}

export async function POST(req: Request) {
  const guard = guardApiRequest(req, 'images');
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBodyWithLimit<ImageRequestBody>(req, 5 * 1024 * 1024);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }
  const body = parsed.data;

  if (body.referenceImageDataUrl !== undefined && !isSafeImageDataUrl(body.referenceImageDataUrl)) {
    return NextResponse.json(
      { error: 'La imagen de referencia debe ser un archivo PNG, JPG, WEBP o GIF válido (máx. 4 MB).' },
      { status: 400 }
    );
  }
  const referenceStrength = clampNumber(body.referenceStrength, 0.1, 1, 0.65);

  const model = body.modelId ? resolveModel(body.modelId, 'image') : undefined;
  if (!model) {
    return NextResponse.json({ error: 'Modelo de imagen no encontrado.' }, { status: 400 });
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 2000) : '';
  if (!prompt) {
    return NextResponse.json({ error: 'Escribe un prompt para generar la imagen.' }, { status: 400 });
  }

  const qualityProfile =
    body.qualityProfile === 'quality' || body.qualityProfile === 'cost'
      ? body.qualityProfile
      : 'speed';
  const defaultStepsByProfile =
    qualityProfile === 'quality' ? 38 : qualityProfile === 'cost' ? 12 : 20;
  const cfgScaleByProfile =
    qualityProfile === 'quality' ? 7.5 : qualityProfile === 'cost' ? 5.0 : 6.2;

  const width = clampNumber(body.width, 256, 1536, 1024);
  const height = clampNumber(body.height, 256, 1536, 1024);
  const steps = clampNumber(body.steps, 8, 50, defaultStepsByProfile);
  const seed =
    typeof body.seed === 'number' && Number.isFinite(body.seed)
      ? Math.abs(Math.floor(body.seed))
      : Math.floor(Math.random() * 1_000_000_000);

  const safeMode = Boolean(body.safeMode);

  // 1. Free provider: Pollinations.ai (with automatic retry & fallback across turbo/flux/sana)
  if (model.provider === 'pollinations') {
    const result = await fetchPollinationsImage({
      prompt,
      model: model.apiModelId,
      width,
      height,
      seed,
      safeMode,
      enhance: qualityProfile === 'quality',
      timeoutMs: qualityProfile === 'quality' ? 30_000 : 22_000,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 502 });
    }

    return NextResponse.json(
      {
        imageDataUrl: result.imageDataUrl,
        seed,
        modelId: model.id,
        resolvedModel: result.usedModel,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0', ...guard.headers } }
    );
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
      // If a reference image is provided, call Venice Image Edit endpoint when supported,
      // otherwise pass image context cleanly to Venice Image Generate.
      const useEditEndpoint = Boolean(body.referenceImageDataUrl) && model.subType === 'edit';
      const veniceUrl = useEditEndpoint
        ? 'https://api.venice.ai/api/v1/image/edit'
        : 'https://api.venice.ai/api/v1/image/generate';

      const venicePayload = useEditEndpoint
        ? {
            model: model.apiModelId,
            prompt,
            image: body.referenceImageDataUrl,
            safe_mode: safeMode,
          }
        : {
            model: model.apiModelId,
            prompt,
            negative_prompt:
              typeof body.negativePrompt === 'string' ? body.negativePrompt.slice(0, 1000) : '',
            width,
            height,
            steps,
            cfg_scale: cfgScaleByProfile,
            seed,
            safe_mode: safeMode,
            hide_watermark: true,
            ...(body.referenceImageDataUrl
              ? {
                  image: body.referenceImageDataUrl,
                  strength: referenceStrength,
                }
              : {}),
          };

      const res = await fetch(veniceUrl, {
        method: 'POST',
        signal: AbortSignal.timeout(45_000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(venicePayload),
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
