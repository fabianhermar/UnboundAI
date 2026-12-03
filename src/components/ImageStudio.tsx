'use client';

import { useState } from 'react';
import {
  Wand2,
  Download,
  Trash2,
  Loader2,
  AlertCircle,
  SlidersHorizontal,
  Sparkles,
  Maximize2,
  X,
  RotateCcw,
  Copy,
  Check,
  Shield,
  ArrowUpRight,
  Shuffle,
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
  { label: '1:1', width: 1024, height: 1024 },
  { label: '16:9', width: 1280, height: 720 },
  { label: '9:16', width: 720, height: 1280 },
  { label: '4:3', width: 1024, height: 768 },
];

const STYLE_PRESETS = [
  { id: 'none', label: 'Libre', suffix: '' },
  {
    id: 'photo',
    label: '35mm Editorial',
    suffix:
      ', raw editorial photograph, 35mm Kodak Portra 400, dramatic rim lighting, shallow depth of field, ultra sharp',
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    suffix:
      ', cyberpunk atmosphere, volumetric neon rain, wet reflections, anamorphic cinema lens, highly detailed',
  },
  {
    id: 'anime',
    label: 'Anime Pro',
    suffix:
      ', high-budget anime key visual, crisp lineart, dramatic cel shading, vibrant atmospheric lighting',
  },
  {
    id: 'oil',
    label: 'Óleo Clásico',
    suffix:
      ', classical oil painting on canvas, expressive brushwork, chiaroscuro lighting, museum masterpiece',
  },
  {
    id: 'noir',
    label: 'Cine Noir',
    suffix:
      ', dramatic black and white film noir still, hard rim lighting, misty shadows, 1950s cinema grain',
  },
];

