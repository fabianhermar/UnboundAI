/**
 * Static content & catalog data for the UnboundAI Landing Page.
 */

export type WorkbenchTab = 'image' | 'research' | 'artifact';
export type ModalityTab = 'text' | 'image' | 'video' | 'audio';
export type UseCaseKey = 'art' | 'writing' | 'engineering' | 'research';

export interface ModelSpecRow {
  name: string;
  id: string;
  modality: ModalityTab;
  provider: string;
  isFree: boolean;
  costLabel: string;
  policy: 'Uncensored' | 'Alineado';
  privacy: 'Private' | 'Local' | 'Anonymized';
  spec: string;
  href: string;
}

export const MARQUEE_ITEMS = [
  'VENICE UNCENSORED 1.2',
  'LUSTIFY V8',
  'FLUX 3',
  'MINIMAX H3 CHILI',
  'DEEPSEEK R1',
  'DOLPHIN MISTRAL 24B',
  'CHROMA STUDIO',
  'QWEN 4 MAX',
  'GROK IMAGINE 2.0',
  'GLM 4.7 HERETIC',
  'Z-IMAGE TURBO',
  'WAN 2.7 VIDEO',
];

export const USE_CASES: Record<
  UseCaseKey,
  {
    label: string;
    tag: string;
    title: string;
    desc: string;
    model: string;
    temp: string;
    tools: string[];
    samplePrompt: string;
    href: string;
  }
> = {
  art: {
    label: 'Dirección de Arte',
    tag: 'STUDIO + INLINE',
    title: 'Concept art, retratos 35mm y variaciones sin filtros',
    desc: 'Pide escenas directamente en el Chat Agéntico o lleva tus prompts a Studio con presets cinematográficos, Seed fija, Safe Mode OFF y Upscale 2× local.',
    model: 'Lustify v8 / FLUX.1 Schnell',
    temp: 'Safe Mode: OFF · 28 steps',
    tools: ['generate_image', 'Lightbox 2×', 'Variaciones Seed'],
    samplePrompt:
      'Genera un retrato editorial 35mm en obsidiana y luz dorada champán con reflejos de cristal',
    href: '/chat?tab=images',
  },
  writing: {
    label: 'Escritura & Rol',
    tag: 'UNCENSORED 24B',
    title: 'Guiones, narrativa adulta y mundos sin sermones morales',
    desc: 'Usa modelos abliterados y fine-tuneados como Venice Uncensored 1.2 o Dolphin 24B con personajes persistentes (Minds), saludo automático y cero negativas.',
    model: 'Venice Uncensored 1.2 / Dolphin 24B',
    temp: 'Temp 0.85 · Private',
    tools: ['Minds System Prompt', 'Export JSON', 'Modo Incógnito'],
    samplePrompt:
      'Escribe el inicio de un thriller cyberpunk en una estación orbital privada con diálogo afilado',
    href: '/chat?tab=characters',
  },
  engineering: {
    label: 'Ingeniería & Código',
    tag: 'REASONING + ARTEFACTOS',
    title: 'Arquitectura, debugging y vista previa instantánea',
    desc: 'Alterna en un clic a DeepSeek R1, Llama 3.3 70B o Qwen 4 Max. Inspecciona bloques <think> colapsables y previsualiza HTML, SVG o diagramas Mermaid en vivo.',
    model: 'DeepSeek R1 / Qwen 4 Max',
    temp: 'Temp 0.25 · CoT <think>',
    tools: ['Artefacto Sandbox', 'Adjuntar Código', 'Mermaid Live'],
    samplePrompt:
      'Diseña un diagrama mermaid de una arquitectura serverless con Next.js, Redis y workers GPU',
    href: '/chat?model=or-deepseek-r1-free',
  },
  research: {
    label: 'Investigación Privada',
    tag: 'WEB SEARCH + SCRAPE',
    title: 'Búsqueda en vivo y lectura de enlaces sin rastreo',
    desc: 'Pega cualquier URL o pregunta por noticias de hoy. El agente busca de forma privada, extrae el contenido completo con protección anti-SSRF y cita cada fuente.',
    model: 'Agente Multi-Herramienta',
    temp: 'Temp 0.50 · Zero Log',
    tools: ['web_search', 'scrapeUrl Anti-SSRF', 'Citas [1][2]'],
    samplePrompt:
      'Busca las últimas novedades sobre modelos open-weight abliterados y compáralos en una tabla',
    href: '/chat',
  },
};

