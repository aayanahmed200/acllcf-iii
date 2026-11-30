'use client';

import { useCallback, useEffect, useState } from 'react';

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
          {state === 'loading' && <p className="board-empty">Loading standings…</p>}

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
