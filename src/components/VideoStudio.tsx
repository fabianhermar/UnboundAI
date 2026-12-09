'use client';

import { useState, useRef } from 'react';
import {
  Loader2,
  AlertCircle,
  Trash2,
  X,
  Play,
  Download,
  Clapperboard,
  Sparkles,
  Upload,
  Crown,
  Zap,
  Coins,
} from 'lucide-react';
import type { AIModel } from '@/shared/models';
import { db, type AppSettings, type GeneratedVideo } from '@/lib/db';
import { generateVideo, type ImageQualityProfile, type VideoAspectRatio } from '@/lib/api';
import { ModelSelector } from './ModelSelector';

interface VideoStudioProps {
  videoModels: AIModel[];
  videos: GeneratedVideo[];
  settings: AppSettings;
  onOpenSettings: () => void;
}

const VIDEO_RATIOS: Array<{ id: VideoAspectRatio; label: string; desc: string }> = [
  { id: '16:9', label: '16:9', desc: 'Cine / YT' },
  { id: '9:16', label: '9:16', desc: 'Reels' },
  { id: '1:1', label: '1:1', desc: 'Cuadrado' },
  { id: '4:3', label: '4:3', desc: 'Clásico' },
  { id: '21:9', label: '21:9', desc: 'Anamórfico' },
];

const VIDEO_DURATIONS = [3, 5, 8, 10] as const;

const VIDEO_PROFILES: Record<
  ImageQualityProfile,
  {
    label: string;
    desc: string;
    icon: typeof Crown;
    t2vPreferred: string[];
    i2vPreferred: string[];
  }
> = {
  quality: {
    label: 'Calidad',
    desc: 'Máximo detalle',
    icon: Crown,
    t2vPreferred: [
      'venice:video:kling-v4-text-to-video',
      'venice:video:veo3.1-full-text-to-video',
      'venice:video:minimax-h3-max-text-to-video',
      'venice:video:kling-v3-4k-text-to-video',
    ],
    i2vPreferred: [
      'venice:video:kling-v4-image-to-video',
      'venice:video:runway-gen4-5',
      'venice:video:wan-3-0-image-to-video',
    ],
  },
  speed: {
    label: 'Velocidad',
    desc: 'Equilibrado · rápido',
    icon: Zap,
    t2vPreferred: [
      'venice:video:wan-3-0-text-to-video',
      'venice:video:grok-imagine-text-to-video-private',
      'venice:video:wan-2-7-enhanced-text-to-video',
    ],
    i2vPreferred: [
      'venice:video:wan-2.6-flash-image-to-video',
      'venice:video:grok-imagine-image-to-video-private',
      'venice:video:wan-2-7-enhanced-image-to-video',
    ],
  },
  cost: {
    label: 'Coste',
    desc: 'Mínimos créditos',
    icon: Coins,
    t2vPreferred: [
      'venice:video:seedance-2-0-text-to-video-basic',
      'venice:video:seedance-2-5-text-to-video-basic',
    ],
    i2vPreferred: [
      'venice:video:seedance-2-0-image-to-video-basic',
      'venice:video:seedance-2-5-image-to-video-basic',
    ],
  },
};

