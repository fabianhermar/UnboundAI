import { NextResponse } from 'next/server';
import { guardApiRequest } from '@/lib/api-guard';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const guard = guardApiRequest(req, 'general', { skipAuth: true });
  if (!guard.ok) return guard.response;

  return NextResponse.json(
    {
      status: 'ok',
      privacyMode: 'stateless-zero-retention',
      authRequired: Boolean(process.env.UNBOUND_ACCESS_TOKEN?.trim()),
    },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
        ...guard.headers,
      },
    }
  );
}