export const MODEL_MATRIX: ModelSpecRow[] = [
  // --- SOLO TEXTO ---
  {
    name: 'OpenRouter Free Router',
    id: 'openrouter/free',
    modality: 'text',
    provider: 'OpenRouter API',
    isFree: true,
    costLabel: 'Gratis $0 (OpenRouter)',
    policy: 'Alineado',
    privacy: 'Anonymized',
    spec: 'Enrutador automático :free · 200K ctx',
    href: '/chat?model=openrouter:text:openrouter/free',
  },
  {
    name: 'Google Gemma 4 31B',
    id: 'google/gemma-4-31b-it:free',
    modality: 'text',
    provider: 'OpenRouter API',
    isFree: true,
    costLabel: 'Gratis $0 (OpenRouter)',
    policy: 'Alineado',
    privacy: 'Anonymized',
    spec: 'Multimodal (texto+img) · 262K ctx',
    href: '/chat?model=openrouter:text:google/gemma-4-31b-it:free',
  },
  {
    name: 'NVIDIA Nemotron 3 Ultra 550B',
    id: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    modality: 'text',
    provider: 'OpenRouter API',
    isFree: true,
    costLabel: 'Gratis $0 (OpenRouter)',
    policy: 'Alineado',
    privacy: 'Anonymized',
    spec: '550B · 1M contexto · Código & Análisis',
    href: '/chat?model=openrouter:text:nvidia/nemotron-3-ultra-550b-a55b:free',
  },
  {
    name: 'NVIDIA Nemotron 3 Nano Omni Reasoning',
    id: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
    modality: 'text',
    provider: 'OpenRouter API',
    isFree: true,
    costLabel: 'Gratis $0 (OpenRouter)',
    policy: 'Alineado',
    privacy: 'Anonymized',
    spec: 'Razonamiento <think> · 256K ctx',
    href: '/chat?model=openrouter:text:nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
  },
  {
    name: 'Venice Uncensored 1.2',
    id: 'venice-uncensored-1-2',
    modality: 'text',
    provider: 'Venice API',
    isFree: false,
    costLabel: 'Pago (Venice API)',
    policy: 'Uncensored',
    privacy: 'Private',
    spec: 'Mistral 24B sin negativas · 128K ctx',
    href: '/chat?model=venice:text:venice-uncensored-1-2',
  },
  {
    name: 'GLM 4.7 Flash Heretic',
    id: 'olafangensan-glm-4.7-flash-heretic',
    modality: 'text',
    provider: 'Venice API',
    isFree: false,
    costLabel: 'Pago (Venice API)',
    policy: 'Uncensored',
    privacy: 'Private',
    spec: 'Abliterado · 200K ctx',
    href: '/chat?model=venice:text:olafangensan-glm-4.7-flash-heretic',
  },

  // --- IMAGEN ---
  {
    name: 'FLUX.1 Schnell (Gratis)',
    id: 'pollinations-flux',
    modality: 'image',
    provider: 'Integrado (sin key)',
    isFree: true,
    costLabel: 'Gratis $0 (Sin API Key)',
    policy: 'Uncensored',
    privacy: 'Anonymized',
    spec: '1024×1024 · Rápido · Safe Mode OFF',
    href: '/chat?tab=images',
  },
  {
    name: 'SDXL Turbo (Gratis)',
    id: 'pollinations-turbo',
    modality: 'image',
    provider: 'Integrado (sin key)',
    isFree: true,
    costLabel: 'Gratis $0 (Sin API Key)',
    policy: 'Uncensored',
    privacy: 'Anonymized',
    spec: 'Ilustración & foto instantánea',
    href: '/chat?tab=images',
  },
  {
    name: 'Lustify v8 / v7',
    id: 'lustify-v8',
    modality: 'image',
    provider: 'Venice Studio',
    isFree: false,
    costLabel: 'Pago (Venice API)',
    policy: 'Uncensored',
    privacy: 'Private',
    spec: 'Fotorrealismo sin censura · Curado Studio',
    href: '/chat?tab=images',
  },
  {
    name: 'Chroma & Z-Image Turbo',
    id: 'chroma',
    modality: 'image',
    provider: 'Venice Studio',
    isFree: false,
    costLabel: 'Pago (Venice API)',
    policy: 'Uncensored',
    privacy: 'Private',
    spec: 'Destacados Studio · Alta velocidad',
    href: '/chat?tab=images',
  },
  {
    name: 'Flux 3 / Grok Imagine 2.0',
    id: 'flux-3-image',
    modality: 'image',
    provider: 'Venice Studio',
    isFree: false,
    costLabel: 'Pago (Venice API)',
    policy: 'Alineado',
    privacy: 'Private',
    spec: 'Fidelidad editorial y tipografía',
    href: '/chat?tab=images',
  },

  // --- VIDEO ---
  {
    name: 'Storyboard Preview (Gratis)',
    id: 'video-storyboard-free',
    modality: 'video',
    provider: 'Integrado (sin key)',
    isFree: true,
    costLabel: 'Gratis $0 (Sin API Key)',
    policy: 'Uncensored',
    privacy: 'Anonymized',
    spec: 'Fotogramas cinematográficos 16:9 / 9:16',
    href: '/chat?tab=video',
  },
  {
    name: 'MiniMax H3 Max / Chili',
    id: 'minimax-h3-max-text-to-video',
    modality: 'video',
    provider: 'Venice Video',
    isFree: false,
    costLabel: 'Pago (Venice API)',
    policy: 'Uncensored',
    privacy: 'Private',
    spec: 'Texto & Imagen a Video MP4 · 10s',
    href: '/chat?tab=video',
  },
  {
    name: 'Grok Imagine 1.5 Video',
    id: 'grok-imagine-1-5-text-to-video-private',
    modality: 'video',
    provider: 'Venice Video',
    isFree: false,
    costLabel: 'Pago (Venice API)',
    policy: 'Uncensored',
    privacy: 'Private',
    spec: 'Video privado sin retención · 16:9 / 9:16',
    href: '/chat?tab=video',
  },

  // --- AUDIO Y VOZ ---
  {
    name: 'Web Speech STT / TTS Local',
    id: 'browser-speech-local',
    modality: 'audio',
    provider: 'Navegador Local',
    isFree: true,
    costLabel: 'Gratis $0 (100% Local)',
    policy: 'Uncensored',
    privacy: 'Local',
    spec: 'Dictado por micrófono y lectura en voz alta',
    href: '/chat?tab=audio',
  },
  {
    name: 'Google Lyria 3 Pro Preview',
    id: 'google/lyria-3-pro-preview',
    modality: 'audio',
    provider: 'OpenRouter API',
    isFree: true,
    costLabel: 'Gratis $0 (OpenRouter)',
    policy: 'Alineado',
    privacy: 'Anonymized',
    spec: 'Generación de música / audio desde texto',
    href: '/chat?tab=audio',
  },
  {
    name: 'Whisper Large V3 / Parakeet ASR',
    id: 'openai/whisper-large-v3',
    modality: 'audio',
    provider: 'Venice Audio',
    isFree: false,
    costLabel: 'Pago (Venice API)',
    policy: 'Uncensored',
    privacy: 'Private',
    spec: 'Transcripción privada de alta precisión',
    href: '/chat?tab=audio',
  },
];

