import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/api-guard';
import {
  ALL_MODELS,
  type AIModel,
  type CensorshipLevel,
  type ModelModality,
  type PrivacyLevel,
} from '@/shared/models';

export const runtime = 'nodejs';

interface VeniceRawModel {
  id: string;
  type?: string;
  model_spec?: {
    name?: string;
    description?: string;
    privacy?: string;
    offline?: boolean;
    availableContextTokens?: number;
    traits?: string[];
    model_sets?: string[];
    capabilities?: {
      supportsVision?: boolean;
      supportsReasoning?: boolean;
      supportsFunctionCalling?: boolean;
      optimizedForCode?: boolean;
    };
  };
}

function formatContext(tokens?: number): string | undefined {
  if (!tokens || tokens <= 0) return undefined;
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(tokens % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  return `${Math.round(tokens / 1000)}K`;
}

function detectCensorship(raw: VeniceRawModel): CensorshipLevel {
  const sets = raw.model_spec?.model_sets ?? [];
  const traits = raw.model_spec?.traits ?? [];
  if (sets.includes('uncensored') || traits.includes('most_uncensored')) {
    return 'uncensored';
  }
  const hay = `${raw.id} ${raw.model_spec?.name ?? ''}`;
  return /uncensored|abliterated|heretic|lustify|chili|dolphin|aion|wai-illustrious|chroma/i.test(
    hay
  )
    ? 'uncensored'
    : 'aligned';
}

function mapPrivacy(rawPrivacy?: string): PrivacyLevel {
  const p = (rawPrivacy || '').toLowerCase();
  if (p.includes('e2ee') || p.includes('tee')) return 'e2ee';
  if (p.includes('anon')) return 'anonymized';
  return 'private';
}

function isCuratedStudioModel(raw: VeniceRawModel): boolean {
  const sets = raw.model_spec?.model_sets ?? [];
  const traits = raw.model_spec?.traits ?? [];
  return (
    sets.includes('venice_recommendations') ||
    sets.includes('featured') ||
    sets.includes('uncensored') ||
    traits.includes('most_uncensored') ||
    traits.includes('default') ||
    traits.includes('highest_quality')
  );
}

function buildDescription(raw: VeniceRawModel, modality: ModelModality): string {
  if (raw.model_spec?.description) {
    return raw.model_spec.description.slice(0, 140);
  }
  const parts: string[] = [];
  if (modality === 'video') parts.push('Video IA');
  else if (modality === 'image') parts.push('Studio Imagen');
  else parts.push('LLM');

  const ctx = formatContext(raw.model_spec?.availableContextTokens);
  if (ctx) parts.push(`Contexto ${ctx}`);
  if (raw.model_spec?.capabilities?.supportsVision) parts.push('Visión');
  if (raw.model_spec?.capabilities?.supportsReasoning) parts.push('Razonamiento');
  if (raw.model_spec?.capabilities?.optimizedForCode) parts.push('Código');

  const sets = raw.model_spec?.model_sets ?? [];
  if (sets.includes('featured')) parts.push('Destacado');

  return `Venice.ai · ${parts.join(' · ')} (${raw.id})`;
}

let cachedVeniceModels: { models: AIModel[]; fetchedAt: number } | null = null;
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
        modality,
        isFree: true,
        censorship: /uncensored|dolphin|abliterated|heretic/i.test(raw.id)
          ? 'uncensored'
          : 'aligned',
        privacy: 'anonymized',
        supportsVision: archMod.includes('image'),
        supportsReasoning: /reasoning|think|r1|ultra/i.test(raw.id),
        contextWindow: ctx,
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

async function fetchCuratedVeniceModels(): Promise<AIModel[]> {
  if (cachedVeniceModels && Date.now() - cachedVeniceModels.fetchedAt < CACHE_TTL_MS) {
    return cachedVeniceModels.models;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const res = await fetch('https://api.venice.ai/api/v1/models?type=all', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeout);

    if (!res.ok) return [];
    const json = (await res.json()) as { data?: VeniceRawModel[] };
    const rawList = Array.isArray(json.data) ? json.data : [];

    const textList: AIModel[] = [];
    const imageList: AIModel[] = [];
    const videoByName = new Map<string, { model: AIModel; score: number }>();

    for (const raw of rawList) {
      if (raw.model_spec?.offline) continue;

      // 1. Text models (all active text models)
      if (raw.type === 'text') {
        textList.push({
          id: `venice:text:${raw.id}`,
          apiModelId: raw.id,
          name: raw.model_spec?.name || raw.id,
          provider: 'venice',
          modality: 'text',
          censorship: detectCensorship(raw),
          privacy: mapPrivacy(raw.model_spec?.privacy),
          supportsVision: Boolean(raw.model_spec?.capabilities?.supportsVision),
          supportsReasoning: Boolean(raw.model_spec?.capabilities?.supportsReasoning),
          supportsCode: Boolean(raw.model_spec?.capabilities?.optimizedForCode),
          contextWindow: formatContext(raw.model_spec?.availableContextTokens),
          description: buildDescription(raw, 'text'),
          badge: 'Venice',
          veniceType: raw.type,
        });
        continue;
      }

      // 2. Curated Studio Image models ONLY (matches venice.ai/studio)
      if (raw.type === 'image' && isCuratedStudioModel(raw)) {
        imageList.push({
          id: `venice:image:${raw.id}`,
          apiModelId: raw.id,
          name: raw.model_spec?.name || raw.id,
          provider: 'venice',
          modality: 'image',
          censorship: detectCensorship(raw),
          privacy: mapPrivacy(raw.model_spec?.privacy),
          description: buildDescription(raw, 'image'),
          badge: raw.model_spec?.model_sets?.includes('featured') ? 'Destacado' : 'Venice',
          veniceType: raw.type,
        });
        continue;
      }

      // 3. Curated Studio Video models (deduplicated by display name, preferring text-to-video)
      if (raw.type === 'video' && isCuratedStudioModel(raw)) {
        const displayName = (raw.model_spec?.name || raw.id).trim();
        const isT2V = raw.id.includes('text-to-video') ? 2 : raw.id.includes('image-to-video') ? 1 : 0;
        const isFeatured = raw.model_spec?.model_sets?.includes('featured') ? 2 : 0;
        const score = isT2V + isFeatured;

        const existing = videoByName.get(displayName);
        if (!existing || score > existing.score) {
          videoByName.set(displayName, {
            score,
            model: {
              id: `venice:video:${raw.id}`,
              apiModelId: raw.id,
              name: displayName,
              provider: 'venice',
              modality: 'video',
              censorship: detectCensorship(raw),
              privacy: mapPrivacy(raw.model_spec?.privacy),
              description: buildDescription(raw, 'video'),
              badge: raw.model_spec?.model_sets?.includes('featured') ? 'Destacado' : 'Venice',
              veniceType: raw.type,
            },
          });
        }
      }
    }

    const sortCurated = (a: AIModel, b: AIModel) => {
      const aUnc = a.censorship === 'uncensored' ? 1 : 0;
      const bUnc = b.censorship === 'uncensored' ? 1 : 0;
      if (bUnc !== aUnc) return bUnc - aUnc;
      const aFeat = a.badge === 'Destacado' ? 1 : 0;
      const bFeat = b.badge === 'Destacado' ? 1 : 0;
      if (bFeat !== aFeat) return bFeat - aFeat;
      const aPriv = a.privacy === 'private' || a.privacy === 'e2ee' ? 1 : 0;
      const bPriv = b.privacy === 'private' || b.privacy === 'e2ee' ? 1 : 0;
      if (bPriv !== aPriv) return bPriv - aPriv;
      return a.name.localeCompare(b.name);
    };

    textList.sort(sortCurated);
    imageList.sort(sortCurated);
    const videoList = Array.from(videoByName.values())
      .map((v) => v.model)
      .sort(sortCurated);

    const mapped = [...textList, ...imageList, ...videoList];
    cachedVeniceModels = { models: mapped, fetchedAt: Date.now() };
    return mapped;
  } catch {
    return [];
  }
}

export async function GET(req: Request) {
  const guard = guardApiRequest(req, 'general');
  if (!guard.ok) return guard.response;

  const [liveVenice, liveOpenRouterFree] = await Promise.all([
    fetchCuratedVeniceModels(),
    fetchLiveOpenRouterFreeModels(),
  ]);

  // Keep Demo, Pollinations, and Custom from static list, then live OpenRouter :free, then live Venice
  const baseStatic = ALL_MODELS.filter(
    (m) => m.provider !== 'venice' && (liveOpenRouterFree.length === 0 || m.provider !== 'openrouter')
  );
  const combined = [
    ...baseStatic,
    ...liveOpenRouterFree,
    ...(liveVenice.length > 0 ? liveVenice : ALL_MODELS.filter((m) => m.provider === 'venice')),
  ];

  return NextResponse.json({
    models: combined,
    counts: {
      text: combined.filter((m) => m.modality === 'text').length,
      image: combined.filter((m) => m.modality === 'image').length,
      video: combined.filter((m) => m.modality === 'video').length,
      audio: combined.filter((m) => m.modality === 'audio').length,
      openRouterFree: liveOpenRouterFree.length,
    },
  });
}
