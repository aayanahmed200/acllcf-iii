'use client';

function recordClick() {
  const body = JSON.stringify({ source: 'form', referrer: document.referrer || '' });

  try {
    if (navigator.sendBeacon) {
      const sent = navigator.sendBeacon(
        '/api/entry-click',
        new Blob([body], { type: 'application/json' })
      );
      if (sent) return;
    }
  } catch {
    // Fall through to a keepalive fetch.
  }

  fetch('/api/entry-click', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true
  }).catch(() => {});
}

export default function EntryFormLink({ href, children }) {
  return (
    <a
      className="register-card primary"
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={recordClick}
    >
      {children}
    </a>
  );
}
