'use client';

import { useState, useRef } from 'react';
import {
  Film,
  Loader2,
  AlertCircle,
  Trash2,
  Upload,
  X,
  Play,
  Download,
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
];

export function VideoStudio({ videoModels, videos, settings, onOpenSettings }: VideoStudioProps) {
  const [modelId, setModelId] = useState(videoModels[0]?.id || 'video-storyboard-free');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [durationSeconds, setDurationSeconds] = useState(5);
  const [refImage, setRefImage] = useState<string | undefined>(undefined);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const featuredVideo = videos.find((v) => v.id === selectedVideoId) ?? videos[0] ?? null;

  async function handleRefImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRefImage(String(reader.result));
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
    <div className="animate-tab-enter relative flex h-full flex-col overflow-hidden bg-[#07080b]">
      {/* Warm Cinema Backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(214,180,124,0.14) 0%, rgba(124,92,44,0.08) 60%, transparent 75%)',
        }}
      />

      {/* Top Cinema Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#07080b]/80 px-5 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-semibold tracking-tight text-[#FAF0DA]">
            Video <span className="text-[#D6B47C]">Studio</span>
          </span>
          <ModelSelector models={videoModels} selectedId={modelId} onSelect={setModelId} />
        </div>
        <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
          Texto-a-Video · Imagen-a-Video · {videos.length} clip(s)
        </span>
      </header>

      {/* Center Cinema Theater Stage */}
      <div className="relative z-10 flex-1 overflow-y-auto px-5 py-6">
        {!featuredVideo && !isGenerating ? (
          <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D6B47C]/30 bg-[#7C5C2C]/15 text-[#DEC08A]">
              <Clapperboard className="h-6 w-6" />
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#FAF0DA] sm:text-4xl">
              Dirección cinematográfica IA<span className="text-[#D6B47C]">.</span>
            </h2>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-400">
              Prueba gratis con Storyboard Preview ($0) o conecta tu Venice API para renderizar MP4
              con MiniMax H3 Chili (Uncensored) y Grok Imagine.
            </p>
            <div className="mt-7 grid w-full gap-2.5 sm:grid-cols-3">
              {DIRECTOR_PROMPTS.map((scene) => (
                <button
                  key={scene}
                  type="button"
                  onClick={() => setPrompt(scene)}
                  className="unbound-bronze-card rounded-2xl p-3.5 text-left text-[11px] leading-relaxed text-zinc-300 transition duration-200 hover:-translate-y-0.5 hover:border-[#DEC08A]/50 hover:text-[#FAF0DA]"
                >
                  {scene}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-5">
            {/* Widescreen Theater Frame */}
            <div className="overflow-hidden rounded-2xl border border-[#DEC08A]/20 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
              <div className="relative aspect-video w-full bg-[#090a0d]">
                {isGenerating ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-[#DEC08A]" />
                    <span className="font-display text-sm text-[#FAF0DA]">
                      Renderizando escena ({aspectRatio} · {durationSeconds}s)...
                    </span>
                  </div>
                ) : featuredVideo?.videoUrl ? (
                  <video
                    src={featuredVideo.videoUrl}
                    controls
                    autoPlay
                    loop
                    className="h-full w-full object-contain"
                  />
                ) : featuredVideo?.posterDataUrl ? (
                  <div className="group relative h-full w-full overflow-hidden">
                    <img
                      src={featuredVideo.posterDataUrl}
                      alt={featuredVideo.prompt}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#DEC08A]/35 bg-black/75 px-3 py-1 font-mono text-[10px] text-[#FAF0DA] backdrop-blur">
                      <Play className="h-3 w-3 text-[#DEC08A]" /> Storyboard ·{' '}
                      {featuredVideo.aspectRatio} · {featuredVideo.durationSeconds}s
                    </div>
                  </div>
                ) : null}
              </div>

              {featuredVideo && !isGenerating && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#0d0e13] px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-0.5 font-mono text-[10px] text-[#DEC08A]">
                      Modelo: {videoModels.find((m) => m.id === featuredVideo.modelId)?.name || featuredVideo.modelId}
                    </div>
                    <p className="truncate text-xs text-zinc-200">{featuredVideo.prompt}</p>
                    {featuredVideo.notice && (
                      <p className="mt-0.5 text-[11px] text-[#DEC08A]/80">{featuredVideo.notice}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {(featuredVideo.videoUrl || featuredVideo.posterDataUrl) && (
                      <a
                        href={featuredVideo.videoUrl || featuredVideo.posterDataUrl}
                        download={`unbound-video-${featuredVideo.id.slice(0, 6)}.${
                          featuredVideo.videoUrl ? 'mp4' : 'png'
                        }`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#DEC08A]/35 bg-[#D6B47C]/15 px-3 py-1 text-[11px] font-medium text-[#FAF0DA] hover:bg-[#D6B47C]/25"
                      >
                        <Download className="h-3 w-3" /> Descargar
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void db.videos.delete(featuredVideo.id)}
                      className="rounded-full border border-white/10 p-1.5 text-zinc-400 hover:bg-rose-500/20 hover:text-rose-300"
                      title="Eliminar clip"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Filmstrip Selector */}
            {videos.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {videos.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVideoId(v.id)}
                    className={`relative h-16 w-28 shrink-0 overflow-hidden rounded-xl border transition ${
                      featuredVideo?.id === v.id
                        ? 'border-[#DEC08A] ring-2 ring-[#DEC08A]/30'
                        : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {v.posterDataUrl ? (
                      <img src={v.posterDataUrl} alt={v.prompt} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-zinc-900 font-mono text-[10px] text-zinc-400">
                        {v.durationSeconds}s
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Director Dock */}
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

          <form
            onSubmit={handleGenerate}
            className="rounded-[24px] border border-[#DEC08A]/20 bg-[#121318]/90 p-3 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-2xl focus-within:border-[#DEC08A]/45"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleRefImage(e)}
              className="hidden"
            />

            {refImage && (
              <div className="mb-2 inline-flex items-center gap-2 rounded-xl border border-[#DEC08A]/30 bg-black/50 p-1.5 pr-2.5">
                <img src={refImage} alt="Fotograma" className="h-9 w-14 rounded-lg object-cover" />
                <span className="font-mono text-[10px] text-[#FAF0DA]">Image-to-Video</span>
                <button
                  type="button"
                  onClick={() => setRefImage(undefined)}
                  className="rounded p-0.5 text-zinc-400 hover:text-rose-400"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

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
              placeholder="Describe la cámara, el movimiento y la atmósfera de tu escena..."
              className="w-full resize-none bg-transparent px-1.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]"
                >
                  <Upload className="h-3 w-3 text-[#DEC08A]" /> Fotograma
                </button>

                {(['16:9', '9:16', '1:1'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAspectRatio(r)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition ${
                      aspectRatio === r
                        ? 'bg-white/15 text-[#FAF0DA]'
                        : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}

                {[5, 8, 10].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDurationSeconds(sec)}
                    className={`rounded-full px-2 py-1 font-mono text-[10px] transition ${
                      durationSeconds === sec
                        ? 'bg-[#D6B47C]/20 text-[#FAF0DA]'
                        : 'text-zinc-500 hover:text-zinc-200'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!prompt.trim() || isGenerating}
                className="unbound-gold-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition hover:scale-[1.02] active:scale-95 disabled:opacity-40"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Renderizando...
                  </>
                ) : (
                  <>
                    <Film className="h-3.5 w-3.5" /> Renderizar
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
