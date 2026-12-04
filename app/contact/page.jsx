import Link from 'next/link';
import MapFrame from '../../components/MapFrame';
import { ArrowIcon, InstagramIcon, MailIcon } from '../../components/Icons';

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
              <div className="section-actions">
                <Link className="button solid" href="/admin">
                  Staff sign in
                </Link>
              </div>
            </div>

            <MapFrame />
          </div>
        </div>
      </section>
    </main>
  );
}
