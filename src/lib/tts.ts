export type VoiceGender = 'female' | 'male';

const STORAGE_KEY_GENDER = 'unbound_tts_gender_mx';

/**
 * Official Piper Neural Mexican Spanish (es_MX) ONNX models (100% local in browser via WASM/OPFS).
 * Works identically in Brave, Chrome, Firefox, Edge, and Safari — zero robotic SAPI5 voices!
 */
export const PIPER_MX_VOICES: Record<VoiceGender, { voiceId: 'es_MX-claude-high' | 'es_MX-ald-medium'; label: string }> = {
  female: {
    voiceId: 'es_MX-claude-high',
    label: 'Claudia Neural (Mujer MX)',
  },
  male: {
    voiceId: 'es_MX-ald-medium',
    label: 'Aldo Neural (Hombre MX)',
  },
};

export function getSavedVoiceGender(): VoiceGender {
  if (typeof window === 'undefined') return 'female';
  const val = window.localStorage.getItem(STORAGE_KEY_GENDER);
  return val === 'male' ? 'male' : 'female';
}

export function saveVoiceGender(gender: VoiceGender): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY_GENDER, gender);
}

/**
 * Cleans Markdown, code blocks, URLs, tables, and <think> tags so speech sounds natural.
 */
export function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, ' ')
    .replace(/```[\s\S]*?```/g, ' Bloque de código omitido. ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^\s*\|?[\s:-]+\|[\s|:-]*$/gm, ' ')
    .replace(/\|/g, ', ')
    .replace(/^[#>*\-\d.]+\s+/gm, '')
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 4000);
}

const FEMALE_NAME_HINTS =
  /dalia|paulina|sabina|salome|elena|paloma|sofia|camila|mia|lucia|laura|monica|valeria|catalina|andrea|angelica|tania|yessica|ximena|female|mujer|google español/i;

const MALE_NAME_HINTS =
  /jorge|juan|raul|carlos|alonso|tomas|gonzalo|emilio|diego|mateo|sebas|gerardo|cecilio|liberto|alvaro|pablo|hector|male|hombre/i;

const NEURAL_QUALITY_HINTS = /natural|online|neural|enhanced|premium|google|wavenet|siri/i;
const LEGACY_ROBOTIC_HINTS = /desktop|helena|espeak|festival|compact/i;

export interface RankedVoiceResult {
  voice: SpeechSynthesisVoice | null;
  isNeural: boolean;
  isMexican: boolean;
  fallbackPitch: number;
}

export function pickBestMexicanVoice(
  voices: SpeechSynthesisVoice[],
  gender: VoiceGender
): RankedVoiceResult {
  const spanishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
  if (spanishVoices.length === 0) {
    return {
      voice: null,
      isNeural: false,
      isMexican: false,
      fallbackPitch: gender === 'male' ? 0.92 : 1.0,
    };
  }

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -999;

  for (const v of spanishVoices) {
    const lang = v.lang.toLowerCase();
    const name = v.name;
    let score = 0;

    if (lang === 'es-mx' || /mexico|méxico/i.test(name)) score += 120;
    else if (/^es-(419|us|co|ar|cl|pe|ve|ec|gt|cr|pa|do|pr|uy|bo|py|sv|hn|ni)/i.test(lang)) score += 75;
    else if (lang === 'es') score += 50;
    else score += 15;

    if (NEURAL_QUALITY_HINTS.test(name)) score += 110;
    if (!v.localService) score += 45;
    if (LEGACY_ROBOTIC_HINTS.test(name)) score -= 80;

    const looksMale = MALE_NAME_HINTS.test(name);
    const looksFemale = FEMALE_NAME_HINTS.test(name) && !looksMale;

    if (gender === 'male') {
      if (looksMale) score += 95;
      else if (looksFemale) score -= 55;
    } else {
      if (looksFemale) score += 95;
      else if (looksMale) score -= 55;
    }

    if (gender === 'female' && /dalia/i.test(name)) score += 60;
    if (gender === 'male' && /jorge/i.test(name)) score += 60;

    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }

  const chosen = best ?? spanishVoices[0];
  const isNeural = NEURAL_QUALITY_HINTS.test(chosen.name) || !chosen.localService;
  const isMexican = chosen.lang.toLowerCase() === 'es-mx' || /mexico|méxico/i.test(chosen.name);
  const matchedMale = MALE_NAME_HINTS.test(chosen.name);
  const fallbackPitch = gender === 'male' && !matchedMale ? 0.88 : 1.0;

  return { voice: chosen, isNeural, isMexican, fallbackPitch };
}

function splitIntoSentences(text: string, maxLen = 260): string[] {
  const rawParts = text.match(/[^.!?;\n]+[.!?;\n]*/g) ?? [text];
  const chunks: string[] = [];
  let current = '';

  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if ((current + ' ' + trimmed).trim().length > maxLen && current) {
      chunks.push(current.trim());
      current = trimmed;
    } else {
      current = current ? `${current} ${trimmed}` : trimmed;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

export interface SpeechController {
  stop: () => void;
}

/**
 * Plays natural Mexican Spanish (es-MX) neural speech in ANY browser (including Brave!):
 * 1. Venice Neural TTS (/api/tts -> MP3) when a Venice API key & Venice TTS model are specified.
 * 2. Local Piper Neural VITS TTS in browser via WASM/ONNX (es_MX-claude-high / es_MX-ald-medium, $0, cached in OPFS).
 * 3. Browser speechSynthesis fallback only if both neural engines fail or user explicitly overrides with a browser voice.
 */
export async function speakNaturalSpanish(opts: {
  text: string;
  gender: VoiceGender;
  rate?: number;
  pitch?: number;
  overrideVoiceName?: string;
  veniceApiKey?: string;
  veniceModelId?: string;
  appAccessToken?: string;
  onStatus?: (status: string) => void;
  onStart?: (engineLabel: string) => void;
  onAudioUrl?: (url: string) => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
}): Promise<SpeechController> {
  const clean = cleanTextForSpeech(opts.text);
  if (!clean) {
    opts.onEnd?.();
    return { stop: () => {} };
  }

  let stopped = false;
  let activeAudio: HTMLAudioElement | null = null;
  const createdUrls: string[] = [];

  const stop = () => {
    stopped = true;
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.src = '';
      activeAudio = null;
    }
    for (const url of createdUrls) {
      URL.revokeObjectURL(url);
    }
    createdUrls.length = 0;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // 1. Venice Cloud Neural TTS directly from browser if Venice key + Venice TTS model requested
  if (opts.veniceApiKey?.trim() && opts.veniceModelId) {
    try {
      opts.onStatus?.('Generando audio neuronal (Venice)...');
      const rawModel = opts.veniceModelId.replace(/^venice:audio:/, '');
      const allowedModels = new Set([
        'tts-kokoro',
        'tts-elevenlabs-turbo-v2-5',
        'tts-elevenlabs-v3',
        'tts-gradium-v1',
        'tts-minimax-speech-02-hd',
        'tts-gemini-3-1-flash',
      ]);
      const model = allowedModels.has(rawModel) ? rawModel : 'tts-kokoro';
      const voice =
        model === 'tts-elevenlabs-turbo-v2-5' || model === 'tts-elevenlabs-v3'
          ? opts.gender === 'male'
            ? 'Brian'
            : 'Alice'
          : model === 'tts-gemini-3-1-flash'
            ? opts.gender === 'male'
              ? 'Puck'
              : 'Kore'
            : opts.gender === 'male'
              ? 'em_alex'
              : 'ef_dora';
      const speed = Math.min(2.0, Math.max(0.5, opts.rate ?? 1.0));

      const res = await fetch('https://api.venice.ai/api/v1/audio/speech', {
        method: 'POST',
        signal: AbortSignal.timeout(35_000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${opts.veniceApiKey.trim()}`,
        },
        body: JSON.stringify({
          model,
          input: clean,
          voice,
          response_format: 'mp3',
          speed,
        }),
      });

      if (res.ok && !stopped) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        createdUrls.push(url);
        opts.onAudioUrl?.(url);
        const audio = new Audio(url);
        activeAudio = audio;
        audio.onended = () => opts.onEnd?.();
        audio.onerror = () => {
          opts.onError?.('Error al reproducir el audio neuronal.');
          opts.onEnd?.();
        };
        opts.onStart?.(
          `Venice Neural (${opts.gender === 'male' ? 'Hombre' : 'Mujer'} · es-MX)`
        );
        await audio.play();
        return { stop };
      }
    } catch {
      // Fall through cleanly to local Piper neural TTS
    }
  }

  if (stopped) return { stop };

  // 2. Local Piper Neural Mexican Spanish (es_MX-claude-high / es_MX-ald-medium) — $0, works in Brave!
  if (!opts.overrideVoiceName) {
    try {
      const piperPreset = PIPER_MX_VOICES[opts.gender];
      opts.onStatus?.(`Preparando ${piperPreset.label}...`);

      const piper = await import('@mintplex-labs/piper-tts-web');
      if (stopped) return { stop };

      const chunks = splitIntoSentences(clean, 280);
      const playbackRate = opts.rate ?? 1.0;

      const synthesizeChunk = async (chunkText: string, isFirst: boolean): Promise<Blob> => {
        return piper.predict(
          { text: chunkText, voiceId: piperPreset.voiceId },
          (progress) => {
            if (stopped || !isFirst) return;
            if (progress.total > 0) {
              const pct = Math.min(99, Math.round((progress.loaded * 100) / progress.total));
              opts.onStatus?.(`Descargando voz MX (${pct}%)...`);
            }
          }
        );
      };

      // Kick off synthesis of the first chunk immediately
      let nextBlobPromise: Promise<Blob> | null = synthesizeChunk(chunks[0], true);

      for (let i = 0; i < chunks.length; i++) {
        if (stopped || !nextBlobPromise) break;
        if (i === 0) {
          opts.onStatus?.(`Sintetizando ${piperPreset.label}...`);
        }

        const wavBlob = await nextBlobPromise;
        if (stopped) break;

        // Pre-synthesize the next chunk in parallel while this chunk plays
        nextBlobPromise = i + 1 < chunks.length ? synthesizeChunk(chunks[i + 1], false) : null;

        const url = URL.createObjectURL(wavBlob);
        createdUrls.push(url);
        if (i === 0) {
          opts.onAudioUrl?.(url);
          opts.onStart?.(piperPreset.label);
        }

        await new Promise<void>((resolve) => {
          if (stopped) {
            resolve();
            return;
          }
          const audio = new Audio(url);
          audio.playbackRate = playbackRate;
          activeAudio = audio;
          audio.onended = () => resolve();
          audio.onerror = () => resolve();
          audio.play().catch(() => resolve());
        });
      }

      if (!stopped) opts.onEnd?.();
      return { stop };
    } catch {
      // Fall back to browser speechSynthesis only if WASM/OPFS fails
    }
  }

  if (stopped) return { stop };

  // 3. Fallback: Browser speechSynthesis
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    opts.onError?.('Tu navegador no soporta síntesis de voz.');
    opts.onEnd?.();
    return { stop };
  }

  window.speechSynthesis.cancel();
  const voices = window.speechSynthesis.getVoices();
  const override = opts.overrideVoiceName
    ? voices.find((v) => v.name === opts.overrideVoiceName) ?? null
    : null;
  const ranked = override
    ? {
        voice: override,
        isNeural: NEURAL_QUALITY_HINTS.test(override.name) || !override.localService,
        isMexican: override.lang.toLowerCase() === 'es-mx',
        fallbackPitch: 1.0,
      }
    : pickBestMexicanVoice(voices, opts.gender);

  const chunks = splitIntoSentences(clean, 220);
  const effectiveRate = opts.rate ?? 1.02;
  const effectivePitch = opts.pitch ?? ranked.fallbackPitch;

  const voiceLabel = ranked.voice
    ? `${ranked.voice.name.slice(0, 26)} (${ranked.isMexican ? 'es-MX' : ranked.voice.lang})`
    : opts.gender === 'male'
    ? 'Hombre es-MX'
    : 'Mujer es-MX';

  opts.onStart?.(voiceLabel);

  let idx = 0;
  const speakNext = () => {
    if (stopped || idx >= chunks.length) {
      if (!stopped) opts.onEnd?.();
      return;
    }
    const utter = new SpeechSynthesisUtterance(chunks[idx]);
    if (ranked.voice) {
      utter.voice = ranked.voice;
      utter.lang = ranked.voice.lang || 'es-MX';
    } else {
      utter.lang = 'es-MX';
    }
    utter.rate = effectiveRate;
    utter.pitch = effectivePitch;
    utter.onend = () => {
      idx++;
      speakNext();
    };
    utter.onerror = () => {
      if (!stopped) opts.onEnd?.();
    };
    window.speechSynthesis.speak(utter);
  };

  speakNext();
  return { stop };
}
