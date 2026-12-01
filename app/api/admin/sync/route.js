import { cookies } from 'next/headers';
import { COOKIE, verifyToken } from '../../../../lib/auth';
import { sb } from '../../../../lib/supabase';

export const dynamic = 'force-dynamic';

const SHEET_ID = '1BTlGWB0EyDPEwkLHILQcHjg6IiR7Utd2aE2zOysPm7s';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter(entry => entry.some(cell => cell.trim() !== ''));
}

function pickIndex(headers, words) {
  return headers.findIndex(header => words.some(word => header.includes(word)));
}

export async function POST() {
  if (!(await authorized())) {
    return Response.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const source =
    process.env.REGISTRATION_SHEET_CSV ||
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv`;

  let csv;
  try {
    const response = await fetch(source, { cache: 'no-store' });
    if (!response.ok) {
      return Response.json(
        {
          error:
            'The registration sheet is not readable. In Google Sheets choose Share → Anyone with the link → Viewer, then try again.'
        },
        { status: 409 }
      );
    }
    csv = await response.text();
  } catch {
    return Response.json({ error: 'Could not reach the registration sheet.' }, { status: 502 });
  }

  const table = parseCsv(csv);
  if (table.length < 2) {
    return Response.json({ error: 'The sheet has no responses yet.' }, { status: 400 });
  }

  const headers = table[0].map(header => header.toLowerCase());
  const schoolIndex = pickIndex(headers, ['school', 'institution', 'delegation']);
  const teamIndex = pickIndex(headers, ['team', 'participant', 'delegate', 'name']);

  if (schoolIndex === -1 && teamIndex === -1) {
    return Response.json(
      { error: 'Could not find school or team columns in the sheet.' },
      { status: 400 }
    );
  }

  const wanted = new Map();
  for (const row of table.slice(1)) {
    const school = (row[schoolIndex] || '').trim();
    const team = (row[teamIndex] || '').trim() || school;
    if (!school || !team) continue;
    wanted.set(`${team}::${school}`.toLowerCase(), { name: team.slice(0, 120), school: school.slice(0, 120) });
  }

  if (wanted.size === 0) {
    return Response.json({ error: 'No usable rows in the sheet.' }, { status: 400 });
  }

  try {
    const existing = await sb('acllcf_teams?select=name,school');
    for (const row of existing || []) {
      wanted.delete(`${row.name}::${row.school}`.toLowerCase());
    }

    let added = 0;
    for (const team of wanted.values()) {
      const [saved] = await sb('acllcf_teams', { method: 'POST', body: JSON.stringify(team) });
      if (saved) added += 1;
    }

    return Response.json({ added, skipped: table.length - 1 - added, rows: table.length - 1 });
  } catch {
    return Response.json({ error: 'Could not import the teams.' }, { status: 500 });
  }
}

async function authorized() {
  const store = await cookies();
  return verifyToken(store.get(COOKIE)?.value);
}
