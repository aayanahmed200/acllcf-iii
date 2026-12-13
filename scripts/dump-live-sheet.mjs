// bun scripts/dump-live-sheet.mjs
// Prints every team, its chosen wings and each pick with the wing column it
// came from, using the live registration sheet.
import { readFileSync } from 'node:fs';
import { readRegistrations } from '../lib/sheet';

const file = process.argv[2];
const text = file
  ? readFileSync(file, 'utf8')
  : await (await fetch(
      'https://docs.google.com/spreadsheets/d/1BTlGWB0EyDPEwkLHILQcHjg6IiR7Utd2aE2zOysPm7s/gviz/tq?tqx=out:csv',
      { cache: 'no-store' }
    )).text();

const sheet = readRegistrations(text);

console.log('rows:', sheet.rows, 'teams:', sheet.teams.length, 'skipped:', sheet.skipped);
console.log('columns:', sheet.mapping);
console.log('wing columns found:', sheet.picksCategory);

for (const team of sheet.teams) {
  console.log('\n·', team.name, '|', team.school);
  console.log('   wings chosen:', team.wings.join(' / ') || '(none)');
  for (const pick of team.picks) {
    console.log('   -', pick.name, '->', pick.wing || '(no wing)');
  }
}
