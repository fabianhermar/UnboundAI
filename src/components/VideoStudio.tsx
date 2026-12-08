'use client';

import { useState, useRef } from 'react';
import {
  Loader2,
  AlertCircle,
  Trash2,
  X,
  Play,
  Download,
  Image as ImageIcon,
  Clapperboard,
} from 'lucide-react';
import type { AIModel } from '@/shared/models';
import { db, type AppSettings, type GeneratedVideo } from '@/lib/db';
import { generateVideo } from '@/lib/api';
import { ModelSelector } from './ModelSelector';

interface VideoStudioProps {
  videoModels: AIModel[];
  videos: GeneratedVideo[];
  settings: AppSettings;
  onOpenSettings: () => void;
}

const DIRECTOR_PROMPTS = [
  'Slow orbital drone shot over an obsidian monolith floating above dark ocean waves at dusk',
  'Close-up tracking shot through rain-slicked neon alleyways, anamorphic gold lens flare',
  'Timelapsed golden light sweeping across a minimalist brutalist concrete hall',
] as const;

export function VideoStudio({ videoModels, videos, settings, onOpenSettings }: VideoStudioProps) {
  const [modelId, setModelId] = useState(videoModels[0]?.id || 'video-storyboard-free');
  const [mode, setMode] = useState<'t2v' | 'i2v'>('t2v');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [durationSeconds, setDurationSeconds] = useState(5);
  const [refImage, setRefImage] = useState<string | undefined>(undefined);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const featuredVideo = videos.find((v) => v.id === selectedVideoId) ?? videos[0] ?? null;
  const activeModel = videoModels.find((m) => m.id === modelId);

  async function handleRefImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRefImage(String(reader.result));
      setMode('i2v');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  async function handleGenerate(e?: React.FormEvent) {
    e?.preventDefault();
    if (!prompt.trim() || isGenerating) return;
    setError(null);
    setIsGenerating(true);
    try {
      const res = await generateVideo({
        modelId,
        prompt: prompt.trim(),
        aspectRatio,
        durationSeconds,
        referenceImageDataUrl: refImage,
        settings,
      });

      const id = crypto.randomUUID();
      await db.videos.put({
        id,
        prompt: prompt.trim(),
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
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-[18px] sm:px-8">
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
        {/* LEFT CONTROLS */}
        <form
          onSubmit={handleGenerate}
          className="flex w-full shrink-0 flex-col gap-[26px] border-b border-white/[0.06] px-6 pb-9 pt-7 lg:w-[410px] lg:overflow-y-auto lg:border-b-0 lg:border-r"
        >
          {/* Mode Toggle */}
          <div className="flex rounded-[14px] border border-white/[0.08] bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => setMode('t2v')}
              className={`flex-1 cursor-pointer rounded-[10px] px-3 py-2.5 text-center text-[14px] transition-colors ${
                mode === 't2v'
                  ? 'bg-[#DEC08A]/[0.12] font-semibold text-[#FAF0DA]'
                  : 'font-medium text-[#B4B4BC] hover:text-[#F5F2EB]'
              }`}
            >
              Texto a video
            </button>
            <button
              type="button"
              onClick={() => setMode('i2v')}
              className={`flex-1 cursor-pointer rounded-[10px] px-3 py-2.5 text-center text-[14px] transition-colors ${
                mode === 'i2v'
                  ? 'bg-[#DEC08A]/[0.12] font-semibold text-[#FAF0DA]'
                  : 'font-medium text-[#B4B4BC] hover:text-[#F5F2EB]'
              }`}
            >
              Imagen a video
            </button>
          </div>

          {/* Scene Prompt */}
          <div className="flex flex-col gap-3">
            <label
              htmlFor="vd-prompt"
              className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]"
            >
              ESCENA
            </label>
            <textarea
              id="vd-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe la cámara, el movimiento y la atmósfera de tu escena…"
              className="w-full resize-none rounded-[18px] border border-white/[0.13] bg-[#12141A] p-4 text-[16px] leading-[1.55] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/45 focus:outline-none"
            />
          </div>

          {/* Initial Frame Dropzone */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
              FOTOGRAMA INICIAL
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleRefImage(e)}
              className="hidden"
            />
            {refImage ? (
              <div className="flex items-center justify-between gap-3 rounded-[18px] border border-[#DEC08A]/40 bg-[#0F1116] p-3">
                <div className="flex items-center gap-3">
                  <img
                    src={refImage}
                    alt="Fotograma inicial"
                    className="h-12 w-16 rounded-[10px] object-cover"
                  />
                  <div className="flex flex-col">
                    <span className="text-[14px] font-medium text-[#FAF0DA]">Imagen cargada</span>
                    <span className="text-[12px] text-[#A1A1AA]">Image-to-Video activo</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRefImage(undefined)}
                  className="rounded-[8px] p-1.5 text-[#A1A1AA] hover:bg-white/10 hover:text-[#FB7185]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex cursor-pointer items-center gap-3.5 rounded-[18px] border border-dashed border-white/20 bg-[#0F1116] p-4 text-left transition-colors hover:border-[#DEC08A]/45"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white/[0.04] text-[#B4B4BC]">
                  <ImageIcon className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-medium text-[#E4E4E7]">
                    Arrastra o selecciona una imagen
                  </span>
                  <span className="text-[13px] text-[#A1A1AA]">
                    {mode === 'i2v'
                      ? 'Recomendado para Imagen a video'
                      : 'Opcional para texto a video'}
                  </span>
                </div>
              </button>
            )}
          </div>

          {/* Aspect Ratio & Duration */}
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[12px] tracking-[0.12em] text-[#8B8B95]">
              FORMATO Y DURACIÓN
            </span>
            <div className="flex flex-wrap gap-2.5">
              {(['16:9', '9:16', '1:1'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAspectRatio(r)}
                  className={`flex-1 cursor-pointer rounded-[14px] border px-2 py-[13px] text-[14px] transition-colors ${
                    aspectRatio === r
                      ? 'border-[#DEC08A]/40 bg-[#DEC08A]/[0.08] font-semibold text-[#FAF0DA]'
                      : 'border-white/[0.12] bg-transparent text-[#C9C9D0] hover:border-white/25'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="flex rounded-[14px] border border-white/[0.08] bg-white/[0.04] p-1">
              {[5, 8, 10].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setDurationSeconds(sec)}
                  className={`flex-1 cursor-pointer rounded-[10px] px-3 py-2.5 text-center text-[14px] transition-colors ${
                    durationSeconds === sec
                      ? 'bg-[#DEC08A]/[0.12] font-semibold text-[#FAF0DA]'
                      : 'text-[#B4B4BC] hover:text-[#F5F2EB]'
                  }`}
                >
                  {sec} s
                </button>
              ))}
            </div>
          </div>

          {/* Cost Summary Card */}
          <div className="flex flex-col gap-2.5 rounded-[18px] border border-white/[0.07] bg-[#0F1116] p-[18px]">
            <div className="flex justify-between gap-3 text-[14px]">
              <span className="text-[#A1A1AA]">Modelo</span>
              <span className="font-medium text-[#F5F2EB]">
                {activeModel?.name || 'Storyboard Preview'}
              </span>
            </div>
            <div className="flex justify-between gap-3 text-[14px]">
              <span className="text-[#A1A1AA]">Costo estimado</span>
              <span className="font-semibold text-[#6EE7B7]">
                {activeModel?.isFree !== false ? '$0 · vista previa' : 'Según tu clave API'}
              </span>
            </div>
            <div className="text-[13px] leading-[1.55] text-[#A1A1AA]">
              Prueba gratis con Storyboard Preview ($0) o conecta tu Venice API para renderizar MP4.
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
                <span>Renderizando…</span>
              </>
            ) : (
              <>
                <Play className="h-[19px] w-[19px] fill-current" />
                <span>Renderizar</span>
              </>
            )}
          </button>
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
                MP4 con MiniMax H3 Chili (Uncensored) y Grok Imagine.
              </p>

              <div className="mt-8 grid w-full gap-3 sm:grid-cols-3">
                {DIRECTOR_PROMPTS.map((scene) => (
                  <button
                    key={scene}
                    type="button"
                    onClick={() => setPrompt(scene)}
                    className="cursor-pointer rounded-[18px] border border-white/[0.08] bg-[#0F1116] p-4 text-left text-[13px] leading-[1.55] text-[#B4B4BC] transition-colors hover:border-[#DEC08A]/40 hover:text-[#F5F2EB]"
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

                <div className="relative aspect-video w-full overflow-hidden rounded-[24px] border border-white/[0.1] bg-[#0B0D11]">
                  {isGenerating ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3">
                      <Loader2 className="h-8 w-8 animate-spin text-[#DEC08A]" />
                      <span className="font-display text-[17px] font-medium text-[#FAF0DA]">
                        Renderizando escena ({aspectRatio} · {durationSeconds} s)…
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
