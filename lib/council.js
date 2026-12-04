export const COUNCIL = [
  'Ali Nawaz',
  'M. Aayan Ahmed',
  'Mehdi Ali Syed',
  'Momin Hashim'
];

export function isCouncilMember(name) {
  const wanted = String(name || '').trim().toLowerCase();
  return COUNCIL.some(member => member.toLowerCase() === wanted);
}
