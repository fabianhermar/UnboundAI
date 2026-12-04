import { NextResponse } from 'next/server';
import { performWebSearch } from '@/lib/search';
import { clampNumber, readJsonBodyWithLimit } from '@/lib/security';
import { guardApiRequest } from '@/lib/api-guard';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const guard = guardApiRequest(req, 'search');
  if (!guard.ok) return guard.response;

  const parsed = await readJsonBodyWithLimit<{ query?: string; maxResults?: number }>(
    req,
    16 * 1024
  );
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  const query = typeof parsed.data.query === 'string' ? parsed.data.query.trim().slice(0, 300) : '';
  if (!query) {
    return NextResponse.json({ results: [] });
  }

  const maxResults = clampNumber(parsed.data.maxResults, 1, 8, 5);
  const results = await performWebSearch(query, maxResults);
  return NextResponse.json(
    { results },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
