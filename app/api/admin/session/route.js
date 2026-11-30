import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;

  return Response.json(
    { authenticated: verifyToken(token) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
