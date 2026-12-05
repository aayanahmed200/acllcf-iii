import { cookies } from 'next/headers';
import { COOKIE } from '../../../../lib/auth';
import { originAllowed } from '../../../../lib/guard';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  const store = await cookies();
  store.delete(COOKIE);
  return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
