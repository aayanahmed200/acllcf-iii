import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';
import { readRegistrations } from '../../../../lib/sheet';

export const dynamic = 'force-dynamic';

const SHEET_ID = '1BTlGWB0EyDPEwkLHILQcHjg6IiR7Utd2aE2zOysPm7s';

function sources() {
  if (process.env.REGISTRATION_SHEET_CSV) {
    return [process.env.REGISTRATION_SHEET_CSV];
  }

  const tab = process.env.REGISTRATION_SHEET_TAB;
  const sheet = tab ? `&sheet=${encodeURIComponent(tab)}` : '';

  return [
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv${sheet}`,
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/pub?output=csv`
  ];
}

async function loadSheet() {
  let lastStatus = 0;

  for (const url of sources()) {
    try {
      const response = await fetch(url, { cache: 'no-store', redirect: 'follow' });
      lastStatus = response.status;
      if (!response.ok) continue;

      const text = await response.text();
      if (!text.trim() || text.trimStart().startsWith('<')) continue;

      return text;
    } catch {
      lastStatus = 0;
    }
  }

  const error = new Error(
    lastStatus === 401 || lastStatus === 403
      ? 'The registration sheet is still private. In Google Sheets: Share → General access → Anyone with the link → Viewer, then try again.'
      : 'The registration sheet could not be read. In Google Sheets: Share → General access → Anyone with the link → Viewer, then try again.'
  );
  error.status = 409;
  error.sheetStatus = lastStatus;
  throw error;
}

async function authorized() {
  const store = await cookies();
  return verifyToken(store.get(COOKIE)?.value);
}

export async function GET() {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  try {
    const text = await loadSheet();
    const sheet = readRegistrations(text);

    return Response.json(
      {
        headers: sheet.headers,
        mapping: sheet.mapping,
        rows: sheet.rows,
        usable: sheet.teams.length,
        sample: sheet.teams.slice(0, 3)
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    return Response.json({ error: error.message }, { status: error.status || 400 });
  }
}

export async function POST() {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  let sheet;
  try {
    sheet = readRegistrations(await loadSheet());
  } catch (error) {
    return Response.json({ error: error.message, headers: error.headers }, { status: error.status || 400 });
  }

  if (sheet.teams.length === 0) {
    return Response.json({ error: 'No usable rows in the sheet yet.' }, { status: 400 });
  }

  try {
    const existing = await sb('acllcf_teams?select=name,school');

    const known = new Set(
      (existing || []).map(row => `${String(row.name).toLowerCase()}::${String(row.school).toLowerCase()}`)
    );

    const pending = sheet.teams.filter(
      team => !known.has(`${team.name.toLowerCase()}::${team.school.toLowerCase()}`)
    );

    let added = 0;
    for (const team of pending) {
      const [saved] = await sb('acllcf_teams', {
        method: 'POST',
        body: JSON.stringify({
          name: team.name.slice(0, 120),
          school: team.school.slice(0, 120)
        })
      });
      if (saved) added += 1;
    }

    return Response.json({
      added,
      alreadyThere: sheet.teams.length - pending.length,
      rows: sheet.rows,
      skipped: sheet.skipped,
      mapping: sheet.mapping
    });
  } catch {
    return Response.json({ error: 'Could not save the teams from the sheet.' }, { status: 500 });
  }
}
