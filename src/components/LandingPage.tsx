'use client';

import { addTransitionType, startTransition, useState, ViewTransition, type ComponentProps } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';

function Link({ href, transitionTypes, ...props }: ComponentProps<typeof NextLink>) {
  const isForwardRoute =
    typeof href === 'string' && (href.startsWith('/chat') || href.startsWith('/brand'));
  return (
    <NextLink
      href={href}
      transitionTypes={transitionTypes ?? (isForwardRoute ? ['nav-forward'] : undefined)}
      {...props}
    />
  );
}
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Terminal,
  Lock,
  EyeOff,
  Sparkles,
  Globe,
  Code2,
  ZoomIn,
  Shield,
  Send,
  Flame,
  Layers,
  Cpu,
  Wand2,
  MessageSquare,
  Image as ImageIcon,
  Film,
  Volume2,
} from 'lucide-react';
import { UnboundLogo } from './UnboundLogo';
import { HeroVideoBackground } from './HeroVideoBackground';

type WorkbenchTab = 'image' | 'research' | 'artifact';
type ModalityTab = 'text' | 'image' | 'video' | 'audio';
type UseCaseKey = 'art' | 'writing' | 'engineering' | 'research';

interface ModelSpecRow {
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

const MARQUEE_ITEMS = [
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

const USE_CASES: Record<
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

const MODEL_MATRIX: ModelSpecRow[] = [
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

const FAQS = [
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

const LAUNCHPAD_CHIPS = [
  'Genera una ciudad futurista de oro y obsidiana al amanecer, 35mm',
  'Crea un diagrama mermaid de una app Next.js con inferencia sin censura',
  'Escribe el monólogo de un arquitecto rebelde en el año 2084',
];

export function LandingPage() {
  const router = useRouter();
  const [workbenchTab, setWorkbenchTab] = useState<WorkbenchTab>('image');
  const [thinkOpen, setThinkOpen] = useState(true);
  const [artifactView, setArtifactView] = useState<'preview' | 'code'>('preview');
  const [studioSafePreview, setStudioSafePreview] = useState(false);
  const [studioZoom, setStudioZoom] = useState(false);
  const [activeUseCase, setActiveUseCase] = useState<UseCaseKey>('art');
  const [modalityTab, setModalityTab] = useState<ModalityTab>('text');
  const [onlyFreeModels, setOnlyFreeModels] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>('01');
  const [launchpadPrompt, setLaunchpadPrompt] = useState('');
  const [activePrivacyNode, setActivePrivacyNode] = useState<'client' | 'gateway' | 'inference'>('gateway');
  const [privacyIncognito, setPrivacyIncognito] = useState(false);

  const filteredModels = MODEL_MATRIX.filter(
    (m) => m.modality === modalityTab && (!onlyFreeModels || m.isFree)
  );
  const currentUseCase = USE_CASES[activeUseCase];

  function handleLaunchpadSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = launchpadPrompt.trim();
    const target = q ? `/chat?prompt=${encodeURIComponent(q)}` : '/chat';
    startTransition(() => {
      addTransitionType('nav-forward');
      router.push(target);
    });
  }

  return (
    <div className="relative min-h-screen bg-[#050507] text-[#F5F2EB] selection:bg-[#D6B47C]/35 selection:text-[#FAF0DA]">
      {/* Tactile Editorial Film Grain */}
      <div className="editorial-grain pointer-events-none fixed inset-0 z-50" />

      {/* Top Architectural Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#D6B47C]/15 bg-[#050507]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between border-x border-white/[0.05] px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <ViewTransition name="unbound-brand" share="morph" default="none">
              <UnboundLogo size={28} />
            </ViewTransition>
            <span className="font-display text-[19px] font-semibold tracking-[-0.02em] text-[#F5F2EB]">
              Unbound<span className="unbound-gold-text">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400 md:flex">
            <a href="#workbench" className="transition hover:text-[#FAF0DA]">
              01 · Agente
            </a>
            <a href="#studio" className="transition hover:text-[#FAF0DA]">
              02 · Studio
            </a>
            <a href="#flujos" className="transition hover:text-[#FAF0DA]">
              03 · Flujos
            </a>
            <a href="#catalogo" className="transition hover:text-[#FAF0DA]">
              04 · Modelos
            </a>
            <a href="#arquitectura" className="transition hover:text-[#FAF0DA]">
              05 · Privacidad
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/chat?tab=images"
              className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-[#DEC08A] transition hover:text-[#FAF0DA] sm:inline-block"
            >
              Studio
            </Link>
            <Link
              href="/chat"
              className="unbound-gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition"
            >
              <span>Abrir Workspace</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* ============================================================
          SECTION 01 · FULL-BLEED HERO + LIVE INTERACTIVE WORKBENCH
      ============================================================ */}
      <section
        id="workbench"
        className="relative w-full overflow-hidden border-b border-[#D6B47C]/20"
      >
        <HeroVideoBackground />
        <div className="editorial-grid pointer-events-none absolute inset-0 opacity-40" />

        <div className="relative z-10 mx-auto max-w-[1320px] border-x border-white/[0.06] px-6 pt-16 pb-20 lg:px-12 lg:pt-24 lg:pb-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left Editorial Column (5 cols) */}
            <div className="lg:col-span-5">
              <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-[#D6B47C]/30 bg-[#7C5C2C]/20 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FAF0DA] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FAF0DA] shadow-[0_0_8px_#FAF0DA]" />
                <span>00 // Zero-Retention · Open-Weight</span>
              </div>

              <h1 className="font-display text-[clamp(3rem,6.2vw,5.1rem)] font-semibold leading-[0.94] tracking-[-0.045em] text-[#F5F2EB]">
                Inteligencia
                <br />
                <span className="unbound-gold-text">sin correa.</span>
              </h1>

              <p className="mt-6 max-w-md text-[15px] leading-[1.68] text-zinc-200/85">
                Un solo espacio privado donde conversas con modelos abliterados, generas imágenes
                directamente dentro del chat y operas un Studio multimodal — con historial 100%
                local en tu navegador.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/chat"
                  className="unbound-gold-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-[13px] font-semibold transition"
                >
                  <span>Entrar al Chat Agéntico</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/chat?tab=images"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DEC08A]/35 bg-[#050507]/60 px-5 py-3 text-[13px] font-medium text-[#FAF0DA] backdrop-blur-md transition hover:border-[#FAF0DA]/60 hover:bg-[#7C5C2C]/25"
                >
                  <span>Explorar Studio</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#DEC08A]" />
                </Link>
              </div>

              {/* Architectural Telemetry Strip */}
              <div className="mt-12 grid grid-cols-3 border-t border-[#D6B47C]/20 pt-6">
                <div>
                  <div className="font-display text-2xl font-semibold tracking-tight text-[#FAF0DA]">
                    0 B
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                    Retenido en servidor
                  </div>
                </div>
                <div className="border-l border-[#D6B47C]/20 pl-4">
                  <div className="font-display text-2xl font-semibold tracking-tight text-[#DEC08A]">
                    150+
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                    Modelos en vivo
                  </div>
                </div>
                <div className="border-l border-[#D6B47C]/20 pl-4">
                  <div className="font-display text-2xl font-semibold tracking-tight text-[#D6B47C]">
                    $0
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                    Demo · FLUX · BYOK
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Live Workbench (7 cols) */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#DEC08A]/25 bg-[#0B0A0D]/90 shadow-[0_40px_120px_rgba(0,0,0,0.85),0_0_60px_rgba(214,180,124,0.12)] backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6B47C]/15 bg-gradient-to-r from-[#17120b] via-[#0d0c0f] to-[#0a0a0d] px-4 py-2.5">
                  <div className="flex items-center gap-1">
                    {(
                      [
                        ['image', '01 · Generador en Chat'],
                        ['research', '02 · Web + <think>'],
                        ['artifact', '03 · Artefacto Vivo'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setWorkbenchTab(key)}
                        className={`rounded-lg px-2.5 py-1.5 font-mono text-[11px] transition ${
                          workbenchTab === key
                            ? 'bg-[#D6B47C]/20 text-[#FAF0DA] ring-1 ring-[#D6B47C]/35'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A] sm:inline">
                    /chat · Agente
                  </span>
                </div>

                {workbenchTab === 'image' && (
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex justify-end">
                      <div className="max-w-md rounded-2xl rounded-tr-sm border border-[#D6B47C]/25 bg-[#7C5C2C]/20 px-4 py-2.5 text-xs leading-relaxed text-[#FAF0DA]">
                        Genera un santuario brutalista de obsidiana emergiendo sobre agua negra con
                        luz dorada interior, 35mm Hasselblad.
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-zinc-400">
                        <span className="inline-flex items-center gap-1 rounded border border-[#D6B47C]/30 bg-[#D6B47C]/15 px-2 py-0.5 text-[#FAF0DA]">
                          <Check className="h-3 w-3 text-[#DEC08A]" /> generate_image
                        </span>
                        <span>FLUX / Lustify · 16:9 · Safe Mode OFF</span>
                      </div>

                      <div className="group relative overflow-hidden rounded-xl border border-[#DEC08A]/20 bg-black">
                        <img
                          src="/showcase/sanctuary.jpg"
                          alt="Santuario brutalista de obsidiana y luz dorada generado para UnboundAI"
                          className="aspect-[16/9] w-full object-cover transition duration-700 group-hover:scale-[1.02]"
                        />
                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4">
                          <div>
                            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
                              Renderizado inline · Sin salir del hilo
                            </div>
                            <div className="mt-0.5 text-xs text-zinc-200">
                              Guardado automáticamente en tu galería IndexedDB
                            </div>
                          </div>
                          <Link
                            href={`/chat?prompt=${encodeURIComponent(
                              'Genera un santuario brutalista de obsidiana emergiendo sobre agua negra con luz dorada interior, 35mm'
                            )}`}
                            className="unbound-gold-btn inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition"
                          >
                            Ejecutar en /chat <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {workbenchTab === 'research' && (
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex justify-end">
                      <div className="max-w-md rounded-2xl rounded-tr-sm border border-[#D6B47C]/25 bg-[#7C5C2C]/20 px-4 py-2.5 text-xs leading-relaxed text-[#FAF0DA]">
                        ¿En qué se diferencia la abliteración del fine-tuning tradicional en modelos
                        open-weight?
                      </div>
                    </div>

                    <div className="space-y-3 rounded-xl border border-[#D6B47C]/15 bg-[#09080B] p-4">
                      <div className="flex flex-wrap gap-2 font-mono text-[10px] text-zinc-400">
                        <span className="inline-flex items-center gap-1 rounded border border-[#D6B47C]/30 bg-[#D6B47C]/15 px-2 py-0.5 text-[#FAF0DA]">
                          <Globe className="h-3 w-3 text-[#DEC08A]" /> web_search (4 fuentes)
                        </span>
                        <span className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-black/50 px-2 py-0.5 text-zinc-300">
                          <Check className="h-3 w-3 text-[#D6B47C]" /> DeepSeek R1 / Heretic
                        </span>
                      </div>

                      <div className="rounded-lg border border-[#D6B47C]/15 bg-[#12100E]">
                        <button
                          type="button"
                          onClick={() => setThinkOpen((v) => !v)}
                          className="flex w-full items-center justify-between px-3 py-2 font-mono text-[11px] text-[#DEC08A] hover:text-[#FAF0DA]"
                        >
                          <span>&lt;think&gt; Cadena de razonamiento (clic para plegar)</span>
                          {thinkOpen ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </button>
                        {thinkOpen && (
                          <div className="border-t border-[#D6B47C]/10 px-3 py-2.5 font-mono text-[11px] leading-relaxed text-zinc-400">
                            1. Separar dirección de rechazo en el espacio residual (ortogonalización
                            de pesos sin reentrenar dataset completo).
                            <br />
                            2. Comparar contra SFT/DPO (ej. Dolphin Mistral 24B): mayor control de
                            estilo, menor degradación de formato.
                          </div>
                        )}
                      </div>

                      <p className="text-xs leading-[1.7] text-zinc-300">
                        La <strong className="text-[#FAF0DA]">abliteración</strong> identifica el
                        vector lineal de rechazo en las activaciones internas y lo proyecta fuera de
                        los pesos <span className="font-mono text-[#DEC08A]">[1]</span>, mientras
                        que el <strong className="text-[#FAF0DA]">fine-tuning sin negativas</strong>{' '}
                        reentrena el estilo conversacional con datasets limpios{' '}
                        <span className="font-mono text-[#DEC08A]">[2]</span>.
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                        <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-zinc-400">
                          <span className="rounded border border-[#D6B47C]/20 bg-[#D6B47C]/5 px-2 py-0.5 text-[#DEC08A]">
                            [1] Orthogonalization &amp; Refusal Direction
                          </span>
                          <span className="rounded border border-[#D6B47C]/20 bg-[#D6B47C]/5 px-2 py-0.5 text-[#DEC08A]">
                            [2] Dolphin 24B Architecture
                          </span>
                        </div>
                        <Link
                          href={`/chat?prompt=${encodeURIComponent(
                            'Explica la diferencia técnica entre abliteración y fine-tuning sin negativas'
                          )}`}
                          className="font-mono text-[11px] text-[#FAF0DA] hover:text-[#D6B47C]"
                        >
                          Probar en /chat ↗
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {workbenchTab === 'artifact' && (
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#DEC08A]">
                        <Code2 className="h-3.5 w-3.5" />
                        Artefacto sandboxed (HTML / SVG / Mermaid)
                      </span>
                      <div className="inline-flex rounded-lg border border-[#D6B47C]/20 bg-black/50 p-0.5 font-mono text-[10px]">
                        <button
                          type="button"
                          onClick={() => setArtifactView('preview')}
                          className={`rounded-md px-2.5 py-1 ${
                            artifactView === 'preview'
                              ? 'bg-[#D6B47C]/25 text-[#FAF0DA]'
                              : 'text-zinc-500 hover:text-zinc-300'
                          }`}
                        >
                          Vista
                        </button>
                        <button
                          type="button"
                          onClick={() => setArtifactView('code')}
                          className={`rounded-md px-2.5 py-1 ${
                            artifactView === 'code'
                              ? 'bg-[#D6B47C]/25 text-[#FAF0DA]'
                              : 'text-zinc-500 hover:text-zinc-300'
                          }`}
                        >
                          Código
                        </button>
                      </div>
                    </div>

                    {artifactView === 'preview' ? (
                      <div className="flex aspect-[16/9] flex-col items-center justify-center rounded-xl border border-[#D6B47C]/15 bg-gradient-to-br from-[#120f0b] via-[#09090c] to-[#050507] p-6">
                        <svg viewBox="0 0 420 150" className="w-full max-w-md">
                          <defs>
                            <linearGradient id="art-line" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#7C5C2C" />
                              <stop offset="50%" stopColor="#DEC08A" />
                              <stop offset="100%" stopColor="#FAF0DA" />
                            </linearGradient>
                          </defs>
                          <rect
                            x="10"
                            y="45"
                            width="110"
                            height="56"
                            rx="10"
                            fill="#141210"
                            stroke="rgba(222,192,138,0.28)"
                          />
                          <text x="65" y="70" textAnchor="middle" fill="#FAF0DA" fontSize="11" fontWeight="600">
                            PROMPT
                          </text>
                          <text x="65" y="86" textAnchor="middle" fill="#9A9DA8" fontSize="9">
                            Agente Local
                          </text>
                          <line
                            x1="120"
                            y1="73"
                            x2="155"
                            y2="73"
                            stroke="url(#art-line)"
                            strokeWidth="1.8"
                            strokeDasharray="4 4"
                            className="animate-flow-dash"
                          />
                          <rect
                            x="155"
                            y="45"
                            width="110"
                            height="56"
                            rx="10"
                            fill="#22190e"
                            stroke="#DEC08A"
                            strokeOpacity="0.7"
                          />
                          <text x="210" y="70" textAnchor="middle" fill="#FAF0DA" fontSize="11" fontWeight="600">
                            ORQUESTADOR
                          </text>
                          <text x="210" y="86" textAnchor="middle" fill="#DEC08A" fontSize="9">
                            Tools Paralelas
                          </text>
                          <line
                            x1="265"
                            y1="73"
                            x2="300"
                            y2="73"
                            stroke="url(#art-line)"
                            strokeWidth="1.8"
                            strokeDasharray="4 4"
                            className="animate-flow-dash"
                          />
                          <rect
                            x="300"
                            y="45"
                            width="110"
                            height="56"
                            rx="10"
                            fill="#141210"
                            stroke="rgba(222,192,138,0.28)"
                          />
                          <text x="355" y="70" textAnchor="middle" fill="#FAF0DA" fontSize="11" fontWeight="600">
                            ARTEFACTO
                          </text>
                          <text x="355" y="86" textAnchor="middle" fill="#9A9DA8" fontSize="9">
                            Iframe Seguro
                          </text>
                        </svg>
                        <p className="mt-3 font-mono text-[10px] text-[#DEC08A]/75">
                          Cualquier bloque html, svg o mermaid incluye botón &ldquo;Vista previa&rdquo; en /chat
                        </p>
                      </div>
                    ) : (
                      <pre className="aspect-[16/9] overflow-auto rounded-xl border border-[#D6B47C]/15 bg-[#07080B] p-4 font-mono text-[11px] leading-relaxed text-[#FAF0DA]/90">
{`graph LR
  A[Prompt del Usuario] --> B{Modo Agente}
  B -->|Intención visual| C[generate_image Inline]
  B -->|URL detectada| D[scrapeUrl Anti-SSRF]
  B -->|Actualidad| E[web_search Privado]
  C & D & E --> F[Streaming SSE → IndexedDB]`}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          LIVE METALLIC MODEL MARQUEE RIBBON
      ============================================================ */}
      <div className="relative overflow-hidden border-b border-[#D6B47C]/20 bg-gradient-to-r from-[#0b0907] via-[#1c150c] to-[#0b0907] py-3.5">
        <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center gap-8">
              <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#DEC08A]">
                {item}
              </span>
              <span className="h-1 w-1 rotate-45 bg-[#7C5C2C]" />
            </div>
          ))}
        </div>
      </div>

      {/* Framed Architectural Rail Container for Sections 02–06 */}
      <div className="mx-auto max-w-[1320px] border-x border-white/[0.06]">
        {/* ============================================================
            SECTION 02 · STUDIO EDITORIAL SPLIT (WARM BRONZE AURA)
        ============================================================ */}
        <section
          id="studio"
          className="relative overflow-hidden border-b border-white/[0.07] px-6 py-20 lg:px-12 lg:py-28"
        >
          {/* Warm Champagne-Bronze Atmospheric Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-32 top-1/4 h-[460px] w-[460px] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle, rgba(214,180,124,0.22) 0%, rgba(124,92,44,0.14) 50%, transparent 75%)',
            }}
          />

          <div className="relative z-10 mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
                02 // Studio Multimodal
              </div>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB] sm:text-5xl">
                Estudio creativo{' '}
                <span className="unbound-gold-text">sin censura artificial.</span>
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-zinc-400">
              Imágenes fotorrealistas, video cinematográfico y voz local — integrados en el mismo
              espacio de trabajo con control explícito de parámetros.
            </p>
          </div>

          <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left Vertical Editorial Portrait Showcase (5 cols) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-gradient-to-br from-[#FAF0DA]/35 via-[#D6B47C]/25 to-[#7C5C2C]/20 p-[1px] shadow-[0_28px_80px_rgba(124,92,44,0.22)]">
                <div className="overflow-hidden rounded-[15px] bg-[#0B0A0D]">
                  <div className="relative aspect-[3/4] overflow-hidden bg-black">
                    <img
                      src="/showcase/muse.jpg"
                      alt="Retrato editorial de estudio en obsidiana y luz dorada para UnboundAI Studio"
                      className={`h-full w-full object-cover transition duration-700 ${
                        studioZoom ? 'scale-125' : 'scale-100'
                      } ${studioSafePreview ? 'blur-md brightness-75' : ''}`}
                    />

                    <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                      <span className="rounded-full border border-[#DEC08A]/35 bg-black/70 px-2.5 py-1 font-mono text-[10px] text-[#FAF0DA] backdrop-blur-md">
                        LUSTIFY V8 · 28 STEPS · SEED 849201
                      </span>
                      <button
                        type="button"
                        onClick={() => setStudioZoom((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#DEC08A]/35 bg-black/70 px-2.5 py-1 font-mono text-[10px] text-[#FAF0DA] backdrop-blur-md hover:bg-[#7C5C2C]/40"
                        title="Simular inspección Upscale 2x"
                      >
                        <ZoomIn className="h-3 w-3 text-[#DEC08A]" />
                        {studioZoom ? '1×' : '2×'}
                      </button>
                    </div>

                    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-[#DEC08A]/25 bg-black/80 px-3 py-2.5 backdrop-blur-md">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#DEC08A]">
                          Control del creador
                        </div>
                        <div className="text-xs font-medium text-[#FAF0DA]">
                          Safe Mode: {studioSafePreview ? 'ON (Filtrado)' : 'OFF (Libre)'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStudioSafePreview((v) => !v)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-semibold transition ${
                          studioSafePreview
                            ? 'border-white/20 bg-white/10 text-zinc-200'
                            : 'unbound-gold-btn border-transparent'
                        }`}
                      >
                        <Shield className="h-3 w-3" />
                        Alternar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Rich Metallic Cards Grid (7 cols) */}
            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {[
                {
                  num: '01',
                  icon: Wand2,
                  title: 'Studio de Imágenes',
                  meta: 'Lustify v8 · Chroma · Flux 3 · FLUX $0',
                  desc: 'Presets 35mm, Cyberpunk, Noir y Óleo. Control manual de Seed, Negative Prompt, variaciones en 1 clic y Upscale 2× local.',
                  href: '/chat?tab=images',
                  cta: 'Abrir Studio',
                },
                {
                  num: '02',
                  icon: Flame,
                  title: 'Video Studio IA',
                  meta: 'MiniMax H3 Chili · Kling · Wan 2.7',
                  desc: 'Generación Texto-a-Video e Imagen-a-Video con fotograma inicial, relación de aspecto y duración personalizada.',
                  href: '/chat?tab=video',
                  cta: 'Abrir Video',
                },
                {
                  num: '03',
                  icon: Layers,
                  title: 'Minds (Personajes)',
                  meta: 'Avatar IA · Saludo · Export JSON',
                  desc: 'Asistentes sin filtros para escritura, rol o ingeniería. Genera su avatar gratis con IA y comparte tus fichas JSON.',
                  href: '/chat?tab=characters',
                  cta: 'Explorar Minds',
                },
                {
                  num: '04',
                  icon: Cpu,
                  title: 'Voz Nativa & Ctrl+K',
                  meta: 'Dictado STT · Narración TTS $0',
                  desc: 'Dicta prompts con tu micrófono, escucha respuestas en audio y navega por todo tu historial y estudios con Ctrl+K.',
                  href: '/chat?tab=audio',
                  cta: 'Abrir Audio',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.num}
                    href={item.href}
                    className="unbound-bronze-card group flex flex-col justify-between rounded-2xl p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[#DEC08A]/50"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FAF0DA]/20 to-[#7C5C2C]/25 text-[#DEC08A] ring-1 ring-[#D6B47C]/30">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="font-mono text-[11px] text-[#D6B47C]/80">{item.num}</span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-[#FAF0DA]">
                        {item.title}
                      </h3>
                      <div className="mt-1 font-mono text-[10px] text-[#D6B47C]">{item.meta}</div>
                      <p className="mt-2.5 text-xs leading-relaxed text-zinc-300/80">{item.desc}</p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] text-[#DEC08A] transition group-hover:text-[#FAF0DA]">
                      <span>{item.cta}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 03 · INTERACTIVE USE CASES SWITCHER (NEW!)
        ============================================================ */}
        <section
          id="flujos"
          className="relative overflow-hidden border-b border-white/[0.07] bg-gradient-to-b from-[#0b0907] via-[#09080a] to-[#050507] px-6 py-20 lg:px-12 lg:py-24"
        >
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
                03 // Flujos de Trabajo
              </div>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB] sm:text-4xl">
                Un entorno que se adapta a lo que construyes.
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(USE_CASES) as UseCaseKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveUseCase(key)}
                  className={`rounded-full px-4 py-2 font-mono text-[11px] font-medium transition ${
                    activeUseCase === key
                      ? 'unbound-gold-btn'
                      : 'border border-[#D6B47C]/20 bg-[#120f0c] text-zinc-300 hover:border-[#DEC08A]/45 hover:text-[#FAF0DA]'
                  }`}
                >
                  {USE_CASES[key].label}
                </button>
              ))}
            </div>
          </div>

          <div className="unbound-bronze-card grid gap-8 rounded-3xl p-6 sm:p-9 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex rounded-full border border-[#DEC08A]/35 bg-[#D6B47C]/15 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#FAF0DA]">
                {currentUseCase.tag}
              </span>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-[#FAF0DA] sm:text-3xl">
                {currentUseCase.title}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-300/85">{currentUseCase.desc}</p>

              <div className="flex flex-wrap gap-2 pt-1">
                {currentUseCase.tools.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg border border-[#D6B47C]/25 bg-black/45 px-3 py-1 font-mono text-[11px] text-[#DEC08A]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#DEC08A]/25 bg-[#070709]/85 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.07] pb-3 font-mono text-[10px]">
                  <span className="text-zinc-500">PERFIL RECOMENDADO</span>
                  <span className="text-[#DEC08A]">{currentUseCase.temp}</span>
                </div>
                <div>
                  <div className="text-[11px] text-zinc-500">Modelo sugerido</div>
                  <div className="mt-0.5 font-display text-base font-semibold text-[#FAF0DA]">
                    {currentUseCase.model}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-xs italic text-zinc-300">
                  &ldquo;{currentUseCase.samplePrompt}&rdquo;
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Link
                    href={`/chat?prompt=${encodeURIComponent(currentUseCase.samplePrompt)}`}
                    className="unbound-gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition"
                  >
                    Probar prompt en /chat <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={currentUseCase.href}
                    className="font-mono text-[11px] text-[#DEC08A] hover:text-[#FAF0DA]"
                  >
                    Ir al módulo ↗
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 04 · MODALITY-SEPARATED MODEL MATRIX (TEXT / IMAGE / VIDEO / AUDIO)
        ============================================================ */}
        <section id="catalogo" className="border-b border-white/[0.07] px-6 py-20 lg:px-12 lg:py-28">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
                04 // Catálogo Separado por Modalidad
              </div>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB] sm:text-5xl">
                Cada modelo en su categoría,{' '}
                <span className="unbound-gold-text">con su costo real.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ['text', 'Solo Texto', MessageSquare],
                  ['image', 'Imagen', ImageIcon],
                  ['video', 'Video', Film],
                  ['audio', 'Audio y Voz', Volume2],
                ] as const
              ).map(([key, label, Icon]) => {
                const count = MODEL_MATRIX.filter(
                  (m) => m.modality === key && (!onlyFreeModels || m.isFree)
                ).length;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setModalityTab(key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[11px] font-medium transition ${
                      modalityTab === key
                        ? 'unbound-gold-btn'
                        : 'border border-white/[0.09] bg-[#0c0b0e] text-zinc-400 hover:border-[#D6B47C]/40 hover:text-[#FAF0DA]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                    <span className="opacity-70">({count})</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setOnlyFreeModels((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-[11px] font-semibold transition ${
                  onlyFreeModels
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/[0.09] bg-transparent text-zinc-400 hover:border-emerald-400/40 hover:text-emerald-300'
                }`}
              >
                <span>Solo Gratis ($0)</span>
              </button>
            </div>
          </div>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-[#D6B47C]/20 bg-gradient-to-b from-[#13100c] via-[#0a0a0e] to-[#08080b]">
            <table className="w-full min-w-[740px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#D6B47C]/15 bg-[#7C5C2C]/10 font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
                  <th className="px-5 py-3.5 font-medium">Modelo</th>
                  <th className="px-5 py-3.5 font-medium">Costo / Acceso</th>
                  <th className="px-5 py-3.5 font-medium">Política</th>
                  <th className="px-5 py-3.5 font-medium">Privacidad</th>
                  <th className="px-5 py-3.5 font-medium">Para qué sirve</th>
                  <th className="px-5 py-3.5 text-right font-medium">Lanzar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {filteredModels.map((row) => (
                  <tr key={row.id} className="transition hover:bg-[#D6B47C]/[0.06]">
                    <td className="px-5 py-4">
                      <div className="font-display text-sm font-semibold text-[#FAF0DA]">
                        {row.name}
                      </div>
                      <div className="font-mono text-[10px] text-zinc-500">{row.id}</div>
                    </td>
                    <td className="px-5 py-4">
                      {row.isFree ? (
                        <span className="inline-flex rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                          {row.costLabel}
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full border border-[#D6B47C]/30 bg-[#7C5C2C]/20 px-2.5 py-0.5 font-mono text-[10px] text-[#DEC08A]">
                          {row.costLabel}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {row.policy === 'Uncensored' ? (
                        <span className="inline-flex items-center gap-1 rounded border border-[#D6B47C]/40 bg-[#D6B47C]/15 px-2 py-0.5 font-mono text-[10px] text-[#FAF0DA]">
                          Uncensored
                        </span>
                      ) : (
                        <span className="inline-flex rounded border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                          Alineado
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono text-[11px] text-zinc-300">
                      {row.privacy}
                    </td>
                    <td className="px-5 py-4 text-zinc-300">{row.spec}</td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={row.href}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[#DEC08A] transition hover:text-[#FAF0DA]"
                      >
                        Probar <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ============================================================
            SECTION 05 · ZERO-RETENTION ARCHITECTURE SCHEMATIC
        ============================================================ */}
        <section
          id="arquitectura"
          className="relative overflow-hidden border-b border-white/[0.07] px-6 py-20 lg:px-12 lg:py-28"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 top-1/3 h-[420px] w-[420px] rounded-full blur-[120px]"
            style={{
              background:
                'radial-gradient(circle, rgba(214,180,124,0.18) 0%, rgba(124,92,44,0.14) 55%, transparent 75%)',
            }}
          />

          <div className="relative z-10 grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
                05 // Arquitectura de Privacidad
              </div>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB] sm:text-4xl">
                Sin bases de datos de prompts. Sin moderadores ocultos.
              </h2>
              <p className="mt-4 text-sm leading-[1.7] text-zinc-400">
                Arquitectura local-first conectada mediante un puente efímero sin memoria. Tus
                conversaciones, personajes y creaciones viven únicamente en tu dispositivo, y puedes
                activar el Modo Incógnito para mantener toda la sesión exclusivamente en RAM.
              </p>

              <div className="mt-8 space-y-3 border-t border-[#D6B47C]/20 pt-6">
                <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-[#D6B47C]/25">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D6B47C]/25 bg-[#D6B47C]/10 text-[#DEC08A]">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-medium text-[#FAF0DA]">
                      Almacenamiento 100% Local
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                      IndexedDB en tu navegador con exportación/importación JSON y borrado total en 1 clic.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-[#D6B47C]/25">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D6B47C]/25 bg-[#D6B47C]/10 text-[#DEC08A]">
                    <Shield className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-medium text-[#FAF0DA]">
                      Puente Efímero Zero-Log
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                      Enrutador stateless que despoja metadatos y cabeceras de rastreo, con filtro anti-SSRF y rate-limit.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-[#D6B47C]/25">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D6B47C]/25 bg-[#D6B47C]/10 text-[#DEC08A]">
                    <EyeOff className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-medium text-[#FAF0DA]">
                      Modo Incógnito &amp; BYOK
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                      Sesiones volátiles en RAM + conexión directa con tus claves (Venice, OpenRouter, RunPod u Ollama).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="unbound-bronze-card rounded-2xl p-5 sm:p-7">
                {/* Top Header + Mode Switcher */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]" />
                    <span>Flujo real de datos · Zero-Retention</span>
                  </div>

                  <div className="inline-flex rounded-full border border-white/[0.1] bg-[#0B0A0E]/90 p-0.5 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => setPrivacyIncognito(false)}
                      className={`rounded-full px-2.5 py-1 transition ${
                        !privacyIncognito
                          ? 'bg-[#D6B47C]/20 text-[#FAF0DA]'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      Local-First
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrivacyIncognito(true)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                        privacyIncognito
                          ? 'bg-[#D6B47C]/25 text-[#FAF0DA]'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      <EyeOff className="h-3 w-3" />
                      Incógnito RAM
                    </button>
                  </div>
                </div>

                {/* 3 Interactive Architecture Nodes */}
                <div className="grid gap-3.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setActivePrivacyNode('client')}
                    className={`group rounded-xl border p-4 text-left transition ${
                      activePrivacyNode === 'client'
                        ? 'border-[#DEC08A]/55 bg-gradient-to-b from-[#2b2011] to-[#120e09] shadow-[0_0_28px_rgba(214,180,124,0.16)]'
                        : 'border-white/[0.09] bg-[#0B0A0E]/90 hover:border-[#D6B47C]/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[10px] ${
                          activePrivacyNode === 'client' ? 'text-[#FAF0DA]' : 'text-[#DEC08A]'
                        }`}
                      >
                        NODO 01
                      </span>
                      <Lock
                        className={`h-3.5 w-3.5 ${
                          activePrivacyNode === 'client' ? 'text-[#FAF0DA]' : 'text-zinc-500'
                        }`}
                      />
                    </div>
                    <div className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                      Tu Dispositivo
                    </div>
                    <div className="mt-1 inline-block rounded border border-[#D6B47C]/25 bg-[#D6B47C]/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#DEC08A]">
                      {privacyIncognito ? 'Solo RAM volátil' : 'IndexedDB local'}
                    </div>
                    <ul
                      className={`mt-3 space-y-1.5 font-mono text-[10px] ${
                        activePrivacyNode === 'client' ? 'text-[#FAF0DA]/85' : 'text-zinc-400'
                      }`}
                    >
                      <li>· {privacyIncognito ? '0 bytes en disco' : 'Historial & Galería local'}</li>
                      <li>· Minds &amp; presets privados</li>
                      <li>· Claves BYOK en cliente</li>
                      <li>· Borrado total en 1 clic</li>
                    </ul>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActivePrivacyNode('gateway')}
                    className={`group rounded-xl border p-4 text-left transition ${
                      activePrivacyNode === 'gateway'
                        ? 'border-[#DEC08A]/55 bg-gradient-to-b from-[#2b2011] to-[#120e09] shadow-[0_0_28px_rgba(214,180,124,0.16)]'
                        : 'border-white/[0.09] bg-[#0B0A0E]/90 hover:border-[#D6B47C]/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[10px] ${
                          activePrivacyNode === 'gateway' ? 'text-[#FAF0DA]' : 'text-[#DEC08A]'
                        }`}
                      >
                        NODO 02
                      </span>
                      <Shield
                        className={`h-3.5 w-3.5 ${
                          activePrivacyNode === 'gateway' ? 'text-[#FAF0DA]' : 'text-zinc-500'
                        }`}
                      />
                    </div>
                    <div className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                      Puente Stateless
                    </div>
                    <div className="mt-1 inline-block rounded border border-[#D6B47C]/25 bg-[#D6B47C]/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#DEC08A]">
                      0 KB log · Sin memoria
                    </div>
                    <ul
                      className={`mt-3 space-y-1.5 font-mono text-[10px] ${
                        activePrivacyNode === 'gateway' ? 'text-[#FAF0DA]/85' : 'text-zinc-400'
                      }`}
                    >
                      <li>· Cero retención en disco</li>
                      <li>· Anonimiza cabeceras HTTP</li>
                      <li>· Rate-limit &amp; Anti-SSRF</li>
                      <li>· Streaming SSE directo</li>
                    </ul>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActivePrivacyNode('inference')}
                    className={`group rounded-xl border p-4 text-left transition ${
                      activePrivacyNode === 'inference'
                        ? 'border-[#DEC08A]/55 bg-gradient-to-b from-[#2b2011] to-[#120e09] shadow-[0_0_28px_rgba(214,180,124,0.16)]'
                        : 'border-white/[0.09] bg-[#0B0A0E]/90 hover:border-[#D6B47C]/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-[10px] ${
                          activePrivacyNode === 'inference' ? 'text-[#FAF0DA]' : 'text-[#DEC08A]'
                        }`}
                      >
                        NODO 03
                      </span>
                      <Cpu
                        className={`h-3.5 w-3.5 ${
                          activePrivacyNode === 'inference' ? 'text-[#FAF0DA]' : 'text-zinc-500'
                        }`}
                      />
                    </div>
                    <div className="mt-1.5 font-display text-base font-semibold text-[#FAF0DA]">
                      Inferencia IA
                    </div>
                    <div className="mt-1 inline-block rounded border border-[#D6B47C]/25 bg-[#D6B47C]/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#DEC08A]">
                      Directo al modelo
                    </div>
                    <ul
                      className={`mt-3 space-y-1.5 font-mono text-[10px] ${
                        activePrivacyNode === 'inference' ? 'text-[#FAF0DA]/85' : 'text-zinc-400'
                      }`}
                    >
                      <li>· Venice Private / E2EE</li>
                      <li>· OpenRouter (:free)</li>
                      <li>· RunPod / vLLM / Ollama</li>
                      <li>· Sin moderador extra</li>
                    </ul>
                  </button>
                </div>

                {/* Animated Data Pipeline */}
                <div className="mt-5">
                  <div className="mb-1 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-500">
                    <span>TLS 1.3 · Petición</span>
                    <span className="text-[#DEC08A]">Sin almacenamiento intermedio</span>
                    <span>Stream SSE · Respuesta</span>
                  </div>
                  <svg viewBox="0 0 600 24" className="w-full">
                    <line
                      x1="24"
                      y1="12"
                      x2="576"
                      y2="12"
                      stroke="rgba(222,192,138,0.18)"
                      strokeWidth="1"
                    />
                    <line
                      x1="24"
                      y1="12"
                      x2="576"
                      y2="12"
                      stroke="#DEC08A"
                      strokeWidth="2"
                      strokeDasharray="6 18"
                      className="animate-flow-dash"
                    />
                    <circle
                      cx="24"
                      cy="12"
                      r={activePrivacyNode === 'client' ? '5' : '3'}
                      fill={activePrivacyNode === 'client' ? '#FAF0DA' : '#D6B47C'}
                    />
                    <circle
                      cx="300"
                      cy="12"
                      r={activePrivacyNode === 'gateway' ? '5' : '3.5'}
                      fill={activePrivacyNode === 'gateway' ? '#FAF0DA' : '#D6B47C'}
                    />
                    <circle
                      cx="576"
                      cy="12"
                      r={activePrivacyNode === 'inference' ? '5' : '3'}
                      fill={activePrivacyNode === 'inference' ? '#FAF0DA' : '#D6B47C'}
                    />
                  </svg>
                </div>

                {/* Live Inspector & Telemetry Strip */}
                <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#09080C]/90 p-3.5">
                  <div className="flex items-start gap-2.5 text-xs text-zinc-300">
                    <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DEC08A]" />
                    <p className="leading-relaxed">
                      {activePrivacyNode === 'client' &&
                        (privacyIncognito
                          ? 'Modo Incógnito activo: tus chats, archivos y contexto residen exclusivamente en memoria RAM. Al cerrar o recargar la pestaña no queda rastro alguno.'
                          : 'Todo tu workspace (chats, galería, Minds y claves BYOK) se guarda solo en el IndexedDB de tu navegador. Nunca se sincroniza ni se sube a servidores propios.')}
                      {activePrivacyNode === 'gateway' &&
                        'Cada petición atraviesa el puente en memoria sin escribir logs ni bases de datos: limpia cabeceras identificables, valida el destino contra SSRF y retransmite el stream en tiempo real.'}
                      {activePrivacyNode === 'inference' &&
                        'Tu prompt llega directo al proveedor que elijas — desde modelos privados con cifrado en Venice hasta tu propia instancia local de Ollama o vLLM — sin capas ocultas de censura.'}
                    </p>
                  </div>

                  <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 font-mono text-[10px]">
                    <div>
                      <div className="text-zinc-500">BASE DE DATOS</div>
                      <div className="mt-0.5 text-[#FAF0DA]">0 KB en servidor</div>
                    </div>
                    <div>
                      <div className="text-zinc-500">PERSISTENCIA</div>
                      <div className="mt-0.5 text-[#FAF0DA]">
                        {privacyIncognito ? 'Solo RAM (efímero)' : 'Solo tu navegador'}
                      </div>
                    </div>
                    <div>
                      <div className="text-zinc-500">TELEMETRÍA</div>
                      <div className="mt-0.5 text-emerald-400">Desactivada</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 06 · NUMBERED EDITORIAL FAQ
        ============================================================ */}
        <section className="border-b border-white/[0.07] px-6 py-20 lg:px-12 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DEC08A]">
                06 // Preguntas
              </div>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-[#F5F2EB]">
                Respuestas claras, sin letra pequeña.
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {FAQS.map((item) => {
                const isOpen = openFaq === item.idx;
                return (
                  <div key={item.idx}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : item.idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:text-white"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-[#DEC08A]">{item.idx}</span>
                        <span className="font-display text-base font-medium text-[#FAF0DA] sm:text-lg">
                          {item.q}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
                          isOpen ? 'rotate-180 text-[#DEC08A]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pl-9 pr-6 text-[13px] leading-[1.7] text-zinc-300/85">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 07 · REDESIGNED 5-COLOR GRADIENT INTERACTIVE LAUNCHPAD
        ============================================================ */}
        <section className="px-6 py-20 lg:px-12 lg:py-24">
          <div className="unbound-launchpad-bg relative overflow-hidden rounded-[28px] border border-[#FAF0DA]/25 p-7 shadow-[0_32px_100px_rgba(124,92,44,0.28)] sm:p-12">
            <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
              {/* Left Value Pitch */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#FAF0DA]/25 bg-black/35 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FAF0DA] backdrop-blur">
                  <Sparkles className="h-3 w-3 text-[#DEC08A]" />
                  <span>Lanzamiento inmediato</span>
                </div>

                <h2 className="mt-5 font-display text-3xl font-semibold leading-[1.04] tracking-[-0.035em] text-[#FAF0DA] sm:text-5xl">
                  Tu estudio privado de IA, listo en 3 segundos.
                </h2>

                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#FAF0DA]/80">
                  Escribe tu primer prompt aquí mismo y entra directo al Chat Agéntico con el
                  generador de imágenes y la búsqueda privada listos para correr.
                </p>

                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] text-[#FAF0DA]/85">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#FAF0DA]" /> Sin registro obligatorio
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#FAF0DA]" /> FLUX &amp; OpenRouter $0
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#FAF0DA]" /> 100% Local-First
                  </span>
                </div>
              </div>

              {/* Right Interactive Prompt Launcher */}
              <div className="lg:col-span-6">
                <form
                  onSubmit={handleLaunchpadSubmit}
                  className="rounded-2xl border border-[#FAF0DA]/20 bg-[#070709]/85 p-4 shadow-2xl backdrop-blur-2xl"
                >
                  <div className="mb-2 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
                    <span>Prompt directo → /chat</span>
                    <span className="text-zinc-500">Enter para lanzar</span>
                  </div>

                  <textarea
                    rows={3}
                    value={launchpadPrompt}
                    onChange={(e) => setLaunchpadPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleLaunchpadSubmit(e);
                      }
                    }}
                    placeholder="Ej: Genera una imagen cinematográfica de un laboratorio en el océano oscuro..."
                    className="w-full resize-none rounded-xl border border-white/[0.08] bg-black/50 p-3 text-sm text-[#FAF0DA] placeholder-zinc-500 focus:border-[#DEC08A]/60 focus:outline-none"
                  />

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {LAUNCHPAD_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setLaunchpadPrompt(chip)}
                        className="rounded-full border border-[#D6B47C]/25 bg-[#D6B47C]/10 px-2.5 py-1 text-[11px] text-[#FAF0DA]/85 transition hover:border-[#FAF0DA]/45 hover:bg-[#D6B47C]/20"
                      >
                        {chip.slice(0, 38)}…
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5">
                    <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-400">
                      <Link href="/chat?tab=images" className="hover:text-[#FAF0DA]">
                        Studio ↗
                      </Link>
                      <Link href="/chat?tab=video" className="hover:text-[#FAF0DA]">
                        Video ↗
                      </Link>
                      <Link href="/chat?tab=characters" className="hover:text-[#FAF0DA]">
                        Minds ↗
                      </Link>
                    </div>

                    <button
                      type="submit"
                      className="unbound-gold-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition"
                    >
                      <span>Lanzar en /chat</span>
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/[0.07] bg-[#050507] px-6 py-10 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <UnboundLogo size={22} />
              <span className="font-display text-sm font-semibold text-[#F5F2EB]">
                Unbound<span className="text-[#D6B47C]">AI</span>
              </span>
              <span className="font-mono text-[11px] text-zinc-600">
                // Local-First · Stateless Proxy
              </span>
            </div>

            <div className="flex flex-wrap gap-6 font-mono text-[11px] uppercase tracking-[0.1em] text-zinc-500">
              <Link href="/chat" className="hover:text-[#FAF0DA]">
                Chat Agéntico
              </Link>
              <Link href="/chat?tab=images" className="hover:text-[#FAF0DA]">
                Studio
              </Link>
              <Link href="/chat?tab=video" className="hover:text-[#FAF0DA]">
                Video
              </Link>
              <Link href="/chat?tab=audio" className="hover:text-[#FAF0DA]">
                Audio
              </Link>
              <Link href="/chat?tab=characters" className="hover:text-[#FAF0DA]">
                Minds
              </Link>
              <Link href="/brand" className="text-[#DEC08A] hover:text-[#FAF0DA]">
                Kit de Marca
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
