import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';
import { seedGuideTree } from '../../../../lib/taxonomy';
import { originAllowed } from '../../../../lib/guard';

export const dynamic = 'force-dynamic';

async function authorized() {
  const store = await cookies();
  return verifyToken(store.get(COOKIE)?.value);
}

function clean(value, max = 80) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

export async function GET() {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  try {
    const existing = await sb('acllcf_wings?select=id');
    if (!existing?.length) {
      // An empty workspace is filled from the category guide, never left blank.
      await seedGuideTree();
    }

    const [wings, categories, rounds] = await Promise.all([
      sb('acllcf_wings?select=id,name,slug,sort&order=sort.asc,name.asc'),
      sb('acllcf_categories?select=id,wing_id,name,sort&order=sort.asc,name.asc'),
      sb('acllcf_rounds?select=id,category_id,name,sort,starts_at,venue&order=sort.asc,name.asc')
    ]);

    const tree = (wings || []).map(wing => ({
      ...wing,
      categories: (categories || [])
        .filter(category => category.wing_id === wing.id)
        .map(category => ({
          ...category,
          rounds: (rounds || []).filter(round => round.category_id === category.id)
        }))
    }));

    return Response.json({ wings: tree }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Could not load the category tree.' }, { status: 503 });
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
  const type = body?.type;
  const name = clean(body?.name);

  if (type !== 'guide' && !name) {
    return Response.json({ error: 'A name is required.' }, { status: 400 });
  }

  try {
    if (type === 'guide') {
      const added = await seedGuideTree();
      return Response.json({ ok: true, ...added });
    }

    if (type === 'wing') {
      const existing = await sb('acllcf_wings?select=id');
      const [wing] = await sb('acllcf_wings', {
        method: 'POST',
        body: JSON.stringify({
          name,
          slug: slugify(name) || `wing-${Date.now()}`,
          sort: (existing?.length || 0) + 1
        })
      });
      return Response.json({ wing }, { status: 201 });
    }

    if (type === 'category') {
      const wingId = clean(body?.wingId, 40);
      if (!wingId) return Response.json({ error: 'A wing is required.' }, { status: 400 });
      const siblings = await sb(`acllcf_categories?select=id&wing_id=eq.${encodeURIComponent(wingId)}`);
      const [category] = await sb('acllcf_categories', {
        method: 'POST',
        body: JSON.stringify({ wing_id: wingId, name, sort: (siblings?.length || 0) + 1 })
      });
      return Response.json({ category }, { status: 201 });
    }

    if (type === 'round') {
      const categoryId = clean(body?.categoryId, 40);
      if (!categoryId) return Response.json({ error: 'A category is required.' }, { status: 400 });
      const siblings = await sb(
        `acllcf_rounds?select=id&category_id=eq.${encodeURIComponent(categoryId)}`
      );
      const [round] = await sb('acllcf_rounds', {
        method: 'POST',
        body: JSON.stringify({
          category_id: categoryId,
          name,
          sort: (siblings?.length || 0) + 1,
          venue: clean(body?.venue, 120) || null,
          starts_at: clean(body?.startsAt, 40) || null
        })
      });
      return Response.json({ round }, { status: 201 });
    }

    return Response.json({ error: 'Unknown item type.' }, { status: 400 });
  } catch (error) {
    if (error.status === 409) {
      return Response.json({ error: 'That name is already used here.' }, { status: 409 });
    }
    return Response.json({ error: 'Could not save the item.' }, { status: 500 });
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
  const id = clean(body?.id, 40);
  if (!id) return Response.json({ error: 'Missing round.' }, { status: 400 });

  const update = {};
  if (typeof body?.name === 'string') update.name = clean(body.name);
  if (typeof body?.venue === 'string') update.venue = clean(body.venue, 120) || null;
  if (typeof body?.startsAt === 'string') update.starts_at = clean(body.startsAt, 40) || null;

  if (Object.keys(update).length === 0) {
    return Response.json({ error: 'Nothing to update.' }, { status: 400 });
  }

  try {
    await sb(`acllcf_rounds?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(update)
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Could not save the schedule.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  const url = new URL(request.url);
  const type = url.searchParams.get('type');
  const id = url.searchParams.get('id');
  const table = { wing: 'acllcf_wings', category: 'acllcf_categories', round: 'acllcf_rounds' }[type];

  if (!table || !id) {
    return Response.json({ error: 'Unknown item.' }, { status: 400 });
  }

  await sb(`${table}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
  return Response.json({ ok: true });
}
