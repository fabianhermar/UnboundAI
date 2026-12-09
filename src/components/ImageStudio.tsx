'use client';

import { useRef, useState } from 'react';
import {
  Download,
  Trash2,
  Loader2,
  AlertCircle,
  Sparkles,
  Maximize2,
  X,
  RotateCcw,
  Copy,
  Check,
  Shuffle,
  ArrowUpRight,
  Image as ImageIcon,
  Upload,
  SlidersHorizontal,
  ArrowLeftRight,
  Crown,
  Zap,
  Coins,
} from 'lucide-react';
import type { AIModel } from '@/shared/models';
import { db, type AppSettings, type GeneratedImage } from '@/lib/db';
import { generateImage, type ImageQualityProfile } from '@/lib/api';
import { ModelSelector } from './ModelSelector';

interface ImageStudioProps {
  imageModels: AIModel[];
  images: GeneratedImage[];
  settings: AppSettings;
  onOpenSettings: () => void;
}

const ASPECT_RATIOS = [
  { id: '1:1', label: '1:1', desc: 'Cuadrado', width: 1024, height: 1024 },
  { id: '16:9', label: '16:9', desc: 'Panorámico', width: 1280, height: 720 },
  { id: '9:16', label: '9:16', desc: 'Vertical', width: 720, height: 1280 },
  { id: '4:3', label: '4:3', desc: 'Clásico', width: 1024, height: 768 },
  { id: '3:4', label: '3:4', desc: 'Retrato', width: 768, height: 1024 },
  { id: '3:2', label: '3:2', desc: 'Fotografía', width: 1200, height: 800 },
  { id: '2:3', label: '2:3', desc: 'Póster', width: 800, height: 1200 },
  { id: '21:9', label: '21:9', desc: 'Cine', width: 1344, height: 576 },
  { id: '4:5', label: '4:5', desc: 'Social', width: 896, height: 1120 },
  { id: 'manual', label: 'Manual', desc: 'Píxeles', width: 1024, height: 1024 },
] as const;

type AspectRatioId = (typeof ASPECT_RATIOS)[number]['id'];

