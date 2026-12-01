import { publishedResults } from '../../../lib/results';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const categories = await publishedResults();
    return Response.json({ categories }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ categories: [] }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  }
}
