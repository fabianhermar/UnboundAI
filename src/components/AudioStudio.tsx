'use client';

import { useEffect, useState } from 'react';
import { Volume2, Square, Mic, MicOff, AudioWaveform } from 'lucide-react';

const WAVE_BARS = [
  0.35, 0.7, 0.5, 0.95, 0.6, 0.85, 0.4, 1, 0.55, 0.8, 0.45, 0.9, 0.65, 0.75, 0.5, 0.88, 0.4, 0.72,
  0.6, 0.92, 0.48, 0.78, 0.52, 0.64,
];

export function AudioStudio() {
  const [text, setText] = useState(
    'Bienvenido a UnboundAI. Tu voz y tus textos se procesan de forma privada, instantánea y sin restricciones.'
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isDictating, setIsDictating] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (!selectedVoice && list.length > 0) {
        const es = list.find((v) => v.lang.toLowerCase().startsWith('es'));
        setSelectedVoice((es ?? list[0]).name);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [selectedVoice]);

  function handleSpeak() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = voices.find((v) => v.name === selectedVoice);
    if (voice) utter.voice = voice;
    utter.rate = rate;
    utter.pitch = pitch;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  }

  function handleStop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }

  function handleDictate() {
    if (typeof window === 'undefined') return;
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        start: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      alert('Tu navegador no soporta reconocimiento de voz.');
      return;
    }
    const rec = new SR();
    rec.lang = 'es-ES';
    rec.onresult = (e) => {
      const t = e.results[0]?.[0]?.transcript ?? '';
      if (t) setText((prev) => `${prev}\n${t}`.trim());
    };
    rec.onend = () => setIsDictating(false);
    setIsDictating(true);
    rec.start();
  }

  const activeWave = isSpeaking || isDictating;

  return (
    <div className="animate-tab-enter relative flex h-full flex-col overflow-hidden bg-[#08090c]">
      {/* Ambient Gold Acoustic Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 h-80 w-[520px] -translate-x-1/2 rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(214,180,124,0.18) 0%, rgba(124,92,44,0.08) 55%, transparent 75%)',
        }}
      />

      <header className="relative z-10 flex items-center justify-between border-b border-white/[0.06] bg-[#08090c]/85 px-6 py-4 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <AudioWaveform className="h-4 w-4 text-[#DEC08A]" />
          <h2 className="font-display text-lg font-semibold tracking-tight text-[#FAF0DA]">
            Audio y Voz <span className="text-[#D6B47C]">· Consola Acústica</span>
          </h2>
        </div>
        <span className="rounded-full border border-[#D6B47C]/30 bg-[#D6B47C]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FAF0DA]">
          STT / TTS Local · $0
        </span>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center overflow-y-auto p-6">
        <div className="unbound-bronze-card w-full max-w-2xl space-y-6 rounded-3xl p-6 sm:p-8 shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
          {/* Animated Live Acoustic Waveform Visualizer */}
          <div className="flex h-24 items-center justify-center gap-1.5 rounded-2xl border border-[#DEC08A]/15 bg-black/50 px-6">
            {WAVE_BARS.map((height, idx) => (
              <span
                key={idx}
                style={{
                  height: `${Math.round(height * 64)}px`,
                  animationDelay: `${(idx % 7) * 90}ms`,
                }}
                className={`w-1.5 rounded-full transition-all duration-300 ${
                  activeWave
                    ? 'animate-wave-bar bg-gradient-to-t from-[#7C5C2C] via-[#D6B47C] to-[#FAF0DA]'
                    : 'bg-white/15'
                }`}
              />
            ))}
          </div>

          {/* Script Textarea */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DEC08A]">
                Guion / Texto para narración
              </label>
              <span className="font-mono text-[10px] text-zinc-500">{text.length} caracteres</span>
            </div>
            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full resize-none rounded-2xl border border-white/[0.08] bg-black/55 p-4 text-sm leading-relaxed text-[#FAF0DA] focus:border-[#DEC08A]/50 focus:outline-none"
            />
          </div>

          {/* Acoustic Controls */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                Voz del motor
              </label>
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2.5 text-xs text-[#FAF0DA] focus:border-[#DEC08A]/50 focus:outline-none"
              >
                {voices.map((v) => (
                  <option key={`${v.name}-${v.lang}`} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between font-mono text-[10px] uppercase text-zinc-400">
                <span>Velocidad</span>
                <span className="text-[#FAF0DA]">{rate.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.8}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full accent-[#D6B47C]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex justify-between font-mono text-[10px] uppercase text-zinc-400">
                <span>Tono</span>
                <span className="text-[#FAF0DA]">{pitch.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.6}
                step={0.1}
                value={pitch}
                onChange={(e) => setPitch(Number(e.target.value))}
                className="w-full accent-[#D6B47C]"
              />
            </div>
          </div>

          {/* Primary Tactile Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={handleDictate}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition ${
                isDictating
                  ? 'border-rose-400/50 bg-rose-500/20 text-rose-200 animate-pulse'
                  : 'border-white/12 bg-white/[0.04] text-zinc-200 hover:border-[#DEC08A]/40 hover:text-[#FAF0DA]'
              }`}
            >
              {isDictating ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-[#DEC08A]" />}
              {isDictating ? 'Escuchando micrófono...' : 'Dictar por micrófono (STT)'}
            </button>

            {isSpeaking ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-2 rounded-full bg-rose-500/20 px-6 py-2.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-500/40 transition hover:bg-rose-500/30"
              >
                <Square className="h-3.5 w-3.5 fill-current" /> Detener reproducción
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSpeak}
                disabled={!text.trim()}
                className="unbound-gold-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition hover:scale-[1.02] active:scale-95 disabled:opacity-40"
              >
                <Volume2 className="h-4 w-4" /> Reproducir narración
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
