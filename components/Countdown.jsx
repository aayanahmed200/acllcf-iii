'use client';

import { useEffect, useState } from 'react';

const OPENS = new Date('2027-01-15T09:00:00+05:00');

function split(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60
  };
}

const UNITS = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Minutes' },
  { key: 'seconds', label: 'Seconds' }
];

export default function Countdown() {
  const [left, setLeft] = useState(null);

  useEffect(() => {
    const update = () => setLeft(split(OPENS.getTime() - Date.now()));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  const finished = left && left.days === 0 && left.hours === 0 && left.minutes === 0 && left.seconds === 0;

  return (
    <div className="countdown" role="timer" aria-label="Time until the festival opens">
      {UNITS.map(unit => (
        <div className="count-unit" key={unit.key}>
          <span className="count-value" suppressHydrationWarning>
            {left ? String(left[unit.key]).padStart(2, '0') : '--'}
          </span>
          <span className="count-label">{unit.label}</span>
        </div>
      ))}
      {finished ? <p className="count-closed">The festival is under way.</p> : null}
    </div>
  );
}
