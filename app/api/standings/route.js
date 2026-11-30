import { sb } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

function rank(rows) {
  let lastPoints = null;
  let lastRank = 0;
  return rows.map((row, index) => {
    if (row.points !== lastPoints) {
      lastRank = index + 1;
      lastPoints = row.points;
    }
    return { ...row, rank: lastRank };
  });
}

export async function GET() {
  try {
    const rows = await sb(
      'acllcf_results?select=points,team_id,category,acllcf_teams(id,name,school)&status=eq.published&order=created_at.asc'
    );

    const teamMap = new Map();
    const schoolMap = new Map();

    for (const row of rows || []) {
      const name = row.acllcf_teams?.name;
      const school = row.acllcf_teams?.school;
      if (!name || !school) continue;

      const team = teamMap.get(row.team_id) || { name, school, points: 0, results: 0 };
      team.points += Number(row.points) || 0;
      team.results += 1;
      teamMap.set(row.team_id, team);

      const delegation = schoolMap.get(school) || { school, points: 0, teams: new Set() };
      delegation.points += Number(row.points) || 0;
      delegation.teams.add(row.team_id);
      schoolMap.set(school, delegation);
    }

    const teams = rank(
      [...teamMap.values()].sort((a, b) => b.points - a.points)
    );

    const delegations = rank(
      [...schoolMap.values()]
        .map(delegation => ({
          school: delegation.school,
          points: delegation.points,
          teams: delegation.teams.size
        }))
        .sort((a, b) => b.points - a.points)
    );

    return Response.json(
      {
        teams,
        delegations,
        results: rows?.length || 0,
        updatedAt: new Date().toISOString()
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    return Response.json(
      { teams: [], delegations: [], results: 0, error: 'Standings are unavailable.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
