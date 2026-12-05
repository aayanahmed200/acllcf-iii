import { sb } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

const WINDOW = 10 * 60 * 1000;
const LIMIT = 30;
const hits = new Map();

function originAllowed(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

function flooded(key) {
  const now = Date.now();
  const record = hits.get(key);

  if (!record || now - record.start > WINDOW) {
    if (hits.size > 5000) hits.clear();
    hits.set(key, { start: now, count: 1 });
    return false;
  }

  record.count += 1;
  return record.count > LIMIT;
}

export async function POST(request) {
  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  const forwarded = request.headers.get('x-forwarded-for') || '';
  const key = forwarded.split(',')[0].trim() || 'unknown';

  // The counter is public and writes a row: answer a flood quietly and stop.
  if (flooded(key)) {
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  }

  let payload = null;
  try {
    payload = await request.json();
  } catch {
    payload = null;
  }

  const referrer =
    typeof payload?.referrer === 'string' ? payload.referrer.slice(0, 400) : '';

  try {
    await sb('acllcf_entry_clicks', {
      method: 'POST',
      body: JSON.stringify({ source: 'form', referrer: referrer || null })
    });
  } catch {
    // A counter that cannot write must never hold up the entry form.
  }

  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
