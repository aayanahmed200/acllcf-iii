'use client';

import { useEffect, useState } from 'react';

const CLOSES = new Date('2027-01-05T23:59:59+05:00');

function distance() {
  const diff = CLOSES.getTime() - Date.now();
  if (diff <= 0) return null;

  const days = Math.floor(diff / 86400000);
  if (days >= 1) return `${days} day${days === 1 ? '' : 's'}`;

  const hours = Math.floor(diff / 3600000);
  return `${hours} hour${hours === 1 ? '' : 's'}`;
}

export default function Countdown() {
  const [left, setLeft] = useState('5 January 2027');

  useEffect(() => {
    const update = () => setLeft(distance() || 'Closed');
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);

  return <span suppressHydrationWarning>{left}</span>;
}
