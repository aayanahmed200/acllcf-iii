'use client';

import { useCallback, useEffect, useState } from 'react';
import Loader from '../../components/Loader';

function Table({ title, rows, firstColumn, secondColumn, empty }) {
  return (
    <div className="board">
      <div className="board-head">
        <h2>{title}</h2>
        <span>Published points</span>
      </div>

      {rows.length === 0 ? (
        <p className="board-empty">{empty}</p>
      ) : (
        <table className="board-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">{firstColumn}</th>
              <th scope="col">{secondColumn}</th>
              <th scope="col" className="num">Points</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id}>
                <td className="rank">{row.rank}</td>
                <td className="name">{row.name || row.school}</td>
                <td className="sub">{row.name ? row.school : `${row.teams} team${row.teams === 1 ? '' : 's'}`}</td>
                <td className="num">{row.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default function LeaderboardPage() {
  const [data, setData] = useState(null);
  const [state, setState] = useState('loading');
  const [categories, setCategories] = useState([]);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/standings', { cache: 'no-store' });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.error || 'Unavailable');
      const byCategory = await fetch('/api/results', { cache: 'no-store' })
        .then(response => response.json())
        .catch(() => ({ categories: [] }));

      setData(payload);
      setCategories(byCategory.categories || []);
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

  const teams = data?.teams || [];
  const delegations = data?.delegations || [];

  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Standings.</h1>
          <p className="page-lead">
            Live team and delegation tables, updated as results are published.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          {state === 'loading' && <Loader label="Loading standings" />}

          {state === 'error' && (
            <p className="board-empty">
              Standings are unavailable right now. Refresh in a moment.
            </p>
          )}

          {state === 'ready' && (
            <>
              <Table
                title="Team awards"
                rows={teams.map((team, index) => ({ ...team, id: `${team.name}-${team.school}-${index}` }))}
                firstColumn="Team"
                secondColumn="School"
                empty="No results published yet. Teams and delegations appear once the first round is scored."
              />

              <Table
                title="Delegation awards"
                rows={delegations.map((row, index) => ({ ...row, id: `${row.school}-${index}` }))}
                firstColumn="School"
                secondColumn="Teams"
                empty="No delegation totals yet."
              />

              {categories.length > 0 && (
                <section className="board board-categories">
                  <div className="board-head">
                    <h2>By category</h2>
                    <span>Top five per round</span>
                  </div>

                  <div className="category-grid">
                    {categories.map(group => (
                      <article
                        className="category-card"
                        key={`${group.wing}-${group.category}-${group.round}`}
                      >
                        <h3>{group.category}</h3>
                        <p className="category-wing">{group.wing}</p>
                        <ol>
                          {group.entries.map(entry => (
                            <li key={`${entry.name}-${entry.place}`}>
                              <span className="cat-rank">{entry.place}</span>
                              <span className="cat-name">
                                {entry.name}
                                <em>{entry.school}</em>
                              </span>
                              <span className="cat-points">{entry.points}</span>
                            </li>
                          ))}
                        </ol>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              <p className="board-meta">
                {data.results} published result{data.results === 1 ? '' : 's'} · updates every 30 seconds
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
