import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';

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

export async function DELETE(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const id = new URL(request.url).searchParams.get('id');
  if (!id) return Response.json({ error: 'Missing team id.' }, { status: 400 });

  await sb(`acllcf_teams?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
  return Response.json({ ok: true });
}
