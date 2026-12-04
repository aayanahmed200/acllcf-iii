import { sb } from '../../../lib/supabase';
import { syncTeamsFromSheet } from '../../../lib/team-sync';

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
  // A quiet read of the registration sheet at most once an hour.
  await syncTeamsFromSheet();

  try {
    const [rows, roster] = await Promise.all([
      sb(
        'acllcf_results?select=points,team_id,category,status,acllcf_teams(id,name,school),acllcf_rounds(id,name,acllcf_categories(name,acllcf_wings(name)))&status=eq.published&order=created_at.asc'
      ),
      sb('acllcf_teams?select=id,name,school&order=school.asc,name.asc')
    ]);

    const teamMap = new Map();
    const schoolMap = new Map();

    for (const team of roster || []) {
      if (!team?.id || !team.name || !team.school) continue;
      teamMap.set(team.id, {
        name: team.name,
        school: team.school,
        points: 0,
        results: 0,
        wings: new Set()
      });

      const delegation = schoolMap.get(team.school) || {
        school: team.school,
        points: 0,
        teams: new Set()
      };
      delegation.teams.add(team.id);
      schoolMap.set(team.school, delegation);
    }

    for (const row of rows || []) {
      const name = row.acllcf_teams?.name;
      const school = row.acllcf_teams?.school;
      if (!name || !school) continue;

      const points = Number(row.points) || 0;
      const wing = row.acllcf_rounds?.acllcf_categories?.acllcf_wings?.name || null;

      let team = teamMap.get(row.team_id);
      if (!team) {
        team = { name, school, points: 0, results: 0, wings: new Set() };
        teamMap.set(row.team_id, team);
      }
      team.points += points;
      team.results += 1;
      if (wing) team.wings.add(wing);

      const delegation = schoolMap.get(school) || {
        school,
        points: 0,
        teams: new Set()
      };
      delegation.points += points;
      delegation.teams.add(row.team_id);
      schoolMap.set(school, delegation);
    }

    const teams = rank(
      [...teamMap.values()]
        .map(team => ({
          name: team.name,
          school: team.school,
          points: team.points,
          results: team.results,
          wings: team.wings.size
        }))
        .sort(
          (a, b) =>
            b.points - a.points || b.results - a.results || a.name.localeCompare(b.name)
        )
    );

    const delegations = rank(
      [...schoolMap.values()]
        .map(delegation => ({
          school: delegation.school,
          points: delegation.points,
          teams: delegation.teams.size
        }))
        .sort((a, b) => b.points - a.points || a.school.localeCompare(b.school))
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
  } catch {
    return Response.json(
      { teams: [], delegations: [], results: 0, error: 'Standings are unavailable.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
