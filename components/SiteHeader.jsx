'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/wings', label: 'Wings' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/contact', label: 'Contact' }
];

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    return () => document.body.classList.remove('menu-open');
  }, [open]);

  return (
    <>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <nav className="site-nav" aria-label="Festival">
          {NAV.map(item => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          className={`menu-toggle${open ? ' is-open' : ''}`}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(value => !value)}
        >
          <span className="menu-toggle-label">{open ? 'Close' : 'Menu'}</span>
          <span className="menu-toggle-bars" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>

        <Link className="site-mark" href="/" aria-label="ACLLCF III home">
          <img src="/emblem.png" alt="" width="46" height="46" />
        </Link>
      </header>

      <div id="mobile-menu" className={`mobile-menu${open ? ' is-open' : ''}`} hidden={!open}>
        <nav aria-label="Festival sections">
          {NAV.map((item, index) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              {item.label}
            </Link>
          ))}
          <Link href="/admin" onClick={() => setOpen(false)}>
            <span>06</span>
            Staff access
          </Link>
        </nav>
        <p className="mobile-menu-foot">Aitchison College · Lahore · 15–16 January 2027</p>
      </div>
    </>
  );
}
