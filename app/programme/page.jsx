'use client';

import { useEffect, useState } from 'react';

function formatTime(value) {
  return new Date(value).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Karachi'
  });
}

function formatDay(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Karachi'
  });
}

export default function ProgrammePage() {
  const [items, setItems] = useState(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    let active = true;

    fetch('/api/programme', { cache: 'no-store' })
      .then(response => response.json())
      .then(payload => {
        if (!active) return;
        setItems(payload.items || []);
        setState('ready');
      })
      .catch(() => {
        if (active) setState('error');
      });

    return () => {
      active = false;
    };
  }, []);

  const days = new Map();
  for (const item of items || []) {
    const key = formatDay(item.startsAt);
    if (!days.has(key)) days.set(key, []);
    days.get(key).push(item);
  }

  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Programme.</h1>
          <p className="page-lead">
            Rounds, venues and start times for 15–16 January 2027. The running order is
            confirmed by the festival office as entries close.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          {state === 'loading' && (
            <div className="skeleton-list" aria-hidden="true">
              {[0, 1, 2, 3].map(row => (
                <div className="skeleton-row" key={row}>
                  <span className="skeleton skeleton-time" />
                  <span className="skeleton skeleton-line" />
                  <span className="skeleton skeleton-meta" />
                </div>
              ))}
            </div>
          )}

          {state === 'error' && (
            <p className="board-empty">The programme is unavailable right now. Try again shortly.</p>
          )}

          {state === 'ready' && items.length === 0 && (
            <div className="empty-block">
              <h2>Not published yet</h2>
              <p>
                Times and venues appear here once the office confirms the running order. The
                category guide describes what each round involves in the meantime.
              </p>
              <a
                className="button"
                href="https://drive.google.com/file/d/1BYwz_g3W-7jigWQY8IYKOsGHrDjnX4yT/view?usp=sharing"
                target="_blank"
                rel="noreferrer"
              >
                Category guide
              </a>
            </div>
          )}

          {state === 'ready' && items.length > 0 && (
            <div className="programme">
              {[...days.entries()].map(([day, rounds]) => (
                <section className="programme-day" key={day}>
                  <h2 className="programme-date">{day}</h2>
                  <ul className="programme-list">
                    {rounds.map(item => (
                      <li className="programme-row" key={item.id}>
                        <time dateTime={item.startsAt}>{formatTime(item.startsAt)}</time>
                        <div>
                          <p className="programme-category">
                            {item.category}
                            {item.round ? ` · ${item.round}` : ''}
                          </p>
                          <p className="programme-wing">{item.wing}</p>
                        </div>
                        <span className="programme-venue">{item.venue || 'Venue to be confirmed'}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
