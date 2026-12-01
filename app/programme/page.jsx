'use client';

import { useEffect, useMemo, useState } from 'react';

const SLOT = 60 * 60 * 1000;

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

function relative(ms) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'}`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const rest = minutes % 60;
    return `${hours} hour${hours === 1 ? '' : 's'}${rest ? ` ${rest} min` : ''}`;
  }

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'}`;
}

function spellDays(ms) {
  const days = Math.ceil(ms / 86400000);
  return `${days} day${days === 1 ? '' : 's'}`;
}

export default function ProgrammePage() {
  const [items, setItems] = useState(null);
  const [state, setState] = useState('loading');
  const [now, setNow] = useState(() => Date.now());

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

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const ordered = useMemo(
    () => [...(items || [])].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)),
    [items]
  );

  const timeline = useMemo(() => {
    if (ordered.length === 0) return { phase: 'empty' };

    const first = new Date(ordered[0].startsAt).getTime();
    if (now < first) {
      return { phase: 'before', first: ordered[0], until: first - now };
    }

    let seen = -1;
    for (let index = 0; index < ordered.length; index += 1) {
      if (new Date(ordered[index].startsAt).getTime() <= now) seen = index;
    }

    const past = ordered[seen];
    const upcoming = ordered.find(item => new Date(item.startsAt).getTime() > now) || null;
    const startedFor = now - new Date(past.startsAt).getTime();
    const live = startedFor < SLOT;

    return {
      phase: live ? 'live' : upcoming ? 'between' : 'done',
      current: live ? past : null,
      startedFor,
      untilNext: upcoming ? new Date(upcoming.startsAt).getTime() - now : 0,
      next: upcoming,
      last: past
    };
  }, [ordered, now]);

  const liveId = timeline.current?.id;
  const nextId = timeline.next?.id;

  const days = new Map();
  for (const item of ordered) {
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
            Rounds, venues and start times for 15–16 January 2027. This page follows the
            clock while the festival is running.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          {state === 'loading' && (
            <>
              <div className="now-panel is-skeleton" aria-hidden="true">
                <span className="skeleton skeleton-kicker" />
                <span className="skeleton skeleton-line" />
              </div>
              <div className="skeleton-list" aria-hidden="true">
                {[0, 1, 2, 3].map(row => (
                  <div className="skeleton-row" key={row}>
                    <span className="skeleton skeleton-time" />
                    <span className="skeleton skeleton-line" />
                    <span className="skeleton skeleton-meta" />
                  </div>
                ))}
              </div>
            </>
          )}

          {state === 'error' && (
            <p className="board-empty">The programme is unavailable right now. Try again shortly.</p>
          )}

          {state === 'ready' && timeline.phase === 'empty' && (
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

          {state === 'ready' && timeline.phase === 'before' && (
            <div className="now-panel is-before">
              <p className="now-kicker">Before the festival</p>
              <h2 className="now-title">Opens {formatDay(timeline.first.startsAt)}</h2>
              <p className="now-meta">
                First round at {formatTime(timeline.first.startsAt)} —{' '}
                {timeline.first.category}
                {timeline.first.round ? ` · ${timeline.first.round}` : ''}
                {timeline.first.venue ? ` · ${timeline.first.venue}` : ''}
              </p>
              <p className="now-foot">
                {spellDays(timeline.until)} until the first round. {ordered.length} scheduled
                round{ordered.length === 1 ? '' : 's'} published so far.
              </p>
            </div>
          )}

          {state === 'ready' && timeline.phase === 'live' && (
            <div className="now-panel is-live">
              <p className="now-kicker">
                <span className="live-dot" aria-hidden="true" />
                On now
              </p>
              <h2 className="now-title">
                {timeline.current.category}
                {timeline.current.round ? ` · ${timeline.current.round}` : ''}
              </h2>
              <p className="now-meta">
                {timeline.current.wing} ·{' '}
                {timeline.current.venue || 'Venue to be confirmed'} · started{' '}
                {formatTime(timeline.current.startsAt)}
              </p>
              <p className="now-foot">
                Running for {relative(timeline.startedFor)}.{' '}
                {timeline.next
                  ? `Next: ${timeline.next.category} at ${formatTime(timeline.next.startsAt)}.`
                  : 'This is the last round of the programme.'}
              </p>
            </div>
          )}

          {state === 'ready' && timeline.phase === 'between' && (
            <div className="now-panel is-between">
              <p className="now-kicker">Between rounds</p>
              <h2 className="now-title">
                Next: {timeline.next.category}
                {timeline.next.round ? ` · ${timeline.next.round}` : ''}
              </h2>
              <p className="now-meta">
                {formatDay(timeline.next.startsAt)} at {formatTime(timeline.next.startsAt)} ·{' '}
                {timeline.next.venue || 'Venue to be confirmed'}
              </p>
              <p className="now-foot">Starts in {relative(timeline.untilNext)}.</p>
            </div>
          )}

          {state === 'ready' && timeline.phase === 'done' && (
            <div className="now-panel is-done">
              <p className="now-kicker">Programme complete</p>
              <h2 className="now-title">Every published round has started.</h2>
              <p className="now-foot">
                Last round: {timeline.last.category} at {formatTime(timeline.last.startsAt)}.
                Follow the standings for results.
              </p>
            </div>
          )}

          {state === 'ready' && ordered.length > 0 && (
            <div className="programme">
              {[...days.entries()].map(([day, rounds]) => {
                const today = formatDay(now) === day;

                return (
                  <section className="programme-day" key={day}>
                    <h2 className="programme-date">
                      {day}
                      {today ? <span className="day-flag">Today</span> : null}
                    </h2>
                    <ul className="programme-list">
                      {rounds.map(item => {
                        const isLive = liveId === item.id;
                        const isNext = nextId === item.id;
                        const classes = ['programme-row', isLive ? 'is-live' : '', isNext ? 'is-next' : '']
                          .filter(Boolean)
                          .join(' ');

                        return (
                          <li className={classes} key={item.id}>
                            <time dateTime={item.startsAt}>{formatTime(item.startsAt)}</time>
                            <div>
                              <p className="programme-category">
                                {item.category}
                                {item.round ? ` · ${item.round}` : ''}
                              </p>
                              <p className="programme-wing">{item.wing}</p>
                            </div>
                            <span className="programme-venue">
                              {item.venue || 'Venue to be confirmed'}
                            </span>
                            {isLive ? <span className="row-flag">Now</span> : null}
                            {isNext ? <span className="row-flag is-quiet">Next</span> : null}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
