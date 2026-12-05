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

function cleanId(value) {
  return typeof value === 'string' ? value.trim().slice(0, 40) : '';
}

async function roundsFor(categoryId) {
  const rows = await sb(
    `acllcf_rounds?select=id,name,sort&category_id=eq.${encodeURIComponent(categoryId)}&order=sort.asc`
  );
  return rows || [];
}

// A category keeps its points on one round, created the first time a score is saved.
async function pointsRound(categoryId, { create = false } = {}) {
  const rounds = await roundsFor(categoryId);
  if (rounds.length > 0) return rounds[0];

  if (!create) return null;

  const [round] = await sb('acllcf_rounds', {
    method: 'POST',
    body: JSON.stringify({ category_id: categoryId, name: 'Overall', sort: 1 })
  });
  return round || null;
}

export async function GET(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const categoryId = cleanId(new URL(request.url).searchParams.get('categoryId'));
  if (!categoryId) return Response.json({ error: 'Missing category.' }, { status: 400 });

  try {
    const round = await pointsRound(categoryId);
    if (!round) {
      return Response.json(
        { roundId: null, status: 'draft', scores: [] },
        { headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const rows = await sb(
      `acllcf_results?select=id,team_id,points,position,status&round_id=eq.${encodeURIComponent(round.id)}`
    );

    const scores = rows || [];
    const status = scores.some(row => row.status === 'published') ? 'published' : 'draft';

    return Response.json(
      { roundId: round.id, status, scores },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json({ error: 'Could not load the scores.' }, { status: 500 });
  }
}

export async function POST(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const categoryId = cleanId(body?.categoryId);
  const entries = Array.isArray(body?.entries) ? body.entries : [];

  if (!categoryId) {
    return Response.json({ error: 'Missing category.' }, { status: 400 });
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
    const round = await pointsRound(categoryId, { create: true });
    if (!round) throw new Error('No round');

    const existing = await sb(
      `acllcf_results?select=id,team_id&round_id=eq.${encodeURIComponent(round.id)}`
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
            round_id: round.id,
            category: '',
            points,
            status: 'draft'
          })
        });
      }
    }

    return Response.json({
      ok: true,
      roundId: round.id,
      saved: clean.filter(entry => entry.points !== null).length
    });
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
  const categoryId = cleanId(body?.categoryId);
  const status = body?.status === 'published' ? 'published' : 'draft';

  if (!categoryId) return Response.json({ error: 'Missing category.' }, { status: 400 });

  try {
    const rounds = await roundsFor(categoryId);
    if (rounds.length === 0) {
      return Response.json({ ok: true, status });
    }

    const ids = rounds.map(round => encodeURIComponent(round.id)).join(',');
    await sb(`acllcf_results?round_id=in.(${ids})`, {
      method: 'PATCH',
      body: JSON.stringify({ status, updated_at: new Date().toISOString() })
    });
    return Response.json({ ok: true, status });
  } catch {
    return Response.json({ error: 'Could not update the category.' }, { status: 500 });
  }
}
