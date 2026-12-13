'use client';

import { useEffect, useState } from 'react';
import Loader from './Loader';
import Select from './Select';
import { WINGS_IN_SITE_ORDER } from '../lib/guide';
import { key, teamPicks, withRegisteredTeams } from '../lib/category-picks';

// The guide lists every wing and every category, so the dropdowns show the
// whole programme even before a single round is scored.
const GUIDE_WINGS = WINGS_IN_SITE_ORDER.map(wing => ({
  name: wing.name,
  categories: wing.categories.map(category => category.title)
}));

export default function CategoryPoints() {
  const [state, setState] = useState('loading');
  const [sheets, setSheets] = useState([]);
  const [roster, setRoster] = useState([]);
  const [wing, setWing] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const response = await fetch('/api/results', { cache: 'no-store' });
        const payload = await response.json();
        if (!response.ok) throw new Error();
        if (!active) return;
        setSheets(payload.categories || []);
        setRoster(Array.isArray(payload.roster) ? payload.roster : []);
        setState('ready');
      } catch {
        if (active) setState('error');
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const teams = roster.map(team => ({ ...team, picks: teamPicks(team) }));

  // A published wing or category that the guide does not know still gets a
  // board, so nothing scored is ever hidden.
  const wingNames = [
    ...GUIDE_WINGS.map(entry => entry.name),
    ...[...new Set(sheets.map(sheet => sheet.wing).filter(Boolean))].filter(
      name => !GUIDE_WINGS.some(entry => key(entry.name) === key(name))
    )
  ];

  const chosenWing = wingNames.some(name => key(name) === key(wing)) ? wing : wingNames[0] || '';
  const guideCategories =
    GUIDE_WINGS.find(entry => key(entry.name) === key(chosenWing))?.categories || [];
  const publishedCategories = sheets
    .filter(sheet => key(sheet.wing) === key(chosenWing))
    .map(sheet => sheet.category);
  const ordered = [
    ...guideCategories,
    ...[...new Set(publishedCategories)].filter(
      name => name && !guideCategories.some(known => key(known) === key(name))
    )
  ];

  const chosenCategory = ordered.some(name => key(name) === key(category))
    ? ordered.find(name => key(name) === key(category))
    : ordered[0] || '';

  const roundSheets = sheets.filter(
    sheet => key(sheet.wing) === key(chosenWing) && key(sheet.category) === key(chosenCategory)
  );

  // A category can be scored round by round; its one table adds them together.
  const scored = [];

  for (const sheet of roundSheets) {
    for (const entry of sheet.entries || []) {
      const rowKey = `${key(entry.name)}::${key(entry.school)}`;
      const row = scored.find(item => `${key(item.name)}::${key(item.school)}` === rowKey);
      if (row) row.points += entry.points;
      else scored.push({ name: entry.name, school: entry.school, points: entry.points });
    }
  }

  // Every team that picked this category stands in it, scored or not.
  const { rows: board, waiting } = withRegisteredTeams(
    scored,
    teams,
    chosenCategory,
    chosenWing
  );

  if (state === 'loading') return <Loader label="Loading category points" />;

  if (state === 'error') {
    return (
      <p className="board-empty">
        Category points could not be loaded right now. Refresh the page in a moment.
      </p>
    );
  }

  if (!chosenWing || !chosenCategory) {
    return <p className="board-empty">Category points appear here once the guide is loaded.</p>;
  }

  return (
    <>
      <div className="category-filters">
        <Select
          label="Wing"
          value={chosenWing}
          placeholder="Select wing"
          onChange={name => {
            setWing(name);
            setCategory('');
          }}
          options={wingNames.map(name => ({ value: name, label: name }))}
        />
        <Select
          label="Category"
          value={chosenCategory}
          placeholder="Select category"
          onChange={setCategory}
          options={ordered.map(name => ({ value: name, label: name }))}
        />
      </div>

      <h2 className="category-title">{chosenCategory}</h2>

      {board.length > 0 ? (
        <div className="leaderboard">
          <div className="lb-row lb-head">
            <span>Rank</span>
            <span>Team</span>
            <span>School</span>
            <span className="lb-points">Points</span>
          </div>

          <ol className="lb-list">
            {board.map((row, index) => (
              <li className="lb-row" key={`${row.name}::${row.school}`}>
                <span className="lb-rank">{String(index + 1).padStart(2, '0')}</span>
                <span className="lb-team">{row.name}</span>
                <span className="lb-school">{row.school}</span>
                <span className="lb-points">{row.points}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p className="board-empty">
          No team has picked this category yet. It opens as soon as a team registers for it.
        </p>
      )}

      {roundSheets.length > 1 ? (
        <p className="board-meta">Points from every round of the category added together.</p>
      ) : null}

      {waiting > 0 ? (
        <p className="board-meta">
          {waiting === 1
            ? 'One registered team is not scored yet.'
            : `${waiting} registered teams are not scored yet.`}
        </p>
      ) : null}
    </>
  );
}
