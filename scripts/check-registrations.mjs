// bun scripts/check-registrations.mjs
// Reads a sample registration sheet in the real form layout, then fetches the
// live sheet and lists the categories each team picked.
import { readRegistrations } from '../lib/sheet';
import { wingFor, withRegisteredTeams } from '../lib/category-picks';

// Sample rows only. No real school or team name is used here, so the printout
// can never be mistaken for the live registrations.
const csv = [
  'Timestamp,Institution Name ,Team Name,"Wings (Minimum of 2, Maximum of 3)",English Wing,French Wing,German Wing,Heritage & Horizons (History + Geography)',
  '07/12/2026 19:26:37,Sample School A,Sample Team A,"English, Heritage & Horizons (History + Geography)","Fantasia (Required), Alexandria’s Myths (Required)",,"German Quiz (Required)","Xenophon\'s Labyrinth (Required)"',
  '07/12/2026 19:30:00,Sample School B,Sample Team B,French,, "Cultural Expo (Required), Francophone Quiz (Required)",,'
].join('\n');

const sheet = readRegistrations(csv);

console.log('sample sheet (not real data)');
console.log('rows:', sheet.rows, 'skipped:', sheet.skipped);
console.log('columns:', sheet.mapping);
console.log('wing columns found:', sheet.picksCategory);

for (const team of sheet.teams) {
  console.log('·', team.name, '|', team.school);
  console.log('   wings:', team.wings.join(', ') || '(none)');
  console.log('   categories:', team.categories.join(', ') || '(none)');
}

const checks = [
  [
    'only the picked wings count',
    !sheet.teams[0].categories.some(name => name.toLowerCase().includes('german'))
  ],
  ['the required mark is removed', sheet.teams[0].categories.includes('Fantasia')],
  ['a category with an apostrophe survives', sheet.teams[0].categories.some(name => name.includes('Xenophon'))],
  ['every category maps to a wing', sheet.teams.every(team => team.categories.every(name => wingFor(name)))],
  [
    'every pick keeps its wing column',
    sheet.teams.every(team => team.picks.every(pick => pick.wing))
  ],
  [
    'a pick sits in the wing column it came from',
    sheet.teams[0].picks.some(pick => pick.name === 'Fantasia' && pick.wing === 'English Wing')
  ],
  [
    'registered teams stand at zero',
    withRegisteredTeams([], sheet.teams, 'Fantasia', 'English Wing').rows.length === 1
  ],
  [
    'a shared category name stays in one wing',
    withRegisteredTeams([], sheet.teams, 'Cultural Expo', 'German Wing').rows.length === 0 &&
      withRegisteredTeams([], sheet.teams, 'Cultural Expo', 'French Wing').rows.length === 1
  ],
  [
    'a team stays off a wing it did not pick',
    withRegisteredTeams([], sheet.teams, 'German Quiz', 'German Wing').rows.length === 0
  ]
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(ok ? 'ok  ' : 'FAIL', label);
  if (!ok) failed += 1;
}

try {
  const response = await fetch(
    'https://docs.google.com/spreadsheets/d/1BTlGWB0EyDPEwkLHILQcHjg6IiR7Utd2aE2zOysPm7s/gviz/tq?tqx=out:csv',
    { cache: 'no-store' }
  );
  const live = readRegistrations(await response.text());
  console.log('\nlive sheet: ' + live.teams.length + ' team(s)');
  for (const team of live.teams) {
    console.log('·', team.name, '|', team.school);
    console.log('   wings chosen:', team.wings.join(' / ') || '(none)');
    for (const pick of team.picks) {
      console.log('   -', pick.name, '->', pick.wing || '(no wing)');
    }
    // Every pick must reach its own wing's board, and no other wing's board.
    const boards = live.teams.flatMap(one => one.picks);
    const elsewhere = [];
    for (const pick of team.picks) {
      for (const wing of [...new Set(boards.map(one => one.wing))].filter(Boolean)) {
        const rows = withRegisteredTeams([], [team], pick.name, wing).rows.length;
        const shouldShow = wing === pick.wing;
        if ((rows > 0) !== shouldShow) elsewhere.push(`${pick.name} on ${wing}`);
      }
    }
    console.log('   boards correct:', elsewhere.length === 0 ? 'yes' : 'NO - ' + elsewhere.join(', '));
    if (elsewhere.length) failed += 1;
  }
} catch (error) {
  console.log('\nlive sheet not read:', error.message);
}

process.exit(failed ? 1 : 0);
