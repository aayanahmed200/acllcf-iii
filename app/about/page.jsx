import fs from 'node:fs';
import path from 'node:path';
import { InstagramIcon, MailIcon } from '../../components/Icons';

export const metadata = {
  title: 'About the Festival',
  alternates: { canonical: '/about' },
  description:
    'The Aitchison College Literary, Languages & Cultural Festival, third edition, 15–16 January 2027.'
};

const COUNCIL = [
  { name: 'Ali Nawaz', role: 'President of Event', slug: 'ali-nawaz' },
  { name: 'Mehdi Ali Syed', role: 'General Secretary of Event', slug: 'mehdi-ali-syed' },
  { name: 'Momin Hashim', role: 'General Secretary of Event', slug: 'momin-hashim' },
  { name: 'M. Aayan Ahmed', role: 'Head of Event', slug: 'aayan-ahmed' }
];

function portrait(slug) {
  const file = path.join(process.cwd(), 'public', 'council', `${slug}.jpg`);
  try {
    return fs.existsSync(file) ? `/council/${slug}.jpg` : null;
  } catch {
    return null;
  }
}

function initials(name) {
  return name
    .replace(/[^A-Za-z .]/g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase();
}

export default function AboutPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">The third edition.</h1>
          <p className="page-lead">15–16 January 2027 · Aitchison College, Lahore</p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="article">
            <p className="lede">
              ACLLCF is the Aitchison College Literary, Languages &amp; Cultural Festival: two
              days of competition in English, French, German, Heritage &amp; Horizons and Faith
              &amp; Expression.
            </p>
            <p>
              The second edition brought 650 delegates and more than thirty categories to the
              campus. The third keeps that programme and adds to it. Delegations register through
              their schools; categories and schedules are issued by the festival office.
            </p>

            <h2>The council</h2>
            <ul className="council">
              {COUNCIL.map(person => {
                const photo = portrait(person.slug);
                return (
                  <li key={person.name}>
                    <div className="council-photo">
                      {photo ? (
                        <img src={photo} alt={person.name} width="240" height="300" loading="lazy" />
                      ) : (
                        <span className="council-initials" aria-hidden="true">
                          {initials(person.name)}
                        </span>
                      )}
                    </div>
                    <span className="name">{person.name}</span>
                    <span className="role">{person.role}</span>
                  </li>
                );
              })}
            </ul>

            <h2>Contact</h2>
            <p>For registration, scheduling and results, write to the festival office.</p>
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
        </div>
      </section>
    </main>
  );
}
