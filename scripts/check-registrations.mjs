// bun scripts/check-registrations.mjs
// Reads a sample registration sheet in the real form layout, then fetches the
// live sheet and lists the categories each team picked.
import { readRegistrations } from '../lib/sheet';
import { picks, wingFor, withRegisteredTeams } from '../lib/category-picks';

const csv = [
  'Timestamp,Institution Name ,Team Name,"Wings (Minimum of 2, Maximum of 3)",English Wing,French Wing,German Wing,Heritage & Horizons (History + Geography)',
  '07/12/2026 19:26:37,Aitchison College,The Lark,"English, Heritage & Horizons (History + Geography)","Fantasia (Required), Alexandria’s Myths (Required)",,"German Quiz (Required)","Xenophon\'s Labyrinth (Required)"',
  '07/12/2026 19:30:00,Beaconhouse,Static,French,, "Cultural Expo (Required), Francophone Quiz (Required)",,'
].join('\n');

const sheet = readRegistrations(csv);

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
    'registered teams stand at zero',
    withRegisteredTeams([], sheet.teams, 'Fantasia').rows.length === 1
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
    console.log('   categories:', team.categories.join(', ') || '(none)');
    console.log('   first board:', picks(team.categories)[0] || '(none)', '->', wingFor(picks(team.categories)[0]) || '(no wing)');
  }
} catch (error) {
  console.log('\nlive sheet not read:', error.message);
}

process.exit(failed ? 1 : 0);
