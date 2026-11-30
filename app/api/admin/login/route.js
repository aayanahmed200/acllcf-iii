import { cookies } from 'next/headers';
import { COOKIE, cookieOptions, createToken, passwordMatches } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  if (!passwordMatches(body?.password)) {
    return Response.json({ error: 'That password is not right.' }, { status: 401 });
  }

  const store = await cookies();
  store.set(COOKIE, createToken(), cookieOptions);

  return Response.json({ ok: true });
}
