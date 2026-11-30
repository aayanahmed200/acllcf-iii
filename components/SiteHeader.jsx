'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/wings', label: 'Wings' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/contact', label: 'Contact' }
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    if (!open) return undefined;

    const firstLink = menuRef.current && menuRef.current.querySelector('a');
    if (firstLink) firstLink.focus({ preventScroll: true });

    const onKey = event => {
      if (event.key === 'Escape') {
        setOpen(false);
        if (toggleRef.current) toggleRef.current.focus({ preventScroll: true });
      }
    };
    const onResize = () => {
      if (window.innerWidth > 960) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      document.body.classList.remove('menu-open');
    };
  }, [open]);

  const isCurrent = href => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <Link className="site-mark" href="/" aria-label="ACLLCF III — home">
          <img src="/emblem.png" alt="" width="46" height="46" aria-hidden="true" />
        </Link>

        <nav className="site-nav" aria-label="Festival">
          {NAV.map(item => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          ref={toggleRef}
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
      </header>

      <div
        id="mobile-menu"
        ref={menuRef}
        className={`mobile-menu${open ? ' is-open' : ''}`}
        hidden={!open}
      >
        <nav aria-label="Festival sections">
          {NAV.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={isCurrent(item.href) ? 'page' : undefined}
            >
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
