// bun scripts/check-registrations.mjs
// Reads a sample registration sheet, then puts the picked categories on the
// category board the way the leaderboard does.
import { readRegistrations } from '../lib/sheet';
import { picks, wingFor, withRegisteredTeams } from '../lib/category-picks';

const csv = [
  'Timestamp,School Name,Team Name,Category',
  '2027-01-02 10:00:00,Aitchison College,The Lark,Fantasia',
  '2027-01-02 10:04:00,Aitchison College,The Lark,Fantasia',
  '2027-01-02 10:05:00,Beaconhouse,Quill & Ink,"Alexandria’s Myths"',
  '2027-01-02 10:06:00,Beaconhouse,Static,Icarus’ Interpretive Contest',
  '2027-01-02 10:07:00,Beaconhouse,Nameless,'
].join('\n');

const sheet = readRegistrations(csv);

console.log('rows:', sheet.rows, 'skipped:', sheet.skipped);
console.log('picks a category:', sheet.picksCategory);
console.log('columns:', sheet.mapping);
for (const team of sheet.teams) {
  console.log('·', team.name, '|', team.school, '|', team.category || '(none)', '->', wingFor(team.category) || '(no wing)');
}

console.log('\nwing lookup');
console.log('  Fantasia ->', wingFor('fantasia '));
console.log('  Prospero ->', wingFor('Prospero’s Poetry'));
console.log('  made up ->', JSON.stringify(wingFor('Chess Blitz')));
console.log('  two picks ->', picks('Fantasia, Alexandria’s Myths'));

console.log('\nboard for Fantasia');
console.log('  scored:', [{ name: 'The Lark', school: 'Aitchison College', points: 12 }]);
const board = withRegisteredTeams(
  [{ name: 'The Lark', school: 'Aitchison College', points: 12 }],
  sheet.teams,
  'Fantasia'
);
for (const row of board.rows) console.log('  ·', row.points, row.name, '|', row.school);
console.log('  not scored yet:', board.waiting);

const checks = [
  ['The Lark keeps its 12 points', board.rows.find(row => row.name === 'The Lark')?.points === 12],
  ['Quill & Ink is not on the Fantasia board', !board.rows.some(row => row.name === 'Quill & Ink')],
  ['every category name maps to a wing', sheet.teams.every(team => !team.category || wingFor(team.category))],
  ['a made-up category has no wing', wingFor('Chess Blitz') === '']
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(ok ? 'ok  ' : 'FAIL', label);
  if (!ok) failed += 1;
}
process.exit(failed ? 1 : 0);
