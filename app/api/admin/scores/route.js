import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';
import { originAllowed } from '../../../../lib/guard';

export const dynamic = 'force-dynamic';

async function authorized() {
  const store = await cookies();
  return verifyToken(store.get(COOKIE)?.value);
}

function toInt(value, fallback = null) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const roundId = new URL(request.url).searchParams.get('roundId');
  if (!roundId) return Response.json({ error: 'Missing round.' }, { status: 400 });

  const rows = await sb(
    `acllcf_results?select=id,team_id,points,position,status&round_id=eq.${encodeURIComponent(roundId)}`
  );

  return Response.json({ scores: rows || [] }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const roundId = typeof body?.roundId === 'string' ? body.roundId : '';
  const entries = Array.isArray(body?.entries) ? body.entries : [];

  if (!roundId) {
    return Response.json({ error: 'Missing round.' }, { status: 400 });
  }

  const clean = [];
  for (const entry of entries) {
    const teamId = typeof entry?.teamId === 'string' ? entry.teamId : '';
    if (!teamId) continue;

    const raw = entry?.points;
    if (raw === '' || raw === null || raw === undefined) {
      clean.push({ teamId, points: null });
      continue;
    }

    const points = toInt(raw, -1);
    if (points < 0 || points > 1000) {
      return Response.json({ error: 'Points must be between 0 and 1000.' }, { status: 400 });
    }
    clean.push({ teamId, points });
  }

  try {
    const existing = await sb(
      `acllcf_results?select=id,team_id&round_id=eq.${encodeURIComponent(roundId)}`
    );
    const byTeam = new Map((existing || []).map(row => [row.team_id, row.id]));

    for (const { teamId, points } of clean) {
      const id = byTeam.get(teamId);

      if (points === null) {
        if (id) {
          await sb(`acllcf_results?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
        }
        continue;
      }

      if (id) {
        await sb(`acllcf_results?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ points, updated_at: new Date().toISOString() })
        });
      } else {
        await sb('acllcf_results', {
          method: 'POST',
          body: JSON.stringify({
            team_id: teamId,
            round_id: roundId,
            category: '',
            points,
            status: 'draft'
          })
        });
      }
    }

    return Response.json({ ok: true, saved: clean.filter(entry => entry.points !== null).length });
  } catch {
    return Response.json({ error: 'Could not save the scores.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const roundId = typeof body?.roundId === 'string' ? body.roundId : '';
  const status = body?.status === 'published' ? 'published' : 'draft';

  if (!roundId) return Response.json({ error: 'Missing round.' }, { status: 400 });

  try {
    await sb(`acllcf_results?round_id=eq.${encodeURIComponent(roundId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, updated_at: new Date().toISOString() })
    });
    return Response.json({ ok: true, status });
  } catch {
    return Response.json({ error: 'Could not update the round.' }, { status: 500 });
  }
}
