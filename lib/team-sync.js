import { readRegistrations } from './sheet';
import { isConfigured, sb } from './supabase';

const SHEET_ID = '1BTlGWB0EyDPEwkLHILQcHjg6IiR7Utd2aE2zOysPm7s';
const HOUR = 60 * 60 * 1000;

let lastRun = 0;
let lastResult = null;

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

async function loadCsv() {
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
      ? 'The registration sheet is private.'
      : 'The registration sheet could not be read.'
  );
  error.status = 409;
  throw error;
}

/**
 * The teams in the registration sheet, with the category each one picked.
 * Empty when the sheet cannot be read, so callers keep their other data.
 */
export async function registrationRoster() {
  const result = await syncTeamsFromSheet();
  return Array.isArray(result?.teams) ? result.teams : [];
}

/**
 * Reads the registration sheet at most once an hour and adds any new teams.
 * It never throws at callers: the standings and the staff panel keep working
 * on the teams already stored in Supabase.
 */
export async function syncTeamsFromSheet({ force = false } = {}) {
  if (!isConfigured()) {
    return { added: 0, skipped: 'unconfigured' };
  }

  if (!force && lastRun && Date.now() - lastRun < HOUR) {
    return lastResult || { added: 0, skipped: 'recent' };
  }

  try {
    const sheet = readRegistrations(await loadCsv());
    const existing = await sb('acllcf_teams?select=name,school');
    const known = new Set(
      (existing || []).map(
        row => `${String(row.name).toLowerCase()}::${String(row.school).toLowerCase()}`
      )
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

    lastRun = Date.now();
    lastResult = {
      added,
      rows: sheet.rows,
      alreadyThere: sheet.teams.length - pending.length,
      // The sheet is the only place a team's categories are written down, so
      // keep the picks next to the name for the category standings.
      teams: sheet.teams.map(team => ({
        name: team.name,
        school: team.school,
        category: team.category || '',
        categories: Array.isArray(team.categories) ? team.categories : [],
        // Each pick keeps the wing column it came from, so two wings that name
        // the same category stay apart.
        picks: Array.isArray(team.picks)
          ? team.picks
              .filter(pick => pick && pick.name)
              .map(pick => ({ name: pick.name, wing: pick.wing || '' }))
          : [],
        wings: Array.isArray(team.wings) ? team.wings : []
      })),
      at: new Date().toISOString()
    };
    return lastResult;
  } catch (error) {
    lastRun = Date.now();
    lastResult = { added: 0, error: error.message || 'The sheet could not be read.' };
    return lastResult;
  }
}
