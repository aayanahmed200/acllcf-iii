import { sb } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rounds = await sb(
      'acllcf_rounds?select=id,name,starts_at,venue,sort,acllcf_categories(name,acllcf_wings(name))&starts_at=not.is.null&order=starts_at.asc'
    );

    const items = (rounds || []).map(round => ({
      id: round.id,
      round: round.name,
      category: round.acllcf_categories?.name || '',
      wing: round.acllcf_categories?.acllcf_wings?.name || '',
      venue: round.venue || '',
      startsAt: round.starts_at
    }));

    return Response.json(
      { items },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json({ items: [] }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  }
}
