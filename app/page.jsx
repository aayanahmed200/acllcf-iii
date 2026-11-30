import Link from 'next/link';
import { InstagramIcon, MailIcon, PinIcon } from '../components/Icons';

export const metadata = {
  alternates: { canonical: '/' }
};

const WINGS = [
  { name: 'English', copy: 'Debate, creative writing, drama and literary analysis.' },
  { name: 'French', copy: 'Language, poetry and Francophone culture.' },
  { name: 'German', copy: 'Language skills, poetry and cultural knowledge.' },
  { name: 'Heritage & Horizons', copy: 'History and geography, read together.' },
  { name: 'Faith & Expression', copy: 'Islamic Studies and Urdu: recitation, speeches and mushaira.' }
];

export default function HomePage() {
  return (
    <main id="main">
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <img
            src="/campus-aerial.webp"
            alt=""
            width="3200"
            height="1422"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <h1 className="hero-wordmark">ACLLCF III</h1>
      </section>

      <section className="section">
        <div className="wrap split">
          <h2 className="section-title">Literature, languages and culture.</h2>
          <div>
            <p className="section-note">
              Two days of competition across five wings at Aitchison College, Lahore.
              The third edition runs 15–16 January 2027.
            </p>

            <div className="stats">
              <div className="stat">
                <p className="value">850+</p>
                <p className="label">Delegates at ACLLCF II</p>
              </div>
              <div className="stat">
                <p className="value">02</p>
                <p className="label">Days</p>
              </div>
              <div className="stat">
                <p className="value">30+</p>
                <p className="label">Categories</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Five wings.</h2>

          <div className="wings-list">
            {WINGS.map(wing => (
              <article className="wing-row" key={wing.name}>
                <h3 className="wing-name">{wing.name}</h3>
                <p className="wing-copy">{wing.copy}</p>
              </article>
            ))}
          </div>

          <div className="section-foot">
            <Link className="text-link" href="/wings">
              See every wing
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="section-title">The venue.</h2>

          <div className="venue-grid">
            <div>
              <p className="venue-name">Aitchison College</p>
              <p className="venue-meta">15–16 January 2027 · Lahore, Pakistan</p>

              <a
                className="venue-link"
                href="https://www.google.com/maps/dir/?api=1&destination=31.5516555,74.3463241"
                target="_blank"
                rel="noreferrer"
              >
                <PinIcon className="link-icon" /> Directions
              </a>

              <div className="icon-links">
                <a className="icon-link" href="mailto:acllcf.iii@gmail.com" aria-label="Email the festival">
                  <MailIcon />
                </a>
                <a
                  className="icon-link"
                  href="https://instagram.com/acllcf"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="ACLLCF on Instagram"
                >
                  <InstagramIcon />
                </a>
              </div>
            </div>

            <div className="map-frame">
              <iframe
                title="Map showing Aitchison College, Lahore"
                src="https://www.google.com/maps?q=31.5516555,74.3463241&z=15&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
