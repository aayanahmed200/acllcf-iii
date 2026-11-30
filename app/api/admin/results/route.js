import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';

export const dynamic = 'force-dynamic';

async function authorized() {
  const store = await cookies();
  return verifyToken(store.get(COOKIE)?.value);
}

function toInt(value, fallback = 0) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function POST(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const teamId = typeof body?.teamId === 'string' ? body.teamId : '';
  const category = typeof body?.category === 'string' ? body.category.trim().slice(0, 80) : '';
  const points = toInt(body?.points, 0);
  const position = body?.position === '' || body?.position == null ? null : toInt(body.position, null);
  const status = body?.status === 'published' ? 'published' : 'draft';

  if (!teamId || !category) {
    return Response.json({ error: 'Team and category are required.' }, { status: 400 });
  }

  if (points < 0 || points > 1000) {
    return Response.json({ error: 'Points must be between 0 and 1000.' }, { status: 400 });
  }

  try {
    const [result] = await sb('acllcf_results', {
      method: 'POST',
      body: JSON.stringify({
        team_id: teamId,
        category,
        points,
        position,
        status
      })
    });
    return Response.json({ result }, { status: 201 });
  } catch {
    return Response.json({ error: 'Could not save the result.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const id = typeof body?.id === 'string' ? body.id : '';
  if (!id) return Response.json({ error: 'Missing result id.' }, { status: 400 });

  const patch = { updated_at: new Date().toISOString() };

  if (body.status === 'published' || body.status === 'draft') {
    patch.status = body.status;
  }
  if (body.points !== undefined) {
    const points = toInt(body.points, -1);
    if (points < 0 || points > 1000) {
      return Response.json({ error: 'Points must be between 0 and 1000.' }, { status: 400 });
    }
    patch.points = points;
  }
  if (body.position !== undefined) {
    patch.position = body.position === null || body.position === '' ? null : toInt(body.position, null);
  }

  const [result] = await sb(`acllcf_results?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch)
  });

  return Response.json({ result });
}

export async function DELETE(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return Response.json({ error: 'Missing result id.' }, { status: 400 });

  await sb(`acllcf_results?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
  return Response.json({ ok: true });
}
