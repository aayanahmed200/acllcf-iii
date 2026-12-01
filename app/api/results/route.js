import { sb } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rows = await sb(
      'acllcf_results?select=points,position,team_id,acllcf_teams(name,school),acllcf_rounds(name,acllcf_categories(name,acllcf_wings(name)))&status=eq.published&order=points.desc'
    );

    const groups = new Map();

    for (const row of rows || []) {
      const category = row.acllcf_rounds?.acllcf_categories;
      if (!category) continue;

      const key = `${category.name}::${row.acllcf_rounds?.name || ''}`;
      if (!groups.has(key)) {
        groups.set(key, {
          category: category.name,
          wing: category.acllcf_wings?.name || '',
          round: row.acllcf_rounds?.name || '',
          entries: []
        });
      }

      groups.get(key).entries.push({
        name: row.acllcf_teams?.name || '',
        school: row.acllcf_teams?.school || '',
        points: row.points
      });
    }

    const categories = [...groups.values()].map(group => ({
      ...group,
      entries: group.entries
        .sort((a, b) => b.points - a.points)
        .slice(0, 5)
        .map((entry, index) => ({ ...entry, place: index + 1 }))
    }));

    categories.sort((a, b) => a.wing.localeCompare(b.wing) || a.category.localeCompare(b.category));

    return Response.json({ categories }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ categories: [] }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  }
}
