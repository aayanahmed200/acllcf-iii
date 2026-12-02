import { sb } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

function originAllowed(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export async function POST(request) {
  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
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
