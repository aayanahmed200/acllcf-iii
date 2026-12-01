'use client';

import { useEffect } from 'react';
import { track } from '@vercel/analytics';

const FORM_HOST = 'docs.google.com/forms';

// The entry form itself is a Google Form, so the site cannot see a completed registration.
// This records the click that leaves for it, which is the closest honest signal available.
export default function RegistrationTracking() {
  useEffect(() => {
    function onClick(event) {
      const link = event.target?.closest?.('a[href]');
      if (!link) return;

      const href = link.getAttribute('href') || '';
      if (!href.includes(FORM_HOST)) return;

      const label = (link.textContent || '').trim().slice(0, 40) || 'unlabelled link';

      try {
        track('registration_open', { source: label });
      } catch {
        // Analytics being unavailable must never block the link.
      }
    }

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