const STYLE_PRESETS = [
  { id: 'none', label: 'Libre', tag: 'Sin filtro', suffix: '' },
  {
    id: 'hyperreal',
    label: 'Hiperrealismo',
    tag: '8K RAW',
    suffix:
      ', hyperrealistic raw photograph, Hasselblad medium format, ultra-detailed natural skin and material textures, razor-sharp focus, true-to-life lighting, photorealistic 8k',
  },
  {
    id: 'pro-photo',
    label: 'Fotografía profesional',
    tag: 'DSLR 85mm',
    suffix:
      ', professional commercial photography, Sony A7R V 85mm f/1.4, balanced softbox studio lighting, crisp natural colors, shallow depth of field, magazine grade',
  },
  {
    id: 'real-estate',
    label: 'Bienes raíces',
    tag: 'Interiores HDR',
    suffix:
      ', luxury real estate architectural interior photography, 16mm wide-angle tilt-shift lens, natural daylight through floor-to-ceiling windows, balanced HDR exposure, clean staging, Architectural Digest style',
  },
  {
    id: 'pop-art',
    label: 'Pop Art',
    tag: 'Cómic · Warhol',
    suffix:
      ', bold pop art illustration, vibrant primary colors, halftone Ben-Day dots, crisp black ink outlines, Andy Warhol and Roy Lichtenstein screenprint aesthetic, high contrast graphic poster',
  },
  {
    id: 'surrealism',
    label: 'Surrealismo',
    tag: 'Onírico',
    suffix:
      ', fine art surrealism, dreamlike impossible architecture and floating elements, poetic symbolism, Salvador Dali and Rene Magritte inspired atmosphere, painterly clarity, dramatic twilight light',
  },
  {
    id: 'product-commercial',
    label: 'Producto comercial',
    tag: 'E-commerce',
    suffix:
      ', luxury commercial product photography, seamless studio backdrop, controlled specular reflections, crisp rim lighting, macro clarity, advertising campaign quality',
  },
  {
    id: 'gastronomy',
    label: 'Gastronomía',
    tag: 'Food styling',
    suffix:
      ', editorial food photography, overhead 45-degree angle, appetizing fresh textures, warm natural side window light, artisanal plating, shallow depth of field, Michelin magazine style',
  },
  {
    id: 'fashion-editorial',
    label: 'Moda editorial',
    tag: 'Alta costura',
    suffix:
      ', high-fashion editorial photography, Vogue magazine campaign, sculpted directional studio lighting, expressive wardrobe styling, crisp fabric detail, medium format film look',
  },
  {
    id: 'photo',
    label: '35mm Editorial',
    tag: 'Kodak Portra',
    suffix:
      ', raw editorial photograph, 35mm Kodak Portra 400, dramatic rim lighting, subtle organic film grain, shallow depth of field, ultra sharp',
  },
  {
    id: 'studio-portrait',
    label: 'Retrato estudio',
    tag: 'Leica 50mm',
    suffix:
      ', editorial studio portrait, Leica 50mm f/1.4, sculpted key light, subtle rim light, natural skin tones, refined dark backdrop',
  },
  {
    id: 'brutalist',
    label: 'Arquitectura',
    tag: 'Exterior',
    suffix:
      ', monumental architectural photography, raw concrete, glass and stone geometry, golden hour sunlight, clean perspective lines, wide angle',
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    tag: 'Neón lluvia',
    suffix:
      ', cyberpunk atmosphere, volumetric neon rain, wet reflections, anamorphic cinema lens, highly detailed futuristic city',
  },
  {
    id: 'noir',
    label: 'Cine Noir',
    tag: 'B&N 1950s',
    suffix:
      ', dramatic black and white film noir still, hard rim lighting, chiaroscuro shadows, misty atmosphere, 1950s silver halide grain',
  },
  {
    id: 'oil',
    label: 'Óleo clásico',
    tag: 'Museo',
    suffix:
      ', classical oil painting on canvas, expressive impasto brushwork, Rembrandt chiaroscuro lighting, museum masterpiece',
  },
  {
    id: 'anime',
    label: 'Anime Pro',
    tag: 'Key Visual',
    suffix:
      ', high-budget anime key visual, crisp lineart, dramatic cel shading, vibrant atmospheric lighting, theatrical film quality',
  },
  {
    id: '3d-octane',
    label: '3D Octane',
    tag: 'Render CGI',
    suffix:
      ', photorealistic 3D Octane render, ray-traced glass and brushed metal materials, global illumination, Blender Cycles studio render',
  },
  {
    id: 'watercolor',
    label: 'Acuarela',
    tag: 'Ilustración',
    suffix:
      ', fine art watercolor illustration on textured cotton paper, delicate washes, expressive ink outlines, soft pigment blooms',
  },
  {
    id: 'dark-fantasy',
    label: 'Fantasía oscura',
    tag: 'Concept Art',
    suffix:
      ', dark fantasy concept art, gothic atmospheric scale, volumetric mist, intricate ornate details, dramatic golden light',
  },
  {
    id: 'minimal-design',
    label: 'Diseño industrial',
    tag: 'Minimalista',
    suffix:
      ', industrial product design photography, matte anodized titanium and glass, clean studio gradient, precision Dieter Rams aesthetic',
  },
] as const;

const QUALITY_PROFILES: Record<
  ImageQualityProfile,
  {
    label: string;
    desc: string;
    steps: number;
    scale: number;
    icon: typeof Crown;
    venicePreferred: string[];
    freePreferred: string;
  }
> = {
  quality: {
    label: 'Calidad',
    desc: 'Máximo detalle',
    steps: 38,
    scale: 1.25,
    icon: Crown,
    venicePreferred: [
      'venice:image:flux-3-image',
      'venice:image:flux-2-max',
      'venice:image:seedream-v5-pro',
      'venice:image:grok-imagine-image-2-0',
    ],
    freePreferred: 'pollinations-flux',
  },
  speed: {
    label: 'Velocidad',
    desc: 'Calidad media · rápido',
    steps: 20,
    scale: 1,
    icon: Zap,
    venicePreferred: [
      'venice:image:qwen-image-2-1-turbo',
      'venice:image:flux-2-pro',
      'venice:image:krea-2-turbo',
    ],
    freePreferred: 'pollinations-flux',
  },
  cost: {
    label: 'Coste',
    desc: 'Mínimos créditos',
    steps: 12,
    scale: 0.75,
    icon: Coins,
    venicePreferred: [
      'venice:image:chroma',
      'venice:image:z-image-turbo',
      'venice:image:venice-sd35',
    ],
    freePreferred: 'pollinations-turbo',
  },
};

