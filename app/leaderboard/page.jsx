'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Loader from '../../components/Loader';
import Select from '../../components/Select';
import { WINGS_IN_SITE_ORDER } from '../../lib/guide';

const WING_NAMES = WINGS_IN_SITE_ORDER.map(wing => wing.name);

export default function LeaderboardPage() {
  const [data, setData] = useState(null);
  const [state, setState] = useState('loading');

  const [pointsOpen, setPointsOpen] = useState(false);
  const [pointsState, setPointsState] = useState('idle');
  const [sheets, setSheets] = useState([]);
  const [wing, setWing] = useState('');
  const [category, setCategory] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/standings', { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || 'Unavailable');
      setData(payload);
      setState('ready');
    } catch {
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [load]);

  const loadPoints = useCallback(async () => {
    setPointsState('loading');

    try {
      const response = await fetch('/api/results', { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error();
      setSheets(payload.categories || []);
      setWing('');
      setCategory('');
      setPointsState('ready');
    } catch {
      setSheets([]);
      setPointsState('error');
    }
  }, []);

  function togglePoints() {
    if (pointsOpen) {
      setPointsOpen(false);
      return;
    }

    // Points move as categories are scored, so the panel reads them afresh each time.
    setPointsOpen(true);
    loadPoints();
  }

  const published = (data?.teams || []).map((team, index) => ({
    rank: index + 1,
    team: team.name,
    school: team.school,
    points: team.points
  }));

  const rows = published;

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

  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Standings.</h1>
          <p className="page-lead">
            The overall table, awarded on points across all five wings.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          {state === 'loading' && <Loader label="Loading standings" />}

          {state !== 'loading' && (
            <>
              {rows.length === 0 && (
                <p className="board-meta board-empty">
                  The table opens as soon as teams are registered. Teams arrive from the
                  registration form automatically.
                </p>
              )}

              {rows.length > 0 && (
                <>
                  <div className="leaderboard">
                    <div className="lb-row lb-head">
                      <span>Rank</span>
                      <span>Team</span>
                      <span>School</span>
                      <span className="lb-points">Points</span>
                    </div>

                    <ol className="lb-list">
                      {rows.map(row => (
                        <li className="lb-row" key={`${row.team}-${row.school}`}>
                          <span className="lb-rank">{String(row.rank).padStart(2, '0')}</span>
                          <span className="lb-team">
                            {row.team}
                            {row.points > 0 && (row.rank === 1 || row.rank === 2) ? (
                              <span className={`lb-tag ${row.rank === 1 ? 'gold' : 'silver'}`}>
                                {row.rank === 1 ? 'Best team' : 'Runner-up'}
                              </span>
                            ) : null}
                          </span>
                          <span className="lb-school">{row.school}</span>
                          <span className="lb-points">{row.points}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <p className="board-meta">
                    {data.results > 0
                      ? `${data.results} published result${data.results === 1 ? '' : 's'} · updates every 30 seconds`
                      : 'Provisional table — points are added as rounds are scored.'}
                  </p>
                </>
              )}

              <div className="section-actions">
                <button
                  className="button ghost"
                  type="button"
                  aria-expanded={pointsOpen}
                  aria-controls="category-points"
                  onClick={togglePoints}
                >
                  {pointsOpen ? 'Hide category points' : 'Category points'}
                </button>
                <Link className="text-link" href="/results">
                  Category results, wing by wing
                </Link>
              </div>

              {pointsOpen && (
                <div className="category-points" id="category-points">
                  {pointsState === 'loading' && <Loader label="Loading category points" />}

                  {pointsState === 'error' && (
                    <p className="board-empty">
                      Category points could not be loaded right now. Try again in a moment.
                    </p>
                  )}

                  {pointsState === 'ready' && wings.length === 0 && (
                    <p className="board-empty">
                      Category points appear here once a category is published.
                    </p>
                  )}

                  {pointsState === 'ready' && wings.length > 0 && (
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
                          options={categories.map(name => ({
                            value: name,
                            label: name
                          }))}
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
                              <span className="lb-rank">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span className="lb-team">{row.name}</span>
                              <span className="lb-school">{row.school}</span>
                              <span className="lb-points">{row.points}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      {roundSheets.length > 1 ? (
                        <p className="board-meta">
                          Points from every round of the category added together.
                        </p>
                      ) : null}
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
