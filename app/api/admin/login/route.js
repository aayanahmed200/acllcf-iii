import { cookies } from 'next/headers';
import {
  COOKIE,
  cookieOptions,
  createToken,
  passwordMatches
} from '../../../../lib/auth';
import { blocked, clearFailures, clientKey, recordFailure, retryAfterMinutes } from '../../../../lib/throttle';
import { originAllowed } from '../../../../lib/guard';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!originAllowed(request)) {
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const key = clientKey(request);

  if (blocked(key)) {
    return Response.json(
      {
        error: `Too many attempts from this connection. Try again in ${retryAfterMinutes(key)} minutes.`
      },
      { status: 429 }
    );
  }

  if (!passwordMatches(body?.password)) {
    recordFailure(key);
    return Response.json({ error: 'That password is not right.' }, { status: 401 });
  }

  clearFailures(key);

  let token;
  try {
    token = createToken();
  } catch {
    return Response.json(
      { error: 'Staff sign-in is not configured.' },
      { status: 503 }
    );
  }

  const store = await cookies();
  store.set(COOKIE, token, cookieOptions);

  return Response.json(
    { ok: true },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
