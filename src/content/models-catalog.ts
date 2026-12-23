import { ALL_MODELS, type AIModel, type ModelModality, type ProviderId } from '@/shared/models';

export interface PublicModelItem {
  id: string;
  name: string;
  provider: ProviderId;
  providerLabel: string;
  modality: ModelModality;
  modalityLabel: string;
  accessLabel: 'Gratis' | 'Requiere tu API key';
  isFree: boolean;
  pricingLabel: string;
  contextWindow: string;
  policyLabel: 'Moderación estándar' | 'Moderación mínima del proveedor';
  capabilities: string[];
  description: string;
}

const PROVIDER_LABELS: Record<ProviderId, string> = {
  demo: 'Integrado en UnboundAI',
  openrouter: 'OpenRouter',
  venice: 'Venice',
  pollinations: 'Pollinations',
  custom: 'Servidor propio (RunPod / Ollama)',
};

const MODALITY_LABELS: Record<ModelModality, string> = {
  text: 'Texto y chat',
  image: 'Imagen',
  video: 'Video',
  audio: 'Audio',
  rag: 'RAG y Embeddings',
};

/**
 * Excludes specialized adult or marketing-sensitive model identifiers from the public
 * catalog page so public pages stay aligned with the corporate positioning.
 * Users connecting their own API key can still access the full catalog offered by their provider.
 */
const PUBLIC_EXCLUSION_PATTERN = /lustify|abliterat|heretic|uncensored|role-play|dolphin/i;

function sanitizePublicDescription(model: AIModel): string {
  if (model.id === 'demo-unbound') {
    return 'Modo de prueba interactivo en tiempo real con modo agente, búsqueda web y generación de imágenes.';
  }
  if (model.id === 'custom-openai') {
    return 'Conecta tu propio servidor compatible con la API de OpenAI, como RunPod u Ollama.';
  }
  if (model.id === 'local-browser-tts') {
    return 'Síntesis y dictado de voz ejecutados en tu navegador sin enviar audio a servidores externos.';
  }
  if (model.isFree && model.provider === 'pollinations' && model.modality === 'image') {
    return 'Generación rápida de imágenes disponible sin configurar clave de API.';
  }
  if (model.isFree && model.provider === 'pollinations' && model.modality === 'video') {
    return 'Previsualización de fotogramas de video disponible sin configurar clave de API.';
  }
  if (model.isFree && model.provider === 'openrouter' && model.modality === 'rag') {
    return model.subType === 'rerank'
      ? 'Modelo de reordenamiento semántico para RAG (/api/v1/rerank) disponible sin costo en OpenRouter.'
      : 'Modelo de embeddings vectoriales para búsqueda semántica y RAG (/api/v1/embeddings) disponible sin costo en OpenRouter.';
  }
  if (model.isFree && model.provider === 'openrouter') {
    return 'Modelo disponible sin costo de consumo a través de una cuenta gratuita de OpenRouter.';
  }

  const modalityText = MODALITY_LABELS[model.modality].toLowerCase();
  return `Modelo de ${modalityText} accesible mediante tu clave de API en ${PROVIDER_LABELS[model.provider]}.`;
}

function buildCapabilities(model: AIModel): string[] {
  const caps: string[] = [];
  if (model.supportsReasoning) caps.push('Razonamiento');
  if (model.supportsVision) caps.push('Visión');
  if (model.supportsCode) caps.push('Código');
  if (model.subType === 'generation') caps.push('Generación');
  if (model.subType === 'edit') caps.push('Edición');
  if (model.subType === 'upscale') caps.push('Ampliación');
  if (model.subType === 'text-to-video') caps.push('Texto a video');
  if (model.subType === 'image-to-video') caps.push('Imagen a video');
  if (model.subType === 'reference-to-video') caps.push('Referencia a video');
  if (model.subType === 'video-to-video') caps.push('Video a video');
  if (model.subType === 'tts') caps.push('Texto a voz');
  if (model.subType === 'transcription') caps.push('Voz a texto');
  if (model.subType === 'music') caps.push('Música');
  if (model.subType === 'sfx') caps.push('Efectos de sonido');
  if (model.subType === 'embeddings') caps.push('Embeddings');
  if (model.subType === 'rerank') caps.push('Rerank');
  return caps;
}

export const PUBLIC_MODELS: PublicModelItem[] = ALL_MODELS.filter(
  (m) => !PUBLIC_EXCLUSION_PATTERN.test(`${m.id} ${m.name} ${m.apiModelId}`)
).map((m) => ({
  id: m.id,
  name: m.name.replace(/\s*\(Gratis\)/i, '').trim(),
  provider: m.provider,
  providerLabel: PROVIDER_LABELS[m.provider],
  modality: m.modality,
  modalityLabel: MODALITY_LABELS[m.modality],
  accessLabel: m.isFree ? 'Gratis' : 'Requiere tu API key',
  isFree: Boolean(m.isFree),
  pricingLabel: m.isFree ? 'Gratis ($0)' : m.pricing ? `${m.pricing} (tarifa del proveedor)` : 'Según proveedor',
  contextWindow: m.contextWindow ?? 'Según proveedor',
  policyLabel:
    m.censorship === 'uncensored'
      ? 'Moderación mínima del proveedor'
      : 'Moderación estándar',
  capabilities: buildCapabilities(m),
  description: sanitizePublicDescription(m),
}));

export const PUBLIC_CATALOG_STATS = {
  total: PUBLIC_MODELS.length,
  free: PUBLIC_MODELS.filter((m) => m.isFree).length,
  byModality: {
    text: PUBLIC_MODELS.filter((m) => m.modality === 'text').length,
    image: PUBLIC_MODELS.filter((m) => m.modality === 'image').length,
    video: PUBLIC_MODELS.filter((m) => m.modality === 'video').length,
    audio: PUBLIC_MODELS.filter((m) => m.modality === 'audio').length,
    rag: PUBLIC_MODELS.filter((m) => m.modality === 'rag').length,
  },
} as const;
