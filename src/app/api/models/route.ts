import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/api-guard';
import {
  ALL_MODELS,
  inferMakerFromId,
  type AIModel,
  type ModelModality,
} from '@/shared/models';

export const runtime = 'nodejs';

function formatContext(tokens?: number): string | undefined {
  if (!tokens || tokens <= 0) return undefined;
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(tokens % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  return `${Math.round(tokens / 1000)}K`;
}

let cachedOpenRouterFree: { models: AIModel[]; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000;

interface OpenRouterRawModel {
  id: string;
  name?: string;
  context_length?: number;
  pricing?: { prompt?: string; completion?: string };
  architecture?: { modality?: string };
}

async function fetchLiveOpenRouterFreeModels(): Promise<AIModel[]> {
  if (cachedOpenRouterFree && Date.now() - cachedOpenRouterFree.fetchedAt < CACHE_TTL_MS) {
    return cachedOpenRouterFree.models;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch('https://openrouter.ai/api/v1/models', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeout);
    if (!res.ok) return [];

    const json = (await res.json()) as { data?: OpenRouterRawModel[] };
    const rawList = Array.isArray(json.data) ? json.data : [];

    const freeModels: AIModel[] = [];
    for (const raw of rawList) {
      if (raw.id.startsWith('~')) continue;
      const isFree =
        raw.id.endsWith(':free') ||
        raw.id === 'openrouter/free' ||
        (raw.pricing?.prompt === '0' && raw.pricing?.completion === '0');
      if (!isFree) continue;

      const archMod = (raw.architecture?.modality || 'text->text').toLowerCase();
      const modality: ModelModality = archMod.endsWith('audio') ? 'audio' : 'text';
      const ctx = formatContext(raw.context_length);

      freeModels.push({
        id: `openrouter:${modality}:${raw.id}`,
        apiModelId: raw.id,
        name: (raw.name || raw.id).replace(/\s*\(free\)\s*$/i, ''),
        provider: 'openrouter',
        maker: inferMakerFromId(raw.id),
        modality,
        tier: 'all_users',
        isFree: true,
        openrouterModelId: raw.id,
        censorship: /uncensored|dolphin|abliterated|heretic/i.test(raw.id)
          ? 'uncensored'
          : 'aligned',
        privacy: 'anonymized',
        supportsVision: archMod.includes('image'),
        supportsReasoning: /reasoning|think|r1|ultra/i.test(raw.id),
        contextWindow: ctx,
        pricing: '$0',
        description: `OpenRouter Gratis ($0) · ${ctx ? `Contexto ${ctx} · ` : ''}${archMod} (${raw.id})`,
        badge: 'Gratis',
      });
    }

    cachedOpenRouterFree = { models: freeModels, fetchedAt: Date.now() };
    return freeModels;
  } catch {
    return [];
  }
}

export async function GET(req: Request) {
  const guard = guardApiRequest(req, 'general');
  if (!guard.ok) return guard.response;

  const liveOpenRouterFree = await fetchLiveOpenRouterFreeModels();

  // Preserve the exact curated Venice roster + Demo + Pollinations + Custom + static OpenRouter models,
  // and append any additional live OpenRouter :free models not already in ALL_MODELS.
  const existingIds = new Set(ALL_MODELS.map((m) => m.id));
  const extraOpenRouterFree = liveOpenRouterFree.filter((m) => !existingIds.has(m.id));

  // Insert extra OpenRouter :free models right after the static OpenRouter models
  const combined: AIModel[] = [];
  let insertedExtra = false;
  for (const m of ALL_MODELS) {
    combined.push(m);
    if (!insertedExtra && m.id === 'openrouter:text:cognitivecomputations/dolphin-mistral-24b-venice-edition') {
      combined.push(...extraOpenRouterFree);
      insertedExtra = true;
    }
  }
  if (!insertedExtra) {
    combined.push(...extraOpenRouterFree);
  }

  return NextResponse.json({
    models: combined,
    counts: {
      text: combined.filter((m) => m.modality === 'text').length,
      image: combined.filter((m) => m.modality === 'image').length,
      video: combined.filter((m) => m.modality === 'video').length,
      audio: combined.filter((m) => m.modality === 'audio').length,
      venice: combined.filter((m) => m.provider === 'venice').length,
      openRouterCompatible: combined.filter((m) => Boolean(m.openrouterModelId)).length,
      openRouterFree: combined.filter((m) => m.provider === 'openrouter' && m.isFree).length,
    },
  });
}