const QUICK_IDEAS = [
  'Brutalist obsidian temple rising from black water, warm champagne gold interior glow, 35mm',
  'Editorial portrait in dark studio, golden rim light, glass prism reflection, Leica 50mm',
  'Liquid gold and smoked glass sculpture floating over dark mercury ripples, chiaroscuro',
];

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
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<GeneratedImage | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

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

      await db.images.put({
        id: crypto.randomUUID(),
        prompt: finalPrompt,
        negativePrompt: negativePrompt.trim() || undefined,
        modelId: result.modelId,
        width: ratio.width,
        height: ratio.height,
        seed: result.seed,
        dataUrl: result.imageDataUrl,
        createdAt: Date.now(),
      });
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
    await db.images.put({
      ...img,
      id: crypto.randomUUID(),
      width: canvas.width,
      height: canvas.height,
      dataUrl: upscaledUrl,
      createdAt: Date.now(),
    });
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
      await db.images.put({
        id: crypto.randomUUID(),
        prompt: img.prompt,
        negativePrompt: img.negativePrompt,
        modelId: res.modelId,
        width: img.width,
        height: img.height,
        seed: res.seed,
        dataUrl: res.imageDataUrl,
        createdAt: Date.now(),
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="animate-tab-enter relative flex h-full flex-col overflow-hidden bg-[#08090c]">
      {/* Ambient Warm Gold Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[560px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(214,180,124,0.16) 0%, rgba(124,92,44,0.08) 55%, transparent 75%)',
        }}
      />

      {/* Sleek Floating Top Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#08090c]/80 px-5 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-semibold tracking-tight text-[#FAF0DA]">
            Studio <span className="text-[#D6B47C]">· Imágenes</span>
          </span>
          <ModelSelector models={imageModels} selectedId={modelId} onSelect={setModelId} />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSafeMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition ${
              safeMode
                ? 'border-sky-400/35 bg-sky-500/15 text-sky-200'
                : 'border-[#D6B47C]/40 bg-[#D6B47C]/15 text-[#FAF0DA]'
            }`}
          >
            <Shield className="h-3 w-3" />
            Safe Mode: {safeMode ? 'ON' : 'OFF'}
          </button>
          <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
            {images.length} obras
          </span>
        </div>
      </header>

      {/* Main Full-Canvas Gallery Stage */}
      <div className="relative z-10 flex-1 overflow-y-auto px-5 py-6">
        {images.length === 0 && !isGenerating ? (
          <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center text-center">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#D6B47C]/30 bg-[#7C5C2C]/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#DEC08A]">
              Atelier Visual · Local-First
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#FAF0DA] sm:text-4xl">
              Imagina sin filtros<span className="text-[#D6B47C]">.</span>
            </h2>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-400">
              Genera gratis con FLUX.1 Schnell o conecta tu Venice API para usar Lustify v8, Chroma
              y Flux 3. Todas tus obras se guardan solo en tu navegador.
            </p>
            <div className="mt-7 grid w-full gap-2.5 sm:grid-cols-3">
              {QUICK_IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => setPrompt(idea)}
                  className="unbound-bronze-card rounded-2xl p-3.5 text-left text-[11px] leading-relaxed text-zinc-300 transition duration-200 hover:-translate-y-0.5 hover:border-[#DEC08A]/50 hover:text-[#FAF0DA]"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {isGenerating && (
                <div className="unbound-bronze-card flex aspect-square flex-col items-center justify-center rounded-2xl p-6 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-[#DEC08A]" />
                  <p className="mt-3 font-display text-sm font-medium text-[#FAF0DA]">
                    Renderizando obra...
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-zinc-400">
                    {ASPECT_RATIOS[aspectIdx].label} · {STYLE_PRESETS.find((s) => s.id === styleId)?.label}
                  </p>
                </div>
              )}

              {images.map((img) => (
                <div
                  key={img.id}
                  className="animate-modal-pop group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0e1015] transition duration-300 hover:-translate-y-0.5 hover:border-[#DEC08A]/35"
                >
                  <div className="relative aspect-square overflow-hidden bg-black">
                    <img
                      src={img.dataUrl}
                      alt={img.prompt}
                      onClick={() => setLightboxImage(img)}
                      className="h-full w-full cursor-pointer object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/35 to-transparent p-2.5 opacity-0 transition duration-200 group-hover:opacity-100">
                      <span className="font-mono text-[10px] text-[#DEC08A]">
                        {img.width}×{img.height}
                      </span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setLightboxImage(img)}
                          className="rounded-lg bg-black/75 p-1.5 text-zinc-100 backdrop-blur hover:bg-white/20"
                          title="Pantalla completa"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadImage(img)}
                          className="rounded-lg bg-black/75 p-1.5 text-zinc-100 backdrop-blur hover:bg-[#DEC08A] hover:text-zinc-950"
                          title="Descargar"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void db.images.delete(img.id)}
                          className="rounded-lg bg-black/75 p-1.5 text-zinc-100 backdrop-blur hover:bg-rose-500"
                          title="Eliminar"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-2 text-[11px] leading-relaxed text-zinc-300">
                      {img.prompt}
                    </p>
                    <div className="mt-1.5 truncate font-mono text-[10px] text-[#DEC08A]/85">
                      {imageModels.find((m) => m.id === img.modelId)?.name || img.modelId}
                    </div>
                    <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-zinc-500">
                      <button
                        type="button"
                        onClick={() => reuseImageSettings(img)}
                        className="inline-flex items-center gap-1 hover:text-[#DEC08A]"
                      >
                        <RotateCcw className="h-2.5 w-2.5" /> Seed {img.seed}
                      </button>
                      <button
                        type="button"
                        onClick={() => void generateVariation(img)}
                        className="inline-flex items-center gap-1 hover:text-[#FAF0DA]"
                      >
                        <Shuffle className="h-2.5 w-2.5" /> Variar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating Glassmorphic Creation Dock at Bottom */}
      <div className="relative z-10 px-4 pb-4 pt-2">
        <div className="mx-auto max-w-3xl space-y-2">
          {error && (
            <div className="animate-modal-pop flex items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
              {error.toLowerCase().includes('api key') && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-[11px] font-medium text-rose-100"
                >
                  Ajustes
                </button>
              )}
            </div>
          )}

          {showAdvanced && (
            <div className="animate-modal-pop grid gap-3 rounded-2xl border border-[#DEC08A]/20 bg-[#121116]/95 p-3.5 backdrop-blur-xl sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-zinc-400">
                  Negative Prompt
                </label>
                <input
                  type="text"
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  placeholder="blurry, watermark..."
                  className="w-full rounded-lg border border-white/[0.08] bg-black/50 px-2.5 py-1.5 text-xs text-zinc-100 focus:border-[#DEC08A]/50 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-zinc-400">
                  Seed Fija
                </label>
                <input
                  type="number"
                  value={customSeed}
                  onChange={(e) => setCustomSeed(e.target.value)}
                  placeholder="Aleatoria"
                  className="w-full rounded-lg border border-white/[0.08] bg-black/50 px-2.5 py-1.5 text-xs text-zinc-100 focus:border-[#DEC08A]/50 focus:outline-none"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between font-mono text-[10px] uppercase text-zinc-400">
                  <span>Steps</span>
                  <span className="text-[#FAF0DA]">{steps}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={40}
                  value={steps}
                  onChange={(e) => setSteps(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#D6B47C]"
                />
              </div>
            </div>
          )}

          <form
            onSubmit={handleGenerate}
            className="rounded-[24px] border border-[#DEC08A]/20 bg-[#121318]/90 p-3 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-2xl transition focus-within:border-[#DEC08A]/45"
          >
            {/* Style Preset Strip */}
            <div className="mb-2 flex items-center gap-1.5 overflow-x-auto pb-1">
              {STYLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setStyleId(preset.id)}
                  className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition ${
                    styleId === preset.id
                      ? 'bg-[#D6B47C]/20 text-[#FAF0DA] ring-1 ring-[#D6B47C]/45'
                      : 'bg-white/[0.04] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleGenerate();
                }
              }}
              placeholder="Describe la imagen que quieres crear..."
              className="w-full resize-none bg-transparent px-1.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {ASPECT_RATIOS.map((r, idx) => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => setAspectIdx(idx)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition ${
                      aspectIdx === idx
                        ? 'bg-white/15 text-[#FAF0DA]'
                        : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={enhancePromptQuick}
                  disabled={!prompt.trim()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#D6B47C]/25 bg-[#D6B47C]/10 px-2.5 py-1 text-[11px] font-medium text-[#DEC08A] hover:bg-[#D6B47C]/20 disabled:opacity-40"
                >
                  <Sparkles className="h-3 w-3" /> Mejorar
                </button>

                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition ${
                    showAdvanced
                      ? 'bg-[#D6B47C]/20 text-[#FAF0DA]'
                      : 'text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3" /> Avanzado
                </button>
              </div>

              <button
                type="submit"
                disabled={!prompt.trim() || isGenerating}
                className="unbound-gold-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition hover:scale-[1.02] active:scale-95 disabled:opacity-40"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Generando...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-3.5 w-3.5" /> Generar
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="animate-modal-pop flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DEC08A]/20 bg-[#0b0c10] md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-1 items-center justify-center bg-black p-2">
              <img
                src={lightboxImage.dataUrl}
                alt={lightboxImage.prompt}
                className="max-h-[75vh] w-auto rounded-lg object-contain"
              />
            </div>
            <div className="flex w-full flex-col justify-between border-t border-white/[0.08] p-5 md:w-72 md:border-l md:border-t-0">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
                    Detalles de obra
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxImage(null)}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="max-h-48 overflow-y-auto text-xs leading-relaxed text-zinc-200">
                  {lightboxImage.prompt}
                </p>
                <div className="space-y-1 font-mono text-[10px] text-zinc-500">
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
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Prompt copiado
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
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  <Shuffle className="h-3.5 w-3.5" /> Generar variación
                </button>
                <button
                  type="button"
                  onClick={() => void upscale2xLocal(lightboxImage)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" /> Upscale 2× (Local)
                </button>
                <button
                  type="button"
                  onClick={() => reuseImageSettings(lightboxImage)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D6B47C]/35 bg-[#D6B47C]/15 py-2 text-xs font-medium text-[#FAF0DA] hover:bg-[#D6B47C]/25"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reutilizar Seed
                </button>
                <button
                  type="button"
                  onClick={() => downloadImage(lightboxImage)}
                  className="unbound-gold-btn flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold"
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
