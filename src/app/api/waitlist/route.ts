import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/api-guard';
import { readJsonBodyWithLimit } from '@/lib/security';

interface WaitlistPayload {
  email?: unknown;
  plan?: unknown;
  _website?: unknown;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const guard = guardApiRequest(req, 'general', { skipAuth: true });
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBodyWithLimit<WaitlistPayload>(req, 8 * 1024);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: parsed.status, headers: guard.headers }
    );
  }

  // Honeypot field: silently accept bot submissions without storing
  if (typeof parsed.data._website === 'string' && parsed.data._website.trim().length > 0) {
    return NextResponse.json(
      { ok: true, message: 'Registro recibido.' },
      { status: 200, headers: guard.headers }
    );
  }

  const email = typeof parsed.data.email === 'string' ? parsed.data.email.trim().toLowerCase() : '';
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: 'Introduce una dirección de correo electrónico válida.' },
      { status: 400, headers: guard.headers }
    );
  }

  const plan =
    typeof parsed.data.plan === 'string' && ['pro', 'teams', 'general'].includes(parsed.data.plan)
      ? parsed.data.plan
      : 'general';

  /**
   * [COMPLETAR proveedor de lista de espera]
   * Conectar aquí con Resend Audiences, Loops, ConvertKit, Brevo o tabla en base de datos.
   * Ejemplo:
   * await fetch('https://api.resend.com/audiences/.../contacts', { ... });
   */
  void plan;

  return NextResponse.json(
    {
      ok: true,
      message:
        'Tu correo quedó registrado en la lista de espera. Te avisaremos cuando los planes estén disponibles.',
    },
    { status: 200, headers: guard.headers }
  );
}
