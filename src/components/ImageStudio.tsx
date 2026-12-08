'use client';

import { useState } from 'react';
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
} from 'lucide-react';
import type { AIModel } from '@/shared/models';
import { db, type AppSettings, type GeneratedImage } from '@/lib/db';
import { generateImage } from '@/lib/api';
import { ModelSelector } from './ModelSelector';

interface ImageStudioProps {
  imageModels: AIModel[];
  images: GeneratedImage[];
  settings: AppSettings;
  onOpenSettings: () => void;
}

const ASPECT_RATIOS = [
  { label: '1:1', width: 1024, height: 1024, w: 22, h: 22, my: 0 },
  { label: '16:9', width: 1280, height: 720, w: 28, h: 16, my: 3 },
  { label: '9:16', width: 720, height: 1280, w: 16, h: 28, my: 0 },
  { label: '4:3', width: 1024, height: 768, w: 24, h: 18, my: 2 },
] as const;

const STYLE_PRESETS = [
  {
    id: 'none',
    label: 'Libre',
    bg: 'linear-gradient(160deg,#2A2A31,#0B0D11)',
    suffix: '',
  },
  {
    id: 'photo',
    label: '35mm',
    bg: 'radial-gradient(circle at 68% 28%,#FAF0DA66,transparent 38%),linear-gradient(165deg,#4A3414,#0B0D11 78%)',
    suffix:
      ', raw editorial photograph, 35mm Kodak Portra 400, dramatic rim lighting, shallow depth of field, ultra sharp',
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    bg: 'radial-gradient(circle at 30% 70%,#5EEAD455,transparent 40%),linear-gradient(165deg,#12323A,#0B0D11 80%)',
    suffix:
      ', cyberpunk atmosphere, volumetric neon rain, wet reflections, anamorphic cinema lens, highly detailed',
  },
  {
    id: 'anime',
    label: 'Anime Pro',
    bg: 'radial-gradient(circle at 70% 30%,#F9A8D455,transparent 40%),linear-gradient(165deg,#3B1F3F,#0B0D11 80%)',
    suffix:
      ', high-budget anime key visual, crisp lineart, dramatic cel shading, vibrant atmospheric lighting',
  },
  {
    id: 'oil',
    label: 'Óleo clásico',
    bg: 'radial-gradient(circle at 36% 30%,#FDBA7466,transparent 40%),linear-gradient(165deg,#5A2E14,#0B0D11 80%)',
    suffix:
      ', classical oil painting on canvas, expressive brushwork, chiaroscuro lighting, museum masterpiece',
  },
  {
    id: 'noir',
    label: 'Cine noir',
    bg: 'radial-gradient(circle at 60% 24%,#FFFFFF40,transparent 34%),linear-gradient(165deg,#3A3A40,#08080A 80%)',
    suffix:
      ', dramatic black and white film noir still, hard rim lighting, misty shadows, 1950s cinema grain',
  },
] as const;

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
  const [aspectIdx, setAspectIdx] = useState(0);
  const [steps, setSteps] = useState(25);
  const [customSeed, setCustomSeed] = useState('');
  const [safeMode, setSafeMode] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<GeneratedImage | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const featuredImage = images.find((img) => img.id === featuredId) ?? images[0] ?? null;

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
    const ratio = ASPECT_RATIOS[aspectIdx];
    const preset = STYLE_PRESETS.find((s) => s.id === styleId);
    const finalPrompt = `${prompt.trim()}${preset?.suffix ?? ''}`;
    const parsedSeed = customSeed.trim() ? Number(customSeed.trim()) : undefined;

    try {
      const result = await generateImage({
        modelId,
        prompt: finalPrompt,
        negativePrompt: negativePrompt.trim() || undefined,
        width: ratio.width,
        height: ratio.height,
        steps,
        seed: Number.isFinite(parsedSeed) ? parsedSeed : undefined,
        safeMode,
        settings,
      });

      const id = crypto.randomUUID();
      await db.images.put({
        id,
        prompt: finalPrompt,
        negativePrompt: negativePrompt.trim() || undefined,
        modelId: result.modelId,
        width: ratio.width,
        height: ratio.height,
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
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-[18px] sm:px-8">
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
                : 'border-[#D6B47C]/[0.27] bg-[#D6B47C]/[0.08] text-[#DEC08A]'
            }`}
          >
            Safe Mode: {safeMode ? 'ON' : 'OFF'}
          </button>
        </div>
      </header>

      {/* Main Split Layout */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        {/* LEFT CONTROLS */}
        <form
          onSubmit={handleGenerate}
          className="flex w-full shrink-0 flex-col gap-7 border-b border-white/[0.06] px-6 pb-9 pt-7 lg:w-[410px] lg:overflow-y-auto lg:border-b-0 lg:border-r"
        >
          {/* Prompt */}
          <div className="flex flex-col gap-3">
            <label
              htmlFor="st-prompt"
              className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]"
            >
              PROMPT
            </label>
            <div className="relative rounded-[18px] border border-white/[0.13] bg-[#12141A] focus-within:border-[#DEC08A]/45">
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
                className="w-full resize-none bg-transparent px-4 pb-[52px] pt-4 text-[16px] leading-[1.55] text-[#F5F2EB] placeholder-[#8B8B95] focus:outline-none"
              />
              <button
                type="button"
                onClick={enhancePromptQuick}
                disabled={!prompt.trim()}
                className="absolute bottom-3 left-3 inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#DEC08A]/[0.27] bg-[#DEC08A]/[0.08] px-[13px] py-2 text-[13px] font-semibold text-[#DEC08A] transition-colors hover:bg-[#DEC08A]/[0.16] disabled:opacity-40"
              >
                <Sparkles className="h-[15px] w-[15px]" />
                <span>Mejorar</span>
              </button>
            </div>
          </div>

          {/* Style Grid */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">ESTILO</span>
            <div className="grid grid-cols-3 gap-2.5">
              {STYLE_PRESETS.map((s) => {
                const active = styleId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStyleId(s.id)}
                    className={`flex cursor-pointer flex-col overflow-hidden rounded-[16px] border-2 text-left transition-colors ${
                      active ? 'border-[#DEC08A]' : 'border-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    <span className="block aspect-square w-full" style={{ background: s.bg }} />
                    <span
                      className={`block bg-[#0F1116] px-2.5 py-[9px] text-[13px] font-medium ${
                        active ? 'text-[#FAF0DA]' : 'text-[#C9C9D0]'
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aspect Ratio */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">FORMATO</span>
            <div className="flex flex-wrap gap-2.5">
              {ASPECT_RATIOS.map((r, idx) => {
                const active = aspectIdx === idx;
                return (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => setAspectIdx(idx)}
                    className={`flex flex-1 cursor-pointer flex-col items-center gap-2.5 rounded-[14px] border px-2 py-3.5 text-[13px] transition-colors ${
                      active
                        ? 'border-[#DEC08A]/40 bg-[#DEC08A]/[0.08] font-semibold text-[#FAF0DA]'
                        : 'border-white/[0.12] bg-transparent text-[#C9C9D0] hover:border-white/25'
                    }`}
                  >
                    <span
                      className="rounded-[4px] border-[1.6px] border-current"
                      style={{ width: r.w, height: r.h, marginTop: r.my, marginBottom: r.my }}
                    />
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Advanced Panel */}
          <div className="flex flex-col gap-[18px] rounded-[20px] border border-white/[0.07] bg-[#0F1116] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
                AVANZADO
              </span>
              <span className="text-[13px] text-[#A1A1AA]">Seed fija · Steps · Negativo</span>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="st-seed" className="text-[14px] text-[#D4D4D8]">
                Seed
              </label>
              <input
                id="st-seed"
                type="text"
                value={customSeed}
                onChange={(e) => setCustomSeed(e.target.value)}
                placeholder="Aleatoria"
                className="w-full rounded-[12px] border border-white/[0.13] bg-[#08090C] px-3.5 py-3 font-mono text-[14px] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/50 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-[14px] text-[#D4D4D8]">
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

            <div className="flex flex-col gap-2">
              <label htmlFor="st-neg" className="text-[14px] text-[#D4D4D8]">
                Prompt negativo
              </label>
              <input
                id="st-neg"
                type="text"
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder="blurry, watermark…"
                className="w-full rounded-[12px] border border-white/[0.13] bg-[#08090C] px-3.5 py-3 text-[14px] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/50 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start justify-between gap-2 rounded-[14px] border border-[#FB7185]/30 bg-[#FB7185]/10 px-3.5 py-2.5 text-[13px] text-[#FDA4AF]">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FB7185]" />
                <span>{error}</span>
              </div>
              {error.toLowerCase().includes('api key') && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="shrink-0 rounded-[8px] bg-[#FB7185]/20 px-2.5 py-1 text-[12px] font-semibold text-[#FFE4E6]"
                >
                  Ajustes
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={!prompt.trim() || isGenerating}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[16px] bg-[#D6B47C] px-6 py-[18px] text-[17px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-[19px] w-[19px] animate-spin" />
                <span>Generando…</span>
              </>
            ) : (
              <>
                <Sparkles className="h-[19px] w-[19px]" />
                <span>Generar</span>
              </>
            )}
          </button>

          <p className="-mt-3 text-[13px] leading-[1.6] text-[#A1A1AA]">
            FLUX.1 Schnell es gratis. Lustify v8, Chroma y Flux 3 funcionan con tu clave de Venice.
          </p>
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
                    className="cursor-pointer rounded-[18px] border border-white/[0.08] bg-[#0F1116] p-4 text-left text-[13px] leading-[1.55] text-[#B4B4BC] transition-colors hover:border-[#DEC08A]/40 hover:text-[#F5F2EB]"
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

                <div className="relative aspect-video w-full overflow-hidden rounded-[24px] border border-white/[0.1] bg-[#0B0D11]">
                  {isGenerating ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3">
                      <Loader2 className="h-8 w-8 animate-spin text-[#DEC08A]" />
                      <span className="font-display text-[17px] font-medium text-[#FAF0DA]">
                        Renderizando obra…
                      </span>
                      <span className="font-mono text-[12px] text-[#A1A1AA]">
                        {ASPECT_RATIOS[aspectIdx].label} ·{' '}
                        {STYLE_PRESETS.find((s) => s.id === styleId)?.label}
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
                            : 'border-white/[0.08] hover:border-white/20'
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
