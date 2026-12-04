'use client';

import { useCallback, useEffect, useState } from 'react';
import Loader from '../../components/Loader';

const SAMPLE = [
  { rank: 1, team: 'LGS Phase 1 Team A', school: 'LGS Phase 1', points: 0 },
  { rank: 2, team: 'LGS Phase 1 Team B', school: 'LGS Phase 1', points: 0 },
  { rank: 3, team: 'TNS DHA Team AA', school: 'TNS DHA', points: 0 },
  { rank: 4, team: 'TNS DHA Team AB', school: 'TNS DHA', points: 0 }
];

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

  const published = (data?.teams || []).map((team, index) => ({
    rank: index + 1,
    team: team.name,
    school: team.school,
    points: team.points
  }));

  const rows = published.length > 0 ? published : SAMPLE;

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
                        {row.rank === 1 || row.rank === 2 ? (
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
                {published.length > 0
                  ? `${data.results} published result${data.results === 1 ? '' : 's'} · updates every 30 seconds`
                  : 'Provisional table — points are added as rounds are scored.'}
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