const CINEMA_STYLES = [
  { id: 'none', label: 'Libre', tag: 'Sin filtro', suffix: '' },
  {
    id: 'cinema-35mm',
    label: 'Cine 35mm',
    tag: 'Anamórfico',
    suffix: ', shot on 35mm anamorphic cinema lens, natural film grain, dramatic lighting, 24fps',
  },
  {
    id: 'drone-aerial',
    label: 'Dron aéreo',
    tag: 'Orbital',
    suffix: ', smooth cinematic aerial drone establishing shot, sweeping camera motion, golden hour',
  },
  {
    id: 'hyperreal',
    label: 'Hiperrealismo',
    tag: '4K RAW',
    suffix: ', ultra-realistic live-action footage, ARRI Alexa 65, true-to-life physics and lighting',
  },
  {
    id: 'real-estate',
    label: 'Bienes raíces',
    tag: 'Recorrido',
    suffix: ', smooth architectural gimbal walkthrough, bright natural daylight, luxury interior staging',
  },
  {
    id: 'commercial',
    label: 'Comercial',
    tag: 'Producto',
    suffix: ', high-end commercial studio macro shot, slow motion 120fps, crisp rim highlights, luxury ad',
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    tag: 'Neón lluvia',
    suffix: ', cyberpunk night city tracking shot, volumetric neon rain, wet reflections, anamorphic flare',
  },
  {
    id: 'noir',
    label: 'Cine Noir',
    tag: 'B&N 1950s',
    suffix: ', black and white film noir cinematography, hard chiaroscuro shadows, atmospheric smoke',
  },
  {
    id: 'anime',
    label: 'Anime',
    tag: 'Película',
    suffix: ', theatrical Japanese anime film animation, fluid sakuga motion, dramatic lighting',
  },
  {
    id: 'cgi-3d',
    label: '3D CGI',
    tag: 'Unreal / Octane',
    suffix: ', photorealistic 3D CGI animation, ray-traced reflections, smooth camera orbit, studio render',
  },
  {
    id: 'timelapse',
    label: 'Time-lapse',
    tag: 'Acelerado',
    suffix: ', crisp architectural time-lapse, sweeping light and clouds, hyper-smooth motion blur',
  },
  {
    id: 'documentary',
    label: 'Documental',
    tag: 'Cámara en mano',
    suffix: ', authentic handheld documentary cinematography, natural ambient light, realistic movement',
  },
] as const;

const DIRECTOR_PROMPTS = [
  'Slow orbital drone shot over an obsidian monolith floating above dark ocean waves at dusk',
  'Close-up tracking shot through rain-slicked neon alleyways, anamorphic gold lens flare',
  'Timelapsed golden light sweeping across a minimalist brutalist concrete hall',
] as const;

