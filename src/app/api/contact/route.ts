import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/api-guard';
import { readJsonBodyWithLimit } from '@/lib/security';

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  topic?: unknown;
  message?: unknown;
  _website?: unknown;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const guard = guardApiRequest(req, 'general', { skipAuth: true });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBodyWithLimit<ContactPayload>(req, 16 * 1024);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: parsed.status, headers: guard.headers }
    );
  }

  // Honeypot field for anti-spam without intrusive CAPTCHAs
  if (typeof parsed.data._website === 'string' && parsed.data._website.trim().length > 0) {
    return NextResponse.json(
      { ok: true, message: 'Mensaje recibido.' },
      { status: 200, headers: guard.headers }
    );
  }

  const name = typeof parsed.data.name === 'string' ? parsed.data.name.trim() : '';
  const email = typeof parsed.data.email === 'string' ? parsed.data.email.trim().toLowerCase() : '';
  const topic = typeof parsed.data.topic === 'string' ? parsed.data.topic.trim() : 'general';
  const message = typeof parsed.data.message === 'string' ? parsed.data.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json(
      { error: 'Indica tu nombre (entre 2 y 120 caracteres).' },
      { status: 400, headers: guard.headers }
    );
  }

  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: 'Introduce una dirección de correo electrónico válida.' },
      { status: 400, headers: guard.headers }
    );
  }

  if (message.length < 10 || message.length > 3000) {
    return NextResponse.json(
      { error: 'Escribe un mensaje de al menos 10 caracteres.' },
      { status: 400, headers: guard.headers }
    );
  }

  /**
   * [COMPLETAR proveedor de correo]
   * Conectar aquí con Resend, Postmark o SMTP corporativo para entregar el mensaje.
   */
  void topic;

  return NextResponse.json(
    {
      ok: true,
      message: 'Hemos recibido tu mensaje. Responderemos al correo proporcionado lo antes posible.',
    },
    { status: 200, headers: guard.headers }
  );
}
