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

const VALID_ASPECT_RATIOS = new Set(['16:9', '9:16', '1:1', '4:3', '21:9'] as const);
type ValidAspectRatio = '16:9' | '9:16' | '1:1' | '4:3' | '21:9';

interface VideoRequestBody {
  modelId?: string;
  prompt?: string;
  aspectRatio?: string;
  durationSeconds?: number;
  qualityProfile?: 'quality' | 'speed' | 'cost';
  referenceImageDataUrl?: string;
  keys?: {
    venice?: string;
  };
}

export async function POST(req: Request) {
  const guard = guardApiRequest(req, 'video');
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBodyWithLimit<VideoRequestBody>(req, 4 * 1024 * 1024);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }
  const body = parsed.data;

  const model = body.modelId ? resolveModel(body.modelId, 'video') : undefined;
  if (!model) {
    return NextResponse.json({ error: 'Modelo de video no encontrado.' }, { status: 400 });
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 1500) : '';
  if (!prompt) {
    return NextResponse.json({ error: 'Escribe un prompt para generar el video.' }, { status: 400 });
  }

  const duration = clampNumber(body.durationSeconds, 3, 10, 5);
  const aspectRatio: ValidAspectRatio = VALID_ASPECT_RATIOS.has(body.aspectRatio as ValidAspectRatio)
    ? (body.aspectRatio as ValidAspectRatio)
    : '16:9';

  if (body.referenceImageDataUrl !== undefined && !isSafeImageDataUrl(body.referenceImageDataUrl)) {
    return NextResponse.json(
      { error: 'La imagen de referencia debe ser un archivo PNG, JPG, WEBP o GIF válido (máx. 4 MB).' },
      { status: 400 }
    );
  }

  const qualityProfile =
    body.qualityProfile === 'quality' || body.qualityProfile === 'cost'
      ? body.qualityProfile
      : 'speed';

  // 1. Free / Preview storyboard mode (generates a high-res animated storyboard keyframe)
  if (model.provider === 'demo' || model.provider === 'pollinations') {
    const baseDims =
      aspectRatio === '9:16'
        ? { w: 720, h: 1280 }
        : aspectRatio === '1:1'
          ? { w: 1024, h: 1024 }
          : aspectRatio === '4:3'
            ? { w: 1024, h: 768 }
            : aspectRatio === '21:9'
              ? { w: 1344, h: 576 }
              : { w: 1280, h: 720 };
    const scale = qualityProfile === 'quality' ? 1.15 : qualityProfile === 'cost' ? 0.75 : 1;
    const dims = {
      w: Math.max(256, Math.min(1536, Math.round((baseDims.w * scale) / 64) * 64)),
      h: Math.max(256, Math.min(1536, Math.round((baseDims.h * scale) / 64) * 64)),
    };
    const seed = Math.floor(Math.random() * 1_000_000_000);
    const result = await fetchPollinationsImage({
      prompt: `${prompt}, cinematic film frame, motion blur, movie still`,
      model: qualityProfile === 'cost' ? 'turbo' : 'flux',
      width: dims.w,
      height: dims.h,
      seed,
      safeMode: false,
      enhance: qualityProfile === 'quality',
      timeoutMs: qualityProfile === 'quality' ? 28_000 : 22_000,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 502 });
    }

    return NextResponse.json(
      {
        kind: 'storyboard',
        posterDataUrl: result.imageDataUrl,
        durationSeconds: duration,
        aspectRatio,
        modelId: model.id,
        notice:
          'Modo Preview Storyboard gratis ($0). Conecta tu Venice API Key en Ajustes para renderizado de video real MP4 (MiniMax H3 Chili / Kling).',
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0', ...guard.headers } }
    );
  }

  // 2. Venice Video API (MiniMax H3 Chili Uncensored, Kling, etc.)
  if (model.provider === 'venice') {
    const apiKey = body.keys?.venice?.trim() || process.env.VENICE_API_KEY || '';
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Falta tu API Key de Venice para video real MP4. Agrégala en Ajustes (⚙️) o usa "Storyboard Preview (Gratis)".',
        },
        { status: 401 }
      );
    }

    try {
      const res = await fetch('https://api.venice.ai/api/v1/video/queue', {
        method: 'POST',
        signal: AbortSignal.timeout(60_000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model.apiModelId,
          prompt,
          aspect_ratio: aspectRatio,
          duration: `${duration}s`,
          ...(body.referenceImageDataUrl ? { image_url: body.referenceImageDataUrl } : {}),
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => 'Error desconocido');
        return NextResponse.json(
          { error: `Error de Venice Video (${res.status}): ${sanitizeUpstreamError(errText, 240)}` },
          { status: 502 }
        );
      }

      const data = (await res.json()) as { video_url?: string; queue_id?: string };
      return NextResponse.json(
        {
          kind: data.video_url ? 'video' : 'queued',
          videoUrl: data.video_url,
          queueId: data.queue_id,
          durationSeconds: duration,
          aspectRatio,
          modelId: model.id,
        },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    } catch {
      return NextResponse.json(
        { error: 'Error conectando con Venice Video. Reintenta en unos segundos.' },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({ error: 'Proveedor de video no soportado.' }, { status: 400 });
}
