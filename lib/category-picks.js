import { WINGS_IN_SITE_ORDER } from './guide';

export const WING_NAMES = WINGS_IN_SITE_ORDER.map(wing => wing.name);

export function key(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// The guide is the source of truth for category names, so a name typed into
// the registration form can be lined up with the wing it belongs to.
const WING_BY_CATEGORY = new Map();

for (const wing of WINGS_IN_SITE_ORDER) {
  for (const category of wing.categories) {
    WING_BY_CATEGORY.set(key(category.title), wing.name);
  }
}

export function wingFor(category) {
  const wanted = key(category);
  if (!wanted) return '';

  const exact = WING_BY_CATEGORY.get(wanted);
  if (exact) return exact;

  for (const [known, wing] of WING_BY_CATEGORY) {
    if (known.includes(wanted) || wanted.includes(known)) return wing;
  }

  return '';
}

// A form answer can carry more than one category.
export function picks(category) {
  const list = Array.isArray(category) ? category : [category];

  return list
    .flatMap(value => String(value || '').split(/[,;/|]+|\band\b/))
    .map(part => part.trim())
    .filter(Boolean);
}

/**
 * Adds the category picked on the form to a category board, so a team stands
 * in its category from the day it registers. Returns the rows and how many of
 * them carry no score yet.
 */
export function withRegisteredTeams(scored, roster, category) {
  const totals = new Map();

  for (const row of scored) {
    totals.set(`${key(row.name)}::${key(row.school)}`, { ...row });
  }

  let waiting = 0;

  for (const team of roster) {
    const picked = picks(team.categories ?? team.category).some(
      pick => key(pick) === key(category)
    );
    if (!picked) continue;

    const rowKey = `${key(team.name)}::${key(team.school)}`;
    if (totals.has(rowKey)) continue;

    totals.set(rowKey, { name: team.name, school: team.school, points: 0 });
    waiting += 1;
  }

  const rows = [...totals.values()].sort(
    (a, b) => b.points - a.points || String(a.name).localeCompare(String(b.name))
  );

  return { rows, waiting };
}
