import { cookies } from 'next/headers';
import {
  COOKIE,
  cookieOptions,
  councilMemberMatches,
  createToken,
  passwordMatches
} from '../../../../lib/auth';
import { blocked, clearFailures, clientKey, recordFailure, retryAfterMinutes } from '../../../../lib/throttle';

export const dynamic = 'force-dynamic';

export async function POST(request) {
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

  if (!councilMemberMatches(body?.name)) {
    recordFailure(key);
    return Response.json(
      { error: 'Staff sign-in is limited to the event council. Choose a council member.' },
      { status: 401 }
    );
  }

  if (!passwordMatches(body?.password)) {
    recordFailure(key);
    return Response.json({ error: 'That password is not right.' }, { status: 401 });
  }

  clearFailures(key);

  const store = await cookies();
  store.set(COOKIE, createToken(), cookieOptions);

  return Response.json({ ok: true });
}
