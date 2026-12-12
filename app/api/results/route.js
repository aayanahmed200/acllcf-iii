import { publishedResults } from '../../../lib/results';
import { registrationRoster } from '../../../lib/team-sync';

export const dynamic = 'force-dynamic';

export async function GET() {
  let categories = [];
  let roster = [];

  try {
    categories = await publishedResults();
  } catch {
    categories = [];
  }

  // Registered teams carry the category they picked, so a category board can
  // list them before the first round is scored.
  try {
    roster = await registrationRoster();
  } catch {
    roster = [];
  }

  return Response.json(
    { categories, roster },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
