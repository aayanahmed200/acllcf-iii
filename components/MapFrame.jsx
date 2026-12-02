'use client';

import { useState } from 'react';

const MAP = 'https://www.google.com/maps?q=31.5516555,74.3463241&z=16&output=embed';

export default function MapFrame() {
  const [loaded, setLoaded] = useState(false);

  if (loaded) {
    return (
      <div className="map-frame is-live">
        <iframe
          title="Map showing Aitchison College, Lahore"
          src={MAP}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      className="map-frame map-facade"
      onClick={() => setLoaded(true)}
      aria-label="Load the map of Aitchison College, Lahore"
    >
      <img src="/campus-aerial.webp" alt="" width="800" height="450" loading="lazy" />
      <span className="map-facade-label">Open the map</span>
    </button>
  );
}
