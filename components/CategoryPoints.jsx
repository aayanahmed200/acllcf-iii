'use client';

import { useEffect, useState } from 'react';
import Loader from './Loader';
import Select from './Select';
import { WING_NAMES, key, picks, wingFor, withRegisteredTeams } from '../lib/category-picks';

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

  const teams = roster.map(team => ({
    ...team,
    categories: picks(team.categories?.length ? team.categories : team.category)
  }));

  // Categories that a team picked but that no round has scored yet still get
  // a board, placed in the wing the guide gives them.
  const registered = [];

  for (const team of teams) {
    for (const pick of team.categories) {
      const wingName = wingFor(pick);
      if (!wingName) continue;
      registered.push({ category: pick, wing: wingName });
    }
  }

  const options = [
    ...sheets.map(sheet => ({ category: sheet.category, wing: sheet.wing })),
    ...registered
  ];

  const wings = WING_NAMES.filter(name => options.some(option => option.wing === name));
  const chosenWing = wings.includes(wing) ? wing : wings[0] || '';
  const categories = [
    ...new Set(
      options
        .filter(option => option.wing === chosenWing)
        .map(option => option.category)
    )
  ].sort((a, b) => a.localeCompare(b));
  const chosenCategory = categories.includes(category) ? category : categories[0] || '';
  const roundSheets = sheets.filter(
    sheet => sheet.wing === chosenWing && sheet.category === chosenCategory
  );

  // A category can be scored round by round; its one table adds them together.
  const scored = [];

  for (const sheet of roundSheets) {
    for (const entry of sheet.entries) {
      const rowKey = `${key(entry.name)}::${key(entry.school)}`;
      const row = scored.find(item => `${key(item.name)}::${key(item.school)}` === rowKey);
      if (row) row.points += entry.points;
      else scored.push({ name: entry.name, school: entry.school, points: entry.points });
    }
  }

  // Every team that picked this category stands in it, scored or not.
  const { rows: board, waiting } = withRegisteredTeams(scored, teams, chosenCategory);

  if (state === 'loading') return <Loader label="Loading category points" />;

  if (state === 'error') {
    return (
      <p className="board-empty">
        Category points could not be loaded right now. Refresh the page in a moment.
      </p>
    );
  }

  if (wings.length === 0) {
    return (
      <p className="board-empty">
        Category points appear here once a team registers or a category is published.
      </p>
    );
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
          options={wings.map(name => ({ value: name, label: name }))}
        />
        <Select
          label="Category"
          value={chosenCategory}
          placeholder="Select category"
          onChange={setCategory}
          options={categories.map(name => ({ value: name, label: name }))}
        />
      </div>

      <h2 className="category-title">{chosenCategory}</h2>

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