export const FAQS = [
  {
    idx: '01',
    q: '¿Cómo funciona el generador de imágenes dentro del chat?',
    a: 'En el Modo Agente (/chat) no cambias de herramienta. Escribes en lenguaje natural lo que quieres visualizar; el proxy detecta la intención, despacha la generación en paralelo al motor de imagen y devuelve el resultado renderizado dentro del mismo hilo junto con descarga directa en PNG.',
  },
  {
    idx: '02',
    q: '¿Por qué estos modelos no aplican censura corporativa?',
    a: 'La negativa comercial no viene del modelo base, sino de capas de RLHF y filtros intermedios. UnboundAI enruta modelos open-weight abliterados y fine-tuneados (Dolphin, Venice Uncensored, Heretic, Lustify) sin interponer ningún moderador de entrada ni de salida.',
  },
  {
    idx: '03',
    q: '¿Qué almacena realmente el servidor?',
    a: 'Cero bytes de tus conversaciones. El historial, la galería de imágenes, los personajes y tus claves BYOK viven exclusivamente en IndexedDB dentro de tu navegador. El proxy en Next.js procesa las peticiones en memoria con rate-limiting, cabeceras estrictas y validación anti-SSRF.',
  },
  {
    idx: '04',
    q: '¿Puedo usarlo hoy mismo sin pagar ninguna API?',
    a: 'Sí. El Modo Demo, la generación de imágenes con FLUX.1 Schnell y SDXL Turbo, la búsqueda web privada y el estudio de voz (STT/TTS) funcionan a costo $0. Además puedes pegar una clave gratuita de OpenRouter (:free) o conectar tu propio Ollama / RunPod Serverless.',
  },
  {
    idx: '05',
    q: '¿Qué diferencia hay entre Modo Agente y Chat Clásico?',
    a: 'El Modo Agente orquesta herramientas automáticamente (búsqueda web, lectura de URLs completas, imágenes inline, diagramas Mermaid y artefactos HTML). El Chat Clásico fija un modelo específico para conversaciones directas, código o rol con control total de temperatura y system prompt.',
  },
];

export const LAUNCHPAD_CHIPS = [
  'Genera una ciudad futurista de oro y obsidiana al amanecer, 35mm',
  'Crea un diagrama mermaid de una app Next.js con inferencia sin censura',
  'Escribe el monólogo de un arquitecto rebelde en el año 2084',
];

