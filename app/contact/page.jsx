import Link from 'next/link';
import { ArrowIcon, InstagramIcon, MailIcon, PinIcon } from '../../components/Icons';

export const metadata = {
  title: 'Contact & Venue',
  alternates: { canonical: '/contact' },
  description:
    'Contact ACLLCF III and find Aitchison College, Lahore, on the map.'
};

export default function ContactPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Get in touch.</h1>
          <p className="page-lead">15–16 January 2027 · Aitchison College, Lahore</p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="contact-cards">
            <a className="contact-card" href="mailto:acllcf.iii@gmail.com">
              <MailIcon />
              <span>
                <span className="k">Email</span>
                <span className="v">acllcf.iii@gmail.com</span>
              </span>
              <ArrowIcon className="go" />
            </a>

            <a
              className="contact-card"
              href="https://instagram.com/acllcf"
              target="_blank"
              rel="noreferrer"
            >
              <InstagramIcon />
              <span>
                <span className="k">Instagram</span>
                <span className="v">@acllcf</span>
              </span>
              <ArrowIcon className="go" />
            </a>
          </div>

          <div className="venue-grid">
            <div>
              <h2 className="venue-name">Aitchison College</h2>
              <p className="venue-meta">Lahore, Pakistan</p>
              <p className="section-note contact-note">
                Scoring is handled by the festival office. Access is issued to category
                heads before the festival.
              </p>
              <p className="quiet-line">
                Festival staff can <Link className="quiet-link" href="/admin">sign in to the workspace</Link>.
              </p>
              <a
                className="text-link"
                href="https://www.google.com/maps/dir/?api=1&destination=31.5516555,74.3463241"
                target="_blank"
                rel="noreferrer"
              >
                <PinIcon className="link-icon" /> Directions
              </a>
            </div>

            <div className="map-frame">
              <iframe
                title="Map showing Aitchison College, Lahore"
                src="https://www.google.com/maps?q=31.5516555,74.3463241&z=16&output=embed"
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
