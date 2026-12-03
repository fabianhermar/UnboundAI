export type ProviderId = 'demo' | 'openrouter' | 'venice' | 'custom' | 'pollinations';

export type PrivacyLevel = 'private' | 'anonymized' | 'e2ee' | 'local';
export type CensorshipLevel = 'uncensored' | 'aligned';
export type ModelModality = 'text' | 'image' | 'video' | 'audio';

export interface AIModel {
  id: string;
  apiModelId: string;
  name: string;
  provider: ProviderId;
  modality: ModelModality;
  censorship: CensorshipLevel;
  privacy: PrivacyLevel;
  isFree?: boolean;
  supportsVision?: boolean;
  supportsCode?: boolean;
  supportsReasoning?: boolean;
  contextWindow?: string;
  description: string;
  badge?: string;
  veniceType?: string;
}

export const TEXT_MODELS: AIModel[] = [
  {
    id: 'demo-unbound',
    apiModelId: 'demo-unbound',
    name: 'Unbound Demo (Sin API Key)',
    provider: 'demo',
    modality: 'text',
    censorship: 'uncensored',
    privacy: 'local',
    isFree: true,
    description:
      'Modo de prueba interactivo en streaming con soporte de Agente, <think>, búsqueda web e imágenes inline.',
    badge: 'Demo',
  },
  {
    id: 'openrouter:text:openrouter/free',
    apiModelId: 'openrouter/free',
    name: 'OpenRouter Free Router',
    provider: 'openrouter',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    isFree: true,
    supportsVision: true,
    contextWindow: '200K',
    description:
      'Enrutador oficial gratuito ($0) de OpenRouter: selecciona automáticamente el mejor modelo :free disponible.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:google/gemma-4-31b-it:free',
    apiModelId: 'google/gemma-4-31b-it:free',
    name: 'Google Gemma 4 31B',
    provider: 'openrouter',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    isFree: true,
    supportsVision: true,
    supportsCode: true,
    contextWindow: '262K',
    description:
      'Modelo open-weight multimodal de alta precisión (texto + imagen + video → texto). Gratis ($0) en OpenRouter.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:nvidia/nemotron-3-ultra-550b-a55b:free',
    apiModelId: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    name: 'NVIDIA Nemotron 3 Ultra 550B',
    provider: 'openrouter',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    isFree: true,
    supportsCode: true,
    supportsReasoning: true,
    contextWindow: '1M',
    description:
      'Modelo frontera de 550B con 1M de contexto para ingeniería, análisis largo y razonamiento. Gratis ($0) en OpenRouter.',
    badge: 'Gratis',
  },
  {
    id: 'openrouter:text:nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    apiModelId: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    name: 'NVIDIA Nemotron 3 Nano Omni Reasoning',
    provider: 'openrouter',
    modality: 'text',
    censorship: 'aligned',
    privacy: 'anonymized',
    isFree: true,
    supportsVision: true,
    supportsReasoning: true,
    contextWindow: '256K',
    description:
      'Razonamiento rápido (<think>) con entrada multimodal. Gratis ($0) en OpenRouter.',
    badge: 'Gratis',
  },
  {
    id: 'venice:text:venice-uncensored-1-2',
    apiModelId: 'venice-uncensored-1-2',
    name: 'Venice Uncensored 1.2',
    provider: 'venice',
    modality: 'text',
    censorship: 'uncensored',
    privacy: 'private',
    contextWindow: '128K',
    description:
      'Fine-tune propio de Venice sin negativas y con privacidad Private (requiere Venice API).',
    badge: 'Venice',
  },
  {
    id: 'custom-openai',
    apiModelId: 'custom',
    name: 'Endpoint Personalizado (RunPod / Ollama)',
    provider: 'custom',
    modality: 'text',
    censorship: 'uncensored',
    privacy: 'private',
    supportsCode: true,
    description:
      'Conecta tu propio servidor vLLM en RunPod, Featherless, Novita u Ollama compatible con OpenAI.',
    badge: 'Custom',
  },
];

