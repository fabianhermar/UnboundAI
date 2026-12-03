import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      privacyMode: 'stateless-zero-retention',
      authRequired: Boolean(process.env.UNBOUND_ACCESS_TOKEN?.trim()),
    },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
