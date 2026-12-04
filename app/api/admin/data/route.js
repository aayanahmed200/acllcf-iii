import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';
import { syncTeamsFromSheet } from '../../../../lib/team-sync';

export const dynamic = 'force-dynamic';

export async function GET() {
  const store = await cookies();
  if (!verifyToken(store.get(COOKIE)?.value)) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  await syncTeamsFromSheet();

  try {
    const [teams, results] = await Promise.all([
      sb('acllcf_teams?select=id,name,school,created_at&order=school.asc,name.asc'),
      sb(
        'acllcf_results?select=id,team_id,category,position,points,status,created_at,acllcf_teams(name,school),acllcf_rounds(name,acllcf_categories(name,acllcf_wings(name)))&order=created_at.desc'
      )
    ]);

    return Response.json({ teams: teams || [], results: results || [] });
  } catch {
    return Response.json({ error: 'Could not load the workspace.' }, { status: 503 });
  }
}
