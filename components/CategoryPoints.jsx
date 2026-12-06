'use client';

import { useEffect, useState } from 'react';
import Loader from './Loader';
import Select from './Select';
import { WINGS_IN_SITE_ORDER } from '../lib/guide';

const WING_NAMES = WINGS_IN_SITE_ORDER.map(wing => wing.name);

export default function CategoryPoints() {
  const [state, setState] = useState('loading');
  const [sheets, setSheets] = useState([]);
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
        setState('ready');
      } catch {
        if (active) setState('error');
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const wings = WING_NAMES.filter(name => sheets.some(sheet => sheet.wing === name));
  const chosenWing = wings.includes(wing) ? wing : wings[0] || '';
  const categories = [
    ...new Set(
      sheets.filter(sheet => sheet.wing === chosenWing).map(sheet => sheet.category)
    )
  ].sort((a, b) => a.localeCompare(b));
  const chosenCategory = categories.includes(category) ? category : categories[0] || '';
  const roundSheets = sheets.filter(
    sheet => sheet.wing === chosenWing && sheet.category === chosenCategory
  );

  // A category can be scored round by round; its one table adds them together.
  const totals = new Map();

  for (const sheet of roundSheets) {
    for (const entry of sheet.entries) {
      const key = `${entry.name}::${entry.school}`;
      const row = totals.get(key) || { name: entry.name, school: entry.school, points: 0 };
      row.points += entry.points;
      totals.set(key, row);
    }
  }

  const board = [...totals.values()].sort(
    (a, b) => b.points - a.points || a.name.localeCompare(b.name)
  );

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
        Category points appear here once a category is published.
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
    </>
  );
}
