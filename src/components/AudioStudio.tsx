'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Square,
  Mic,
  MicOff,
  Download,
  AlertCircle,
  Check,
  Copy,
} from 'lucide-react';
import type { AIModel } from '@/shared/models';
import type { AppSettings } from '@/lib/db';
import {
  getSavedVoiceGender,
  saveVoiceGender,
  speakNaturalSpanish,
  type SpeechController,
  type VoiceGender,
} from '@/lib/tts';
import { ModelSelector } from './ModelSelector';

interface AudioStudioProps {
  audioModels?: AIModel[];
  settings?: AppSettings;
}

const WAVE_BARS = Array.from({ length: 48 }, (_, i) => ({
  h: Math.round(8 + 58 * Math.abs(Math.sin(i * 0.5) * Math.cos(i * 0.17))),
  o: Number((0.4 + 0.6 * Math.abs(Math.sin(i * 0.27))).toFixed(2)),
}));

export function AudioStudio({ audioModels = [], settings }: AudioStudioProps) {
  const [modelId, setModelId] = useState(audioModels[0]?.id || 'local-browser-tts');
  const [text, setText] = useState(
    'Bienvenido a UnboundAI. Tu voz y tus textos se procesan de forma privada, instantánea y sin restricciones.'
  );
  const [transcript, setTranscript] = useState('');
  const [gender, setGender] = useState<VoiceGender>(() => getSavedVoiceGender());
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [overrideVoice, setOverrideVoice] = useState<string>('auto');
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [activeEngineLabel, setActiveEngineLabel] = useState<string>('');
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const speechRef = useRef<SpeechController | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      speechRef.current?.stop();
      recognitionRef.current?.stop();
      window.speechSynthesis.cancel();
    };
  }, []);

  const spanishVoices = useMemo(
    () => voices.filter((v) => v.lang.toLowerCase().startsWith('es')),
    [voices]
  );

  const isVeniceTts = modelId.startsWith('venice:audio:tts-');
  const estimatedSeconds = Math.max(1, Math.round(text.trim().length / (15 * rate)));

  function handleSelectGender(next: VoiceGender) {
    setGender(next);
    saveVoiceGender(next);
    setOverrideVoice('auto');
  }

  async function handleSpeak() {
    if (!text.trim()) return;
    setError(null);
    speechRef.current?.stop();
    speechRef.current = null;
    setGeneratedAudioUrl(null);
    setIsSpeaking(true);

    const veniceKey = settings?.veniceKey?.trim();
    if (isVeniceTts && !veniceKey) {
      setError(
        'Este modelo neuronal de Venice requiere tu Venice API Key en Ajustes. Se usará la mejor voz local en Español México ($0).'
      );
    }

    const controller = await speakNaturalSpanish({
      text,
      gender,
      rate,
      pitch: overrideVoice === 'auto' ? undefined : pitch,
      overrideVoiceName: overrideVoice === 'auto' ? undefined : overrideVoice,
      veniceApiKey: isVeniceTts && veniceKey ? veniceKey : undefined,
      veniceModelId: isVeniceTts ? modelId : undefined,
      appAccessToken: settings?.appAccessToken,
      onStatus: (status) => setActiveEngineLabel(status),
      onStart: (label) => setActiveEngineLabel(label),
      onAudioUrl: (url) => setGeneratedAudioUrl(url),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setError(msg);
        setIsSpeaking(false);
      },
    });
    speechRef.current = controller;
  }

  function handleStop() {
    speechRef.current?.stop();
    speechRef.current = null;
    setIsSpeaking(false);
  }

  function handleToggleDictate() {
    if (typeof window === 'undefined') return;
    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setError('Tu navegador no soporta reconocimiento de voz (usa Chrome o Edge).');
      return;
    }
    const rec = new SR();
    rec.lang = 'es-MX';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const t = e.results[0]?.[0]?.transcript ?? '';
      if (t) {
        setTranscript((prev) => (prev ? `${prev} ${t}` : t));
      }
    };
    rec.onend = () => setIsDictating(false);
    rec.onerror = () => setIsDictating(false);
    recognitionRef.current = rec;
    setIsDictating(true);
    rec.start();
  }

  async function copyTranscriptText() {
    if (!transcript.trim()) return;
    await navigator.clipboard.writeText(transcript);
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 1500);
  }

  const activeWave = isSpeaking || isDictating;

  return (
    <div className="animate-tab-enter flex h-full flex-col overflow-hidden bg-[#07070A] text-[#F5F2EB]">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-[18px] sm:px-8">
        <div className="flex items-baseline gap-3.5">
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em]">
            Audio y voz
          </h1>
          <span className="text-[14px] text-[#A1A1AA]">Consola acústica</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {audioModels.length > 0 && (
            <ModelSelector models={audioModels} selectedId={modelId} onSelect={setModelId} compact />
          )}
          <span className="inline-flex items-center gap-2.5 rounded-[12px] border border-[#34D399]/20 bg-[#34D399]/[0.07] px-3.5 py-[9px] text-[14px] font-medium text-[#6EE7B7]">
            <span className="h-2 w-2 rounded-full bg-[#34D399]" />
            <span>{activeEngineLabel || 'STT / TTS local · $0'}</span>
          </span>
        </div>
      </header>

      {/* Main 2-Column Cards */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-8">
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-start gap-6 lg:grid-cols-2">
          {/* NARRACIÓN (TTS) */}
          <section className="flex flex-col gap-[26px] rounded-[28px] border border-white/[0.08] bg-[#0F1116] p-7">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[12px] tracking-[0.12em] text-[#DEC08A]">
                NARRACIÓN
              </span>
              <h2 className="font-display text-[28px] font-semibold tracking-[-0.025em]">
                Convierte texto en voz
              </h2>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-[14px] border border-[#D6B47C]/30 bg-[#D6B47C]/10 px-3.5 py-2.5 text-[13px] text-[#FAF0DA]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DEC08A]" />
                <span>{error}</span>
              </div>
            )}

            {/* Script */}
            <div className="flex flex-col gap-2.5">
              <div className="flex justify-between text-[14px] text-[#D4D4D8]">
                <label htmlFor="au-text">Guion</label>
                <span className="font-mono text-[12px] text-[#A1A1AA]">
                  {text.length} caracteres · ≈ {estimatedSeconds} s
                </span>
              </div>
              <textarea
                id="au-text"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full resize-none rounded-[18px] border border-white/[0.13] bg-[#12141A] p-4 text-[16px] leading-[1.55] text-[#F5F2EB] placeholder-[#8B8B95] focus:border-[#DEC08A]/45 focus:outline-none"
              />
            </div>

            {/* Engine Voices */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[14px] text-[#D4D4D8]">Voz del motor</span>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectGender('female')}
                  className={`flex flex-1 cursor-pointer items-center gap-2.5 rounded-[14px] border px-3.5 py-3 text-[14px] transition-colors ${
                    gender === 'female'
                      ? 'border-[#DEC08A]/40 bg-[#DEC08A]/[0.08] font-semibold text-[#FAF0DA]'
                      : 'border-white/[0.12] bg-transparent text-[#C9C9D0] hover:border-white/25'
                  }`}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Mujer (es-MX)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGender('male')}
                  className={`flex flex-1 cursor-pointer items-center gap-2.5 rounded-[14px] border px-3.5 py-3 text-[14px] transition-colors ${
                    gender === 'male'
                      ? 'border-[#DEC08A]/40 bg-[#DEC08A]/[0.08] font-semibold text-[#FAF0DA]'
                      : 'border-white/[0.12] bg-transparent text-[#C9C9D0] hover:border-white/25'
                  }`}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Hombre (es-MX)</span>
                </button>
              </div>

              {!isVeniceTts && spanishVoices.length > 0 && (
                <select
                  value={overrideVoice}
                  onChange={(e) => setOverrideVoice(e.target.value)}
                  className="mt-1 w-full rounded-[12px] border border-white/[0.12] bg-[#08090C] px-3.5 py-2.5 text-[13px] text-[#D4D4D8] focus:border-[#DEC08A]/50 focus:outline-none"
                >
                  <option value="auto">Automática (Piper Neural es-MX · Local $0)</option>
                  {spanishVoices.map((v) => (
                    <option key={`${v.name}-${v.lang}`} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Sliders */}
            <div className="flex flex-wrap gap-6">
              <div className="flex min-w-[160px] flex-1 flex-col gap-2">
                <div className="flex justify-between text-[14px] text-[#D4D4D8]">
                  <label htmlFor="au-speed">Velocidad</label>
                  <span className="font-mono text-[#DEC08A]">{rate.toFixed(1)}×</span>
                </div>
                <input
                  id="au-speed"
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full accent-[#DEC08A]"
                />
                <div className="flex justify-between font-mono text-[12px] text-[#8B8B95]">
                  <span>0.5×</span>
                  <span>2.0×</span>
                </div>
              </div>

              <div className="flex min-w-[160px] flex-1 flex-col gap-2">
                <div className="flex justify-between text-[14px] text-[#D4D4D8]">
                  <label htmlFor="au-pitch">Tono</label>
                  <span className="font-mono text-[#DEC08A]">{pitch.toFixed(1)}</span>
                </div>
                <input
                  id="au-pitch"
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={pitch}
                  onChange={(e) => setPitch(Number(e.target.value))}
                  className="w-full accent-[#DEC08A]"
                />
                <div className="flex justify-between font-mono text-[12px] text-[#8B8B95]">
                  <span>Grave</span>
                  <span>Agudo</span>
                </div>
              </div>
            </div>

            {generatedAudioUrl && (
              <div className="flex items-center gap-3 rounded-[16px] border border-[#DEC08A]/25 bg-[#0B0D11] p-3">
                <audio controls src={generatedAudioUrl} className="h-9 flex-1" />
                <a
                  href={generatedAudioUrl}
                  download={`unbound-tts-${gender}.mp3`}
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/[0.12] px-3 py-2 text-[12px] font-medium text-[#E4E4E7] hover:bg-white/[0.06]"
                >
                  <Download className="h-3.5 w-3.5" /> MP3
                </a>
              </div>
            )}

            {isSpeaking ? (
              <button
                type="button"
                onClick={handleStop}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[16px] border border-[#FB7185]/40 bg-[#FB7185]/20 px-6 py-[17px] text-[16px] font-semibold text-[#FFE4E6] transition-colors hover:bg-[#FB7185]/30"
              >
                <Square className="h-[18px] w-[18px] fill-current" />
                <span>Detener reproducción</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSpeak()}
                disabled={!text.trim()}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-[16px] bg-[#D6B47C] px-6 py-[17px] text-[16px] font-semibold text-[#050507] transition-colors hover:bg-[#DEC08A] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Play className="h-[18px] w-[18px] fill-current" />
                <span>Reproducir narración</span>
              </button>
            )}
          </section>

          {/* DICTADO (STT) */}
          <section className="flex flex-col gap-[26px] rounded-[28px] border border-white/[0.08] bg-[#0F1116] p-7">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[12px] tracking-[0.12em] text-[#DEC08A]">DICTADO</span>
              <h2 className="font-display text-[28px] font-semibold tracking-[-0.025em]">
                Habla y escribimos por ti
              </h2>
            </div>

            {/* Acoustic Mic Panel */}
            <div className="flex flex-col items-center gap-[18px] rounded-[22px] border border-white/[0.07] bg-[#0B0D11] px-4 py-7">
              <div className="relative flex h-24 w-24 items-center justify-center">
                {isDictating && (
                  <span className="animate-ub-ring absolute inset-0 rounded-full border-2 border-[#DEC08A]" />
                )}
                <button
                  type="button"
                  onClick={handleToggleDictate}
                  aria-label={isDictating ? 'Detener dictado' : 'Dictar por micrófono'}
                  className={`relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95 ${
                    isDictating
                      ? 'bg-[#FB7185] text-[#050507]'
                      : 'bg-[#D6B47C] text-[#050507] hover:bg-[#DEC08A]'
                  }`}
                >
                  {isDictating ? (
                    <MicOff className="h-8 w-8" strokeWidth={1.9} />
                  ) : (
                    <Mic className="h-8 w-8" strokeWidth={1.9} />
                  )}
                </button>
              </div>

              <div className="flex h-[72px] w-full items-center justify-center gap-[3px]">
                {WAVE_BARS.map((b, idx) => (
                  <span
                    key={idx}
                    className={`max-w-[5px] flex-1 rounded-[3px] bg-[#DEC08A] transition-opacity ${
                      activeWave ? 'animate-wave-bar' : ''
                    }`}
                    style={{
                      height: `${b.h}px`,
                      opacity: activeWave ? b.o : b.o * 0.45,
                      animationDelay: `${(idx % 9) * 80}ms`,
                    }}
                  />
                ))}
              </div>

              <span className="text-[14px] text-[#A1A1AA]">
                {isDictating
                  ? 'Escuchando… pulsa de nuevo para terminar'
                  : 'Pulsa el micrófono para dictar en español'}
              </span>
            </div>

            {/* Transcription Output */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[14px] text-[#D4D4D8]">Transcripción</span>
              <div className="min-h-[110px] rounded-[18px] border border-white/[0.13] bg-[#12141A] p-4 text-[16px] leading-[1.6] text-[#F5F2EB]">
                {transcript ? (
                  transcript
                ) : (
                  <span className="text-[#8B8B95]">
                    Tu dictado aparecerá aquí cuando pulses el micrófono.
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] text-[#A1A1AA]">
                  El dictado se procesa en tu dispositivo.
                </span>
                <div className="flex items-center gap-3">
                  {transcript && (
                    <button
                      type="button"
                      onClick={() => void copyTranscriptText()}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-medium text-[#D4D4D8] hover:text-[#FAF0DA]"
                    >
                      {copiedTranscript ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#34D399]" /> Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copiar
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!transcript.trim()}
                    onClick={() => {
                      if (transcript.trim()) setText(transcript.trim());
                    }}
                    className="cursor-pointer text-[14px] font-semibold text-[#DEC08A] transition-colors hover:text-[#FAF0DA] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Pasar a narración
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