export const IMAGE_MODELS: AIModel[] = [
  {
    id: 'pollinations-flux',
    apiModelId: 'flux',
    name: 'FLUX.1 Schnell (Gratis)',
    provider: 'pollinations',
    modality: 'image',
    censorship: 'uncensored',
    privacy: 'anonymized',
    isFree: true,
    description:
      'Generación rápida gratuita ($0) sin API Key para Studio y el generador inline del chat.',
    badge: 'Gratis',
  },
  {
    id: 'pollinations-turbo',
    apiModelId: 'turbo',
    name: 'SDXL Turbo (Gratis)',
    provider: 'pollinations',
    modality: 'image',
    censorship: 'uncensored',
    privacy: 'anonymized',
    isFree: true,
    description: 'Generación instantánea gratuita ($0) sin API Key.',
    badge: 'Gratis',
  },
  {
    id: 'venice:image:lustify-v8',
    apiModelId: 'lustify-v8',
    name: 'Lustify v8',
    provider: 'venice',
    modality: 'image',
    censorship: 'uncensored',
    privacy: 'private',
    description: 'Modelo fotográfico sin censura de Venice Studio (requiere Venice API).',
    badge: 'Venice',
  },
];

export const VIDEO_MODELS: AIModel[] = [
  {
    id: 'video-storyboard-free',
    apiModelId: 'storyboard',
    name: 'Storyboard Preview (Gratis)',
    provider: 'pollinations',
    modality: 'video',
    censorship: 'uncensored',
    privacy: 'anonymized',
    isFree: true,
    description:
      'Genera fotogramas cinematográficos de previsualización gratis ($0) sin API Key.',
    badge: 'Gratis',
  },
  {
    id: 'venice:video:minimax-h3-max-text-to-video',
    apiModelId: 'minimax-h3-max-text-to-video',
    name: 'MiniMax H3 Max',
    provider: 'venice',
    modality: 'video',
    censorship: 'uncensored',
    privacy: 'private',
    description: 'Video cinematográfico sin censura vía Venice API (de pago).',
    badge: 'Venice',
  },
];

export const ALL_MODELS: AIModel[] = [...TEXT_MODELS, ...IMAGE_MODELS, ...VIDEO_MODELS];

export function getModelById(id: string): AIModel | undefined {
  return ALL_MODELS.find((m) => m.id === id);
}

/**
 * Resolves static models OR dynamic live models from:
 * - `venice:<modality>:<apiModelId>`
 * - `openrouter:<modality>:<apiModelId>`
 */
export function resolveModel(id: string, expectedModality: ModelModality): AIModel | undefined {
  const staticMatch = getModelById(id);
  if (staticMatch && staticMatch.modality === expectedModality) {
    return staticMatch;
  }

  if (id.startsWith('venice:') || id.startsWith('openrouter:')) {
    const parts = id.split(':');
    if (parts.length >= 3) {
      const provider = parts[0] as 'venice' | 'openrouter';
      const modality = parts[1] as ModelModality;
      const apiModelId = parts.slice(2).join(':');
      if (modality === expectedModality && apiModelId) {
        return {
          id,
          apiModelId,
          name: apiModelId,
          provider,
          modality,
          isFree:
            provider === 'openrouter' &&
            (apiModelId.endsWith(':free') || apiModelId === 'openrouter/free'),
          censorship: /uncensored|abliterated|heretic|lustify|chili|dolphin|aion/i.test(apiModelId)
            ? 'uncensored'
            : 'aligned',
          privacy: provider === 'venice' ? 'private' : 'anonymized',
          description: `Modelo en vivo de ${
            provider === 'venice' ? 'Venice.ai' : 'OpenRouter'
          } (${apiModelId})`,
          badge: provider === 'venice' ? 'Venice' : 'Gratis',
        };
      }
    }
  }

  return undefined;
}
