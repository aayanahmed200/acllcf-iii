// Combines the scores that came back from the server with a draft held in this browser.
// A draft entry is only used for teams the server has no score for, so points entered on
// another device can never be overwritten by an older local copy.

export function mergeServerAndDraft(rows, draft) {
  const scores = {};
  const scored = new Set();

  for (const row of rows || []) {
    if (!row || typeof row.team_id !== 'string') continue;
    const value = row.points === null || row.points === undefined ? '' : String(row.points);
    scores[row.team_id] = value;
    if (value !== '') scored.add(row.team_id);
  }

  const pending = {};
  let restored = 0;
  let setAside = 0;

  for (const [teamId, value] of Object.entries(draft || {})) {
    if (typeof value !== 'string') continue;

    if (scored.has(teamId)) {
      setAside += 1;
      continue;
    }

    scores[teamId] = value;
    pending[teamId] = value;
    restored += 1;
  }

  return { scores, pending, restored, setAside };
}