function roundTo64(n: number): number {
  return Math.max(256, Math.min(1536, Math.round(n / 64) * 64));
}

const QUICK_IDEAS = [
  'Brutalist obsidian temple rising from black water, warm champagne gold interior glow, 35mm',
  'Editorial portrait in dark studio, golden rim light, glass prism reflection, Leica 50mm',
  'Liquid gold and smoked glass sculpture floating over dark mercury ripples, chiaroscuro',
] as const;

export function ImageStudio({ imageModels, images, settings, onOpenSettings }: ImageStudioProps) {
  const [modelId, setModelId] = useState(
    settings.defaultImageModelId || imageModels[0]?.id || 'pollinations-flux'
  );
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [styleId, setStyleId] = useState('none');
  const [aspectId, setAspectId] = useState<AspectRatioId>('1:1');
  const [qualityProfile, setQualityProfile] = useState<ImageQualityProfile>('speed');
  const [manualWidth, setManualWidth] = useState(1024);
  const [manualHeight, setManualHeight] = useState(1024);
  const [steps, setSteps] = useState(20);
  const [customSeed, setCustomSeed] = useState('');
  const [safeMode, setSafeMode] = useState(false);
  const [refImage, setRefImage] = useState<string | undefined>(undefined);
  const [refStrength, setRefStrength] = useState(0.65);
  const [isDraggingRef, setIsDraggingRef] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<GeneratedImage | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const refInputRef = useRef<HTMLInputElement>(null);

  const featuredImage = images.find((img) => img.id === featuredId) ?? images[0] ?? null;
  const activeRatio = ASPECT_RATIOS.find((r) => r.id === aspectId) ?? ASPECT_RATIOS[0];
  const activeProfile = QUALITY_PROFILES[qualityProfile];
  const resolvedWidth =
    aspectId === 'manual'
      ? Math.max(256, Math.min(1536, manualWidth || 1024))
      : roundTo64(activeRatio.width * activeProfile.scale);
  const resolvedHeight =
    aspectId === 'manual'
      ? Math.max(256, Math.min(1536, manualHeight || 1024))
      : roundTo64(activeRatio.height * activeProfile.scale);
  const activeStyle = STYLE_PRESETS.find((s) => s.id === styleId) ?? STYLE_PRESETS[0];

  function handleSelectQualityProfile(next: ImageQualityProfile) {
    setQualityProfile(next);
    const cfg = QUALITY_PROFILES[next];
    setSteps(cfg.steps);

    const hasVenice = Boolean(settings.veniceKey.trim());
    if (hasVenice) {
      const matchedVenice = cfg.venicePreferred.find((id) =>
        imageModels.some((m) => m.id === id)
      );
      if (matchedVenice) {
        setModelId(matchedVenice);
        return;
      }
    }

    if (imageModels.some((m) => m.id === cfg.freePreferred)) {
      setModelId(cfg.freePreferred);
    }
  }

  function loadReferenceFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      setError('Sube una imagen PNG, JPG o WEBP válida (máx. 4 MB).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('La imagen de referencia no debe superar 4 MB.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => setRefImage(String(reader.result));
    reader.readAsDataURL(file);
  }

  function enhancePromptQuick() {
    const base = prompt.trim();
    if (!base) return;
    if (base.toLowerCase().includes('lighting') || base.toLowerCase().includes('ultra detailed')) {
      return;
    }
    setPrompt(
      `${base}, cinematic composition, rich textures, volumetric lighting, intricate details, 8k resolution`
    );
  }

  async function handleGenerate(e?: React.FormEvent) {
    e?.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setError(null);
    setIsGenerating(true);
    const finalPrompt = `${prompt.trim()}${activeStyle.suffix}`;
    const parsedSeed = customSeed.trim() ? Number(customSeed.trim()) : undefined;

    try {
      const result = await generateImage({
        modelId,
        prompt: finalPrompt,
        negativePrompt: negativePrompt.trim() || undefined,
        width: resolvedWidth,
        height: resolvedHeight,
        steps,
        seed: Number.isFinite(parsedSeed) ? parsedSeed : undefined,
        safeMode,
        qualityProfile,
        referenceImageDataUrl: refImage,
        referenceStrength: refImage ? refStrength : undefined,
        settings,
      });

      const id = crypto.randomUUID();
      await db.images.put({
        id,
        prompt: finalPrompt,
        negativePrompt: negativePrompt.trim() || undefined,
        modelId: result.modelId,
        width: resolvedWidth,
        height: resolvedHeight,
        seed: result.seed,
        dataUrl: result.imageDataUrl,
        createdAt: Date.now(),
      });
      setFeaturedId(id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  }

  function downloadImage(img: GeneratedImage) {
    const a = document.createElement('a');
    a.href = img.dataUrl;
    a.download = `unbound-${img.seed}.png`;
    a.click();
  }

  function reuseImageSettings(img: GeneratedImage) {
    setPrompt(img.prompt);
    setNegativePrompt(img.negativePrompt ?? '');
    setCustomSeed(String(img.seed));
    setStyleId('none');
    setShowAdvanced(true);
    setLightboxImage(null);
  }

  async function copyPrompt(text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 1500);
  }

  async function upscale2xLocal(img: GeneratedImage) {
    const imageEl = new Image();
    imageEl.src = img.dataUrl;
    await new Promise<void>((resolve, reject) => {
      imageEl.onload = () => resolve();
      imageEl.onerror = () => reject(new Error('No se pudo cargar la imagen'));
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(imageEl.naturalWidth * 2, 2560);
    canvas.height = Math.min(imageEl.naturalHeight * 2, 2560);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(imageEl, 0, 0, canvas.width, canvas.height);
    const upscaledUrl = canvas.toDataURL('image/png');
    const id = crypto.randomUUID();
    await db.images.put({
      ...img,
      id,
      width: canvas.width,
      height: canvas.height,
      dataUrl: upscaledUrl,
      createdAt: Date.now(),
    });
    setFeaturedId(id);
    setLightboxImage(null);
  }

  async function generateVariation(img: GeneratedImage) {
    if (isGenerating) return;
    setLightboxImage(null);
    setIsGenerating(true);
    setError(null);
    try {
      const res = await generateImage({
        modelId: img.modelId,
        prompt: img.prompt,
        negativePrompt: img.negativePrompt,
        width: img.width,
        height: img.height,
        steps,
        safeMode,
        settings,
      });
      const id = crypto.randomUUID();
      await db.images.put({
        id,
        prompt: img.prompt,
        negativePrompt: img.negativePrompt,
        modelId: res.modelId,
        width: img.width,
        height: img.height,
        seed: res.seed,
        dataUrl: res.imageDataUrl,
        createdAt: Date.now(),
      });
      setFeaturedId(id);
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
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em]">Studio</h1>
          <span className="text-[14px] text-[#A1A1AA]">
            Imágenes · {images.length} {images.length === 1 ? 'obra' : 'obras'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ModelSelector models={imageModels} selectedId={modelId} onSelect={setModelId} compact />
          <button
            type="button"
            onClick={() => setSafeMode((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-[12px] border px-3.5 py-[9px] text-[14px] font-medium transition-colors ${
              safeMode
                ? 'border-[#34D399]/35 bg-[#34D399]/10 text-[#6EE7B7]'
                : 'border-[#D6B47C]/35 bg-[#D6B47C]/10 text-[#DEC08A]'
            }`}
          >
            Safe Mode: {safeMode ? 'ON' : 'OFF'}
          </button>
        </div>
      </header>

      {/* Main Split Layout */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        {/* LEFT CONTROLS (Scrollable body + Sticky Generate bar always visible) */}
        <form
          onSubmit={handleGenerate}
          className="flex w-full shrink-0 flex-col border-b border-white/[0.08] lg:h-full lg:w-[420px] lg:border-b-0 lg:border-r"
        >
          <div className="flex-1 space-y-6 px-6 py-6 lg:overflow-y-auto">
            {/* 1. PROMPT */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="st-prompt"
                  className="font-mono text-[12px] tracking-[0.12em] text-[#DEC08A]"
                >
                  PROMPT
                </label>
                <span className="font-mono text-[11px] text-[#8B8B95]">Ctrl + Enter</span>
              </div>
              <div className="relative rounded-[16px] border border-white/[0.14] bg-[#12141A] focus-within:border-[#DEC08A]/55">
                <textarea
                  id="st-prompt"
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      void handleGenerate();
                    }
                  }}
                  placeholder="Describe la imagen que quieres crear…"
                  className="w-full resize-none bg-transparent px-4 pb-[50px] pt-3.5 text-[15px] leading-[1.55] text-[#F5F2EB] placeholder-[#8B8B95] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={enhancePromptQuick}
                  disabled={!prompt.trim()}
                  className="absolute bottom-3 left-3 inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#DEC08A]/30 bg-[#DEC08A]/10 px-3 py-1.5 text-[13px] font-semibold text-[#DEC08A] transition-colors hover:bg-[#DEC08A]/20 disabled:opacity-40"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Mejorar</span>
                </button>
              </div>
            </div>

            {/* 1.5 PRIORIDAD: CALIDAD / VELOCIDAD / COSTE */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                  PRIORIDAD
                </span>
                <span className="font-mono text-[11px] text-[#DEC08A]">
                  {activeProfile.label} · {steps} steps
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['quality', 'speed', 'cost'] as const).map((key) => {
                  const item = QUALITY_PROFILES[key];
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

            {/* 2. IMAGEN DE REFERENCIA */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                  IMAGEN DE REFERENCIA
                </span>
                <span className="text-[12px] text-[#8B8B95]">Opcional</span>
              </div>

              <input
                ref={refInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => {
                  loadReferenceFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="hidden"
              />

              {refImage ? (
                <div className="space-y-3 rounded-[16px] border border-[#DEC08A]/35 bg-[#0F1116] p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={refImage}
                        alt="Imagen de referencia"
                        className="h-14 w-14 shrink-0 rounded-[10px] border border-white/10 object-cover"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-[14px] font-medium text-[#FAF0DA]">
                          Referencia cargada
                        </div>
                        <div className="text-[12px] text-[#A1A1AA]">
                          La IA usará esta imagen como guía
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRefImage(undefined)}
                      className="shrink-0 rounded-[8px] p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-[#FB7185]"
                      title="Quitar imagen de referencia"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[12px] text-[#D4D4D8]">
                      <label htmlFor="st-ref-strength">Influencia de referencia</label>
                      <span className="font-mono text-[#DEC08A]">
                        {Math.round(refStrength * 100)}%
                      </span>
                    </div>
                    <input
                      id="st-ref-strength"
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={refStrength}
                      onChange={(e) => setRefStrength(Number(e.target.value))}
                      className="w-full accent-[#DEC08A]"
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => refInputRef.current?.click()}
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
                      Subir o arrastrar imagen de referencia
                    </span>
                    <span className="text-[12px] text-[#A1A1AA]">
                      PNG, JPG o WEBP (máx. 4 MB) para guiar la generación
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* 3. FORMATOS + MANUAL EN PÍXELES */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                  FORMATO
                </span>
                <span className="font-mono text-[12px] text-[#DEC08A]">
                  {resolvedWidth} × {resolvedHeight} px
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {ASPECT_RATIOS.map((r) => {
                  const active = aspectId === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setAspectId(r.id)}
                      title={`${r.label} · ${r.desc}`}
                      className={`flex cursor-pointer flex-col items-center justify-center rounded-[12px] border px-1.5 py-2.5 text-center transition-colors ${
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

              {aspectId === 'manual' && (
                <div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-end gap-2 rounded-[14px] border border-[#DEC08A]/30 bg-[#0F1116] p-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="st-w" className="font-mono text-[11px] text-[#A1A1AA]">
                      ANCHO (PX)
                    </label>
                    <input
                      id="st-w"
                      type="number"
                      min={256}
                      max={1536}
                      step={64}
                      value={manualWidth}
                      onChange={(e) => setManualWidth(Number(e.target.value))}
                      className="w-full rounded-[10px] border border-white/[0.14] bg-[#08090C] px-3 py-2 font-mono text-[14px] text-[#F5F2EB] focus:border-[#DEC08A]/60 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const prevW = manualWidth;
                      setManualWidth(manualHeight);
                      setManualHeight(prevW);
                    }}
                    className="mb-0.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-white/[0.12] bg-white/[0.04] text-[#DEC08A] hover:bg-white/[0.08]"
                    title="Intercambiar ancho y alto"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="st-h" className="font-mono text-[11px] text-[#A1A1AA]">
                      ALTO (PX)
                    </label>
                    <input
                      id="st-h"
                      type="number"
                      min={256}
                      max={1536}
                      step={64}
                      value={manualHeight}
                      onChange={(e) => setManualHeight(Number(e.target.value))}
                      className="w-full rounded-[10px] border border-white/[0.14] bg-[#08090C] px-3 py-2 font-mono text-[14px] text-[#F5F2EB] focus:border-[#DEC08A]/60 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 4. AVANZADO (Colapsable para mantener el panel limpio) */}
            <div className="rounded-[16px] border border-white/[0.08] bg-[#0F1116]">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left"
              >
                <span className="inline-flex items-center gap-2 font-mono text-[12px] tracking-[0.12em] text-[#D4D4D8]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#DEC08A]" />
                  AVANZADO
                </span>
                <span className="text-[12px] text-[#8B8B95]">
                  {showAdvanced ? 'Ocultar' : `Steps ${steps} · Seed · Negativo`}
                </span>
              </button>

              {showAdvanced && (
                <div className="space-y-4 border-t border-white/[0.07] px-4 pb-4 pt-3.5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="st-seed" className="text-[13px] text-[#D4D4D8]">
                      Seed fija
                    </label>
                    <input
                      id="st-seed"
                      type="text"
                      value={customSeed}
                      onChange={(e) => setCustomSeed(e.target.value)}
                      placeholder="Aleatoria"
                      className="w-full rounded-[10px] border border-white/[0.13] bg-[#08090C] px-3 py-2.5 font-mono text-[13px] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/50 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[13px] text-[#D4D4D8]">
                      <label htmlFor="st-steps">Steps</label>
                      <span className="font-mono text-[#DEC08A]">{steps}</span>
                    </div>
                    <input
                      id="st-steps"
                      type="range"
                      min={10}
                      max={40}
                      value={steps}
                      onChange={(e) => setSteps(Number(e.target.value))}
                      className="w-full accent-[#DEC08A]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="st-neg" className="text-[13px] text-[#D4D4D8]">
                      Prompt negativo
                    </label>
                    <input
                      id="st-neg"
                      type="text"
                      value={negativePrompt}
                      onChange={(e) => setNegativePrompt(e.target.value)}
                      placeholder="blurry, watermark, deformed hands…"
                      className="w-full rounded-[10px] border border-white/[0.13] bg-[#08090C] px-3 py-2.5 text-[13px] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/50 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 5. ESTILOS (Hasta la parte de abajo, 14 estilos claros sin imágenes falsas) */}
            <div className="flex flex-col gap-2.5 pb-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                  ESTILO ({STYLE_PRESETS.length})
                </span>
                <span className="text-[12px] text-[#DEC08A]">{activeStyle.label}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STYLE_PRESETS.map((s) => {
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

          {/* STICKY GENERATE FOOTER (Siempre visible sin hacer scroll) */}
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
                  <span>Generando…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-[18px] w-[18px]" />
                  <span>Generar imagen</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between font-mono text-[11px] text-[#8B8B95]">
              <span>
                {resolvedWidth}×{resolvedHeight} · {activeProfile.label} · {activeStyle.label}
              </span>
              <span>{refImage ? 'Con referencia' : `${steps} steps`}</span>
            </div>
          </div>
        </form>

        {/* RIGHT STAGE + GALLERY */}
        <section className="flex min-w-0 flex-1 flex-col gap-8 px-6 pb-10 pt-7 sm:px-8 lg:overflow-y-auto">
          {!featuredImage && !isGenerating ? (
            <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[18px] border border-[#DEC08A]/25 bg-[#0F1116] text-[#DEC08A]">
                <ImageIcon className="h-6 w-6" />
              </div>
              <h2 className="font-display text-[32px] font-semibold tracking-[-0.03em] text-[#F5F2EB]">
                Imagina sin filtros.
              </h2>
              <p className="mt-2.5 max-w-md text-[15px] leading-[1.6] text-[#A1A1AA]">
                Genera gratis con FLUX.1 Schnell o conecta tu Venice API para usar Lustify v8,
                Chroma y Flux 3. Todas tus obras se guardan solo en tu navegador.
              </p>

              <div className="mt-8 grid w-full gap-3 sm:grid-cols-3">
                {QUICK_IDEAS.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => setPrompt(idea)}
                    className="cursor-pointer rounded-[16px] border border-white/[0.1] bg-[#0F1116] p-4 text-left text-[13px] leading-[1.55] text-[#B4B4BC] transition-colors hover:border-[#DEC08A]/45 hover:text-[#F5F2EB]"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Current Result */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                    RESULTADO ACTUAL
                  </span>
                  {featuredImage && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={() => void generateVariation(featuredImage)}
                        className="cursor-pointer rounded-[11px] border border-white/[0.13] bg-transparent px-3.5 py-[9px] text-[13px] font-medium text-[#E4E4E7] transition-colors hover:border-white/25 disabled:opacity-45"
                      >
                        Variar
                      </button>
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={() => void upscale2xLocal(featuredImage)}
                        className="cursor-pointer rounded-[11px] border border-white/[0.13] bg-transparent px-3.5 py-[9px] text-[13px] font-medium text-[#E4E4E7] transition-colors hover:border-white/25 disabled:opacity-45"
                      >
                        Upscale 2×
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadImage(featuredImage)}
                        className="cursor-pointer rounded-[11px] border border-[#DEC08A]/35 bg-[#DEC08A]/[0.08] px-3.5 py-[9px] text-[13px] font-semibold text-[#DEC08A] transition-colors hover:bg-[#DEC08A]/[0.16]"
                      >
                        Descargar PNG
                      </button>
                    </div>
                  )}
                </div>

                <div className="relative aspect-video w-full overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#0B0D11]">
                  {isGenerating ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3">
                      <Loader2 className="h-8 w-8 animate-spin text-[#DEC08A]" />
                      <span className="font-display text-[17px] font-medium text-[#FAF0DA]">
                        Renderizando obra…
                      </span>
                      <span className="font-mono text-[12px] text-[#A1A1AA]">
                        {resolvedWidth}×{resolvedHeight} · {activeStyle.label}
                      </span>
                    </div>
                  ) : featuredImage ? (
                    <div className="group relative h-full w-full">
                      <img
                        src={featuredImage.dataUrl}
                        alt={featuredImage.prompt}
                        onClick={() => setLightboxImage(featuredImage)}
                        className="h-full w-full cursor-pointer bg-[#050507] object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setLightboxImage(featuredImage)}
                        className="absolute right-3.5 top-3.5 rounded-[10px] border border-white/15 bg-[#050507]/75 p-2 text-[#F5F2EB] opacity-0 backdrop-blur transition group-hover:opacity-100"
                        title="Pantalla completa"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : null}
                </div>

                {featuredImage && (
                  <div className="flex flex-wrap gap-x-[18px] gap-y-2 font-mono text-[12px] text-[#A1A1AA]">
                    <span>
                      {imageModels.find((m) => m.id === featuredImage.modelId)?.name ||
                        featuredImage.modelId}
                    </span>
                    <span>Seed {featuredImage.seed}</span>
                    <span>
                      {featuredImage.width}×{featuredImage.height}
                    </span>
                    <span className="text-[#6EE7B7]">Guardado en tu galería local</span>
                  </div>
                )}
              </div>

              {/* Works Gallery */}
              {images.length > 0 && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em]">
                      Tus obras
                    </h2>
                    <span className="text-[13px] text-[#A1A1AA]">
                      Se guardan solo en este navegador
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                    {images.map((img) => (
                      <div
                        key={img.id}
                        className={`group relative overflow-hidden rounded-[18px] border bg-[#0F1116] transition-colors ${
                          featuredImage?.id === img.id
                            ? 'border-[#DEC08A]/60'
                            : 'border-white/[0.1] hover:border-white/25'
                        }`}
                      >
                        <div className="relative aspect-square overflow-hidden bg-[#050507]">
                          <img
                            src={img.dataUrl}
                            alt={img.prompt}
                            onClick={() => setFeaturedId(img.id)}
                            className="h-full w-full cursor-pointer object-cover transition duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/35 to-transparent p-2.5 opacity-0 transition group-hover:opacity-100">
                            <span className="font-mono text-[11px] text-[#DEC08A]">
                              {img.width}×{img.height}
                            </span>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => setLightboxImage(img)}
                                className="rounded-[8px] bg-black/75 p-1.5 text-[#F5F2EB] hover:bg-white/20"
                                title="Ver detalles"
                              >
                                <Maximize2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadImage(img)}
                                className="rounded-[8px] bg-black/75 p-1.5 text-[#F5F2EB] hover:bg-[#D6B47C] hover:text-[#050507]"
                                title="Descargar"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void db.images.delete(img.id)}
                                className="rounded-[8px] bg-black/75 p-1.5 text-[#F5F2EB] hover:bg-[#FB7185]"
                                title="Eliminar"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between px-3 py-2 font-mono text-[11px] text-[#A1A1AA]">
                          <button
                            type="button"
                            onClick={() => reuseImageSettings(img)}
                            className="inline-flex items-center gap-1 hover:text-[#DEC08A]"
                          >
                            <RotateCcw className="h-3 w-3" /> {img.seed}
                          </button>
                          <button
                            type="button"
                            onClick={() => void generateVariation(img)}
                            className="inline-flex items-center gap-1 hover:text-[#FAF0DA]"
                          >
                            <Shuffle className="h-3 w-3" /> Variar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="animate-modal-pop flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] border border-white/[0.12] bg-[#0F1116] md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-1 items-center justify-center bg-[#050507] p-3">
              <img
                src={lightboxImage.dataUrl}
                alt={lightboxImage.prompt}
                className="max-h-[75vh] w-auto rounded-[12px] object-contain"
              />
            </div>
            <div className="flex w-full flex-col justify-between border-t border-white/[0.08] p-5 md:w-72 md:border-l md:border-t-0">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#DEC08A]">
                    Detalles de obra
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxImage(null)}
                    className="rounded-[8px] p-1 text-[#A1A1AA] hover:bg-white/10 hover:text-[#F5F2EB]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="max-h-48 overflow-y-auto text-[13px] leading-relaxed text-[#E4E4E7]">
                  {lightboxImage.prompt}
                </p>
                <div className="space-y-1 font-mono text-[11px] text-[#8B8B95]">
                  <div>Modelo: {lightboxImage.modelId}</div>
                  <div>
                    Resolución: {lightboxImage.width}×{lightboxImage.height}
                  </div>
                  <div>Seed: {lightboxImage.seed}</div>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => void copyPrompt(lightboxImage.prompt)}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-white/[0.12] bg-white/[0.04] py-2.5 text-[13px] font-medium text-[#E4E4E7] hover:bg-white/[0.08]"
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#34D399]" /> Prompt copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copiar prompt
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => void generateVariation(lightboxImage)}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-white/[0.12] bg-white/[0.04] py-2.5 text-[13px] font-medium text-[#E4E4E7] hover:bg-white/[0.08]"
                >
                  <Shuffle className="h-3.5 w-3.5" /> Generar variación
                </button>
                <button
                  type="button"
                  onClick={() => void upscale2xLocal(lightboxImage)}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-white/[0.12] bg-white/[0.04] py-2.5 text-[13px] font-medium text-[#E4E4E7] hover:bg-white/[0.08]"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" /> Upscale 2× (Local)
                </button>
                <button
                  type="button"
                  onClick={() => reuseImageSettings(lightboxImage)}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-[#DEC08A]/35 bg-[#DEC08A]/10 py-2.5 text-[13px] font-semibold text-[#DEC08A] hover:bg-[#DEC08A]/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reutilizar Seed
                </button>
                <button
                  type="button"
                  onClick={() => downloadImage(lightboxImage)}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[12px] bg-[#D6B47C] py-2.5 text-[13px] font-semibold text-[#050507] hover:bg-[#DEC08A]"
                >
                  <Download className="h-3.5 w-3.5" /> Descargar PNG
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
