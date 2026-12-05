import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';
import { originAllowed } from '../../../../lib/guard';

export const dynamic = 'force-dynamic';

async function authorized() {
  const store = await cookies();
  return verifyToken(store.get(COOKIE)?.value);
}

function clean(value, max = 80) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export async function POST(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const name = clean(body?.name);
  const school = clean(body?.school);

  if (!name || !school) {
    return Response.json({ error: 'Team and school are required.' }, { status: 400 });
  }

  try {
    const [team] = await sb('acllcf_teams', {
      method: 'POST',
      body: JSON.stringify({ name, school })
    });
    return Response.json({ team }, { status: 201 });
  } catch (error) {
    if (error.status === 409) {
      return Response.json({ error: 'That team already exists for this school.' }, { status: 409 });
    }
    return Response.json({ error: 'Could not save the team.' }, { status: 500 });
  }
}

export async function PUT(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const incoming = Array.isArray(body?.teams) ? body.teams : [];

  const wanted = new Map();
  for (const item of incoming) {
    const name = clean(item?.name, 120);
    const school = clean(item?.school, 120);
    if (!name || !school) continue;
    wanted.set(`${name}::${school}`.toLowerCase(), { name, school });
  }

  if (wanted.size === 0) {
    return Response.json({ error: 'No teams found in that list.' }, { status: 400 });
  }

  try {
    const existing = await sb('acllcf_teams?select=name,school');
    for (const row of existing || []) {
      wanted.delete(`${row.name}::${row.school}`.toLowerCase());
    }

    const added = [];
    for (const team of wanted.values()) {
      const [saved] = await sb('acllcf_teams', {
        method: 'POST',
        body: JSON.stringify(team)
      });
      if (saved) added.push(saved);
    }

    return Response.json({ added: added.length, skipped: incoming.length - added.length });
  } catch {
    return Response.json({ error: 'Could not import the teams.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return Response.json({ error: 'Missing team id.' }, { status: 400 });

  await sb(`acllcf_teams?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
  return Response.json({ ok: true });
}
