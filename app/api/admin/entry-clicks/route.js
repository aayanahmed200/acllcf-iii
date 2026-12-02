import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';

export const dynamic = 'force-dynamic';

const DAY = 24 * 60 * 60 * 1000;

function sourceLabel(referrer) {
  if (!referrer) return 'Direct';
  try {
    return new URL(referrer).host.replace(/^www\./, '') || 'Direct';
  } catch {
    return 'Direct';
  }
}

export async function GET() {
  const store = await cookies();
  if (!verifyToken(store.get(COOKIE)?.value)) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  try {
    const rows =
      (await sb(
        'acllcf_entry_clicks?select=created_at,referrer&order=created_at.desc&limit=10000'
      )) || [];

    const now = Date.now();
    const times = rows
      .map(row => new Date(row.created_at).getTime())
      .filter(time => !Number.isNaN(time));

    const counts = new Map();
    for (const row of rows) {
      const label = sourceLabel(row.referrer);
      counts.set(label, (counts.get(label) || 0) + 1);
    }

    const sources = [...counts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);

    return Response.json(
      {
        total: times.length,
        week: times.filter(time => now - time < 7 * DAY).length,
        month: times.filter(time => now - time < 30 * DAY).length,
        latest: times.length ? new Date(times[0]).toISOString() : null,
        sources
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json({ error: 'Could not read the click counter.' }, { status: 503 });
  }
}