export function VideoStudio({ videoModels, videos, settings, onOpenSettings }: VideoStudioProps) {
  const [modelId, setModelId] = useState(videoModels[0]?.id || 'video-storyboard-free');
  const [mode, setMode] = useState<'t2v' | 'i2v'>('t2v');
  const [prompt, setPrompt] = useState('');
  const [qualityProfile, setQualityProfile] = useState<ImageQualityProfile>('speed');
  const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>('16:9');
  const [durationSeconds, setDurationSeconds] = useState(5);
  const [styleId, setStyleId] = useState('none');
  const [refImage, setRefImage] = useState<string | undefined>(undefined);
  const [isDraggingRef, setIsDraggingRef] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const featuredVideo = videos.find((v) => v.id === selectedVideoId) ?? videos[0] ?? null;
  const activeModel = videoModels.find((m) => m.id === modelId);
  const activeProfile = VIDEO_PROFILES[qualityProfile];
  const activeStyle = CINEMA_STYLES.find((s) => s.id === styleId) ?? CINEMA_STYLES[0];

  function loadReferenceFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      setError('Sube una imagen PNG, JPG o WEBP válida (máx. 4 MB).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('El fotograma inicial no debe superar 4 MB.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setRefImage(String(reader.result));
      setMode('i2v');
    };
    reader.readAsDataURL(file);
  }

  function enhanceScenePrompt() {
    const base = prompt.trim();
    if (!base) return;
    if (base.toLowerCase().includes('cinematic') || base.toLowerCase().includes('camera')) return;
    setPrompt(
      `${base}, smooth cinematic camera movement, atmospheric lighting, shallow depth of field, filmic motion`
    );
  }

  function handleSelectQualityProfile(next: ImageQualityProfile, targetMode = mode) {
    setQualityProfile(next);
    const cfg = VIDEO_PROFILES[next];
    const hasVenice = Boolean(settings.veniceKey.trim());
    if (hasVenice) {
      const list = targetMode === 'i2v' ? cfg.i2vPreferred : cfg.t2vPreferred;
      const matched = list.find((id) => videoModels.some((m) => m.id === id));
      if (matched) {
        setModelId(matched);
        return;
      }
    }
    if (videoModels.some((m) => m.id === 'video-storyboard-free')) {
      setModelId('video-storyboard-free');
    }
  }

  async function handleGenerate(e?: React.FormEvent) {
    e?.preventDefault();
    if (!prompt.trim() || isGenerating) return;
    setError(null);
    setIsGenerating(true);
    const finalPrompt = `${prompt.trim()}${activeStyle.suffix}`;

    try {
      const res = await generateVideo({
        modelId,
        prompt: finalPrompt,
        aspectRatio,
        durationSeconds,
        qualityProfile,
        referenceImageDataUrl: refImage,
        settings,
      });

      const id = crypto.randomUUID();
      await db.videos.put({
        id,
        prompt: finalPrompt,
        modelId: res.modelId,
        aspectRatio: res.aspectRatio,
        durationSeconds: res.durationSeconds,
        kind: res.kind,
        posterDataUrl: res.posterDataUrl,
        videoUrl: res.videoUrl,
        notice: res.notice,
        createdAt: Date.now(),
      });
      setSelectedVideoId(id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="animate-tab-enter flex h-full flex-col overflow-hidden bg-[#07070A] text-[#F5F2EB]">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4 sm:px-8">
        <div className="flex items-baseline gap-3.5">
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em]">
            Video Studio
          </h1>
          <span className="text-[14px] text-[#A1A1AA]">
            Texto a video · Imagen a video · {videos.length} {videos.length === 1 ? 'clip' : 'clips'}
          </span>
        </div>
        <ModelSelector models={videoModels} selectedId={modelId} onSelect={setModelId} compact />
      </header>

      {/* Main Split */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        {/* LEFT CONTROLS (Scrollable body + Sticky Renderizar footer always visible) */}
        <form
          onSubmit={handleGenerate}
          className="flex w-full shrink-0 flex-col border-b border-white/[0.08] lg:h-full lg:w-[420px] lg:border-b-0 lg:border-r"
        >
          <div className="flex-1 space-y-6 px-6 py-6 lg:overflow-y-auto">
            {/* Mode Toggle */}
            <div className="flex rounded-[14px] border border-white/[0.1] bg-white/[0.04] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('t2v');
                  handleSelectQualityProfile(qualityProfile, 't2v');
                }}
                className={`flex-1 cursor-pointer rounded-[10px] px-3 py-2.5 text-center text-[14px] transition-colors ${
                  mode === 't2v'
                    ? 'bg-[#DEC08A]/15 font-semibold text-[#FAF0DA]'
                    : 'font-medium text-[#B4B4BC] hover:text-[#F5F2EB]'
                }`}
              >
                Texto a video
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('i2v');
                  handleSelectQualityProfile(qualityProfile, 'i2v');
                }}
                className={`flex-1 cursor-pointer rounded-[10px] px-3 py-2.5 text-center text-[14px] transition-colors ${
                  mode === 'i2v'
                    ? 'bg-[#DEC08A]/15 font-semibold text-[#FAF0DA]'
                    : 'font-medium text-[#B4B4BC] hover:text-[#F5F2EB]'
                }`}
              >
                Imagen a video
              </button>
            </div>

            {/* Scene Prompt */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="vd-prompt"
                  className="font-mono text-[12px] tracking-[0.12em] text-[#DEC08A]"
                >
                  ESCENA
                </label>
                <span className="font-mono text-[11px] text-[#8B8B95]">Ctrl + Enter</span>
              </div>
              <div className="relative rounded-[16px] border border-white/[0.14] bg-[#12141A] focus-within:border-[#DEC08A]/55">
                <textarea
                  id="vd-prompt"
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      void handleGenerate();
                    }
                  }}
                  placeholder="Describe la cámara, el movimiento y la atmósfera de tu escena…"
                  className="w-full resize-none bg-transparent px-4 pb-[50px] pt-3.5 text-[15px] leading-[1.55] text-[#F5F2EB] placeholder-[#8B8B95] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={enhanceScenePrompt}
                  disabled={!prompt.trim()}
                  className="absolute bottom-3 left-3 inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#DEC08A]/30 bg-[#DEC08A]/10 px-3 py-1.5 text-[13px] font-semibold text-[#DEC08A] transition-colors hover:bg-[#DEC08A]/20 disabled:opacity-40"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Mejorar</span>
                </button>
              </div>
            </div>

            {/* Prioridad: Calidad / Velocidad / Coste */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                  PRIORIDAD
                </span>
                <span className="font-mono text-[11px] text-[#DEC08A]">
                  {activeModel?.isFree !== false ? 'Gratis · $0' : activeModel?.name}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['quality', 'speed', 'cost'] as const).map((key) => {
                  const item = VIDEO_PROFILES[key];
                  const Icon = item.icon;
                  const active = qualityProfile === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectQualityProfile(key)}
                      className={`flex cursor-pointer flex-col items-start gap-1 rounded-[12px] border px-3 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-[#DEC08A] bg-[#DEC08A]/14 text-[#FAF0DA]'
                          : 'border-white/[0.12] bg-[#0F1116] text-[#C9C9D0] hover:border-white/25 hover:text-[#F5F2EB]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
                        <Icon
                          className={`h-3.5 w-3.5 ${active ? 'text-[#DEC08A]' : 'text-[#8B8B95]'}`}
                        />
                        {item.label}
                      </span>
                      <span className="text-[10px] leading-tight text-[#8B8B95]">{item.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fotograma inicial (Drag & Drop) */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                  FOTOGRAMA INICIAL
                </span>
                <span className="text-[12px] text-[#8B8B95]">
                  {mode === 'i2v' ? 'Recomendado' : 'Opcional'}
                </span>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => {
                  loadReferenceFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="hidden"
              />
              {refImage ? (
                <div className="flex items-center justify-between gap-3 rounded-[16px] border border-[#DEC08A]/40 bg-[#0F1116] p-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={refImage}
                      alt="Fotograma inicial"
                      className="h-12 w-16 shrink-0 rounded-[10px] border border-white/10 object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-medium text-[#FAF0DA]">
                        Imagen cargada
                      </div>
                      <div className="text-[12px] text-[#A1A1AA]">Image-to-Video activo</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRefImage(undefined)}
                    className="rounded-[8px] p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-[#FB7185]"
                    title="Quitar fotograma"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingRef(true);
                  }}
                  onDragLeave={() => setIsDraggingRef(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingRef(false);
                    loadReferenceFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex cursor-pointer items-center gap-3.5 rounded-[16px] border border-dashed p-4 text-left transition-colors ${
                    isDraggingRef
                      ? 'border-[#DEC08A] bg-[#DEC08A]/10'
                      : 'border-white/20 bg-[#0F1116] hover:border-[#DEC08A]/45'
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-white/[0.05] text-[#DEC08A]">
                    <Upload className="h-4 w-4" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14px] font-medium text-[#E4E4E7]">
                      Subir o arrastrar fotograma inicial
                    </span>
                    <span className="text-[12px] text-[#A1A1AA]">
                      PNG, JPG o WEBP (máx. 4 MB) para animar desde una imagen
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* Formato y Duración */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                  FORMATO Y DURACIÓN
                </span>
                <span className="font-mono text-[12px] text-[#DEC08A]">
                  {aspectRatio} · {durationSeconds} s
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {VIDEO_RATIOS.map((r) => {
                  const active = aspectRatio === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setAspectRatio(r.id)}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-[12px] border px-1 py-2.5 text-center transition-colors ${
                        active
                          ? 'border-[#DEC08A]/60 bg-[#DEC08A]/12 text-[#FAF0DA]'
                          : 'border-white/[0.12] bg-[#0F1116] text-[#C9C9D0] hover:border-white/25 hover:text-[#F5F2EB]'
                      }`}
                    >
                      <span className="text-[13px] font-semibold leading-tight">{r.label}</span>
                      <span className="mt-0.5 text-[10px] text-[#8B8B95]">{r.desc}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-4 gap-2">
                {VIDEO_DURATIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDurationSeconds(sec)}
                    className={`cursor-pointer rounded-[10px] border py-2 text-center font-mono text-[13px] transition-colors ${
                      durationSeconds === sec
                        ? 'border-[#DEC08A]/60 bg-[#DEC08A]/14 font-semibold text-[#FAF0DA]'
                        : 'border-white/[0.1] bg-[#0F1116] text-[#B4B4BC] hover:border-white/25 hover:text-[#F5F2EB]'
                    }`}
                  >
                    {sec} s
                  </button>
                ))}
              </div>
            </div>

            {/* Estilos cinematográficos (hasta la parte de abajo) */}
            <div className="flex flex-col gap-2.5 pb-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                  ESTILO CINEMATOGRÁFICO ({CINEMA_STYLES.length})
                </span>
                <span className="text-[12px] text-[#DEC08A]">{activeStyle.label}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {CINEMA_STYLES.map((s) => {
                  const active = styleId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStyleId(s.id)}
                      className={`flex cursor-pointer flex-col items-start rounded-[12px] border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-[#DEC08A] bg-[#DEC08A]/12 text-[#FAF0DA]'
                          : 'border-white/[0.1] bg-[#0F1116] text-[#D4D4D8] hover:border-white/25 hover:text-[#F5F2EB]'
                      }`}
                    >
                      <span className="text-[13px] font-semibold leading-snug">{s.label}</span>
                      <span className="font-mono text-[11px] text-[#8B8B95]">{s.tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* STICKY RENDER FOOTER (Siempre visible sin hacer scroll) */}
          <div className="shrink-0 space-y-2.5 border-t border-white/[0.08] bg-[#0B0D11]/95 px-6 py-4 backdrop-blur-md">
            {error && (
              <div className="flex items-start justify-between gap-2 rounded-[12px] border border-[#FB7185]/30 bg-[#FB7185]/10 px-3 py-2 text-[12px] text-[#FDA4AF]">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FB7185]" />
                  <span>{error}</span>
                </div>
                {error.toLowerCase().includes('api key') && (
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="shrink-0 rounded-[8px] bg-[#FB7185]/20 px-2.5 py-1 text-[11px] font-semibold text-[#FFE4E6]"
                  >
                    Ajustes
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={!prompt.trim() || isGenerating}
              className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[14px] bg-[#D6B47C] px-6 py-4 text-[16px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-[18px] w-[18px] animate-spin" />
                  <span>Renderizando…</span>
                </>
              ) : (
                <>
                  <Play className="h-[18px] w-[18px] fill-current" />
                  <span>Renderizar video</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between font-mono text-[11px] text-[#8B8B95]">
              <span>
                {aspectRatio} · {durationSeconds}s · {activeProfile.label}
              </span>
              <span>{activeStyle.label}</span>
            </div>
          </div>
        </form>

        {/* RIGHT STAGE */}
        <section className="flex min-w-0 flex-1 flex-col gap-8 px-6 pb-10 pt-7 sm:px-8 lg:overflow-y-auto">
          {!featuredVideo && !isGenerating ? (
            <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[18px] border border-[#DEC08A]/25 bg-[#0F1116] text-[#DEC08A]">
                <Clapperboard className="h-6 w-6" />
              </div>
              <h2 className="font-display text-[32px] font-semibold tracking-[-0.03em] text-[#F5F2EB]">
                Dirección cinematográfica IA.
              </h2>
              <p className="mt-2.5 max-w-md text-[15px] leading-[1.6] text-[#A1A1AA]">
                Prueba gratis con Storyboard Preview ($0) o conecta tu Venice API para renderizar
                MP4 con Kling 4.0, Wan 3.0, MiniMax H3 y Grok Imagine.
              </p>

              <div className="mt-8 grid w-full gap-3 sm:grid-cols-3">
                {DIRECTOR_PROMPTS.map((scene) => (
                  <button
                    key={scene}
                    type="button"
                    onClick={() => setPrompt(scene)}
                    className="cursor-pointer rounded-[16px] border border-white/[0.1] bg-[#0F1116] p-4 text-left text-[13px] leading-[1.55] text-[#B4B4BC] transition-colors hover:border-[#DEC08A]/45 hover:text-[#F5F2EB]"
                  >
                    {scene}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                    VISTA PREVIA
                  </span>
                  {featuredVideo && !isGenerating && (
                    <div className="flex items-center gap-2">
                      {(featuredVideo.videoUrl || featuredVideo.posterDataUrl) && (
                        <a
                          href={featuredVideo.videoUrl || featuredVideo.posterDataUrl}
                          download={`unbound-video-${featuredVideo.id.slice(0, 6)}.${
                            featuredVideo.videoUrl ? 'mp4' : 'png'
                          }`}
                          className="inline-flex items-center gap-1.5 rounded-[11px] border border-[#DEC08A]/35 bg-[#DEC08A]/[0.08] px-3.5 py-2 text-[13px] font-semibold text-[#DEC08A] hover:bg-[#DEC08A]/[0.16]"
                        >
                          <Download className="h-3.5 w-3.5" /> Descargar
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => void db.videos.delete(featuredVideo.id)}
                        className="rounded-[11px] border border-white/[0.12] p-2 text-[#A1A1AA] hover:border-[#FB7185]/40 hover:text-[#FB7185]"
                        title="Eliminar clip"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="relative aspect-video w-full overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#0B0D11]">
                  {isGenerating ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3">
                      <Loader2 className="h-8 w-8 animate-spin text-[#DEC08A]" />
                      <span className="font-display text-[17px] font-medium text-[#FAF0DA]">
                        Renderizando escena ({aspectRatio} · {durationSeconds} s)…
                      </span>
                      <span className="font-mono text-[12px] text-[#A1A1AA]">
                        {activeProfile.label} · {activeStyle.label}
                      </span>
                    </div>
                  ) : featuredVideo?.videoUrl ? (
                    <video
                      src={featuredVideo.videoUrl}
                      controls
                      autoPlay
                      loop
                      className="h-full w-full bg-[#050507] object-contain"
                    />
                  ) : featuredVideo?.posterDataUrl ? (
                    <img
                      src={featuredVideo.posterDataUrl}
                      alt={featuredVideo.prompt}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>

                {featuredVideo && !isGenerating && (
                  <div className="flex flex-col gap-1">
                    <p className="text-[14px] text-[#E4E4E7]">{featuredVideo.prompt}</p>
                    {featuredVideo.notice && (
                      <p className="text-[13px] text-[#DEC08A]">{featuredVideo.notice}</p>
                    )}
                  </div>
                )}
              </div>

              {videos.length > 1 && (
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                    CLIPS GUARDADOS
                  </span>
                  <div className="flex gap-3 overflow-x-auto pb-1">
                    {videos.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVideoId(v.id)}
                        className={`relative h-20 w-32 shrink-0 cursor-pointer overflow-hidden rounded-[14px] border transition ${
                          featuredVideo?.id === v.id
                            ? 'border-[#DEC08A]'
                            : 'border-white/10 opacity-75 hover:opacity-100'
                        }`}
                      >
                        {v.posterDataUrl ? (
                          <img
                            src={v.posterDataUrl}
                            alt={v.prompt}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#0F1116] font-mono text-[12px] text-[#A1A1AA]">
                            {v.durationSeconds} s
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
