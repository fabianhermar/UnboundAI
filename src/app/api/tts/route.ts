import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/api-guard';
import { clampNumber, readJsonBodyWithLimit, sanitizeUpstreamError } from '@/lib/security';

export const runtime = 'nodejs';
export const maxDuration = 45;

interface TtsRequestBody {
  text?: string;
  modelId?: string;
  gender?: 'female' | 'male';
  speed?: number;
  keys?: {
    venice?: string;
  };
}

const ALLOWED_VENICE_TTS_MODELS = new Set([
  'tts-kokoro',
  'tts-elevenlabs-turbo-v2-5',
  'tts-elevenlabs-v3',
  'tts-gradium-v1',
  'tts-minimax-speech-02-hd',
  'tts-gemini-3-1-flash',
]);

function pickVeniceVoice(model: string, gender: 'female' | 'male'): string {
  if (model === 'tts-kokoro') {
    // Kokoro 82M official Spanish voices: ef_dora (female) and em_alex (male)
    return gender === 'male' ? 'em_alex' : 'ef_dora';
  }
  if (model === 'tts-elevenlabs-turbo-v2-5' || model === 'tts-elevenlabs-v3') {
    // ElevenLabs multilingual natural voices
    return gender === 'male' ? 'Brian' : 'Alice';
  }
  if (model === 'tts-gemini-3-1-flash') {
    return gender === 'male' ? 'Puck' : 'Kore';
  }
  return gender === 'male' ? 'em_alex' : 'ef_dora';
}

export async function POST(req: Request) {
  const guard = guardApiRequest(req, 'general');
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBodyWithLimit<TtsRequestBody>(req, 64 * 1024);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }
  const body = parsed.data;

  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 4000) : '';
  if (!text) {
    return NextResponse.json({ error: 'Escribe o selecciona texto para leer.' }, { status: 400 });
  }

  const apiKey = body.keys?.venice?.trim() || process.env.VENICE_API_KEY || '';
  if (!apiKey) {
    return NextResponse.json(
      { error: 'Falta tu API Key de Venice para síntesis neuronal en la nube.' },
      { status: 401 }
    );
  }

  const rawModel = (body.modelId || 'tts-kokoro').replace(/^venice:audio:/, '');
  const model = ALLOWED_VENICE_TTS_MODELS.has(rawModel) ? rawModel : 'tts-kokoro';
  const gender: 'female' | 'male' = body.gender === 'male' ? 'male' : 'female';
  const speed = clampNumber(body.speed, 0.5, 2.0, 1.0);
  const voice = pickVeniceVoice(model, gender);

  try {
    const res = await fetch('https://api.venice.ai/api/v1/audio/speech', {
      method: 'POST',
      signal: AbortSignal.timeout(35_000),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        input: text,
        voice,
        response_format: 'mp3',
        speed,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => 'Error desconocido');
      return NextResponse.json(
        { error: `Venice TTS (${res.status}): ${sanitizeUpstreamError(errText, 200)}` },
        { status: res.status >= 400 && res.status < 500 ? res.status : 502 }
      );
    }

    const audioBuffer = await res.arrayBuffer();
    return new Response(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'audio/mpeg',
        'Cache-Control': 'no-store, max-age=0',
        ...guard.headers,
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo conectar con Venice Audio API.' },
      { status: 502 }
    );
  }
}
