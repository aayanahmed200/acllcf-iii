import { InstagramIcon, MailIcon } from '../../components/Icons';

export const metadata = {
  title: 'About the Festival',
  alternates: { canonical: '/about' },
  description:
    'The Aitchison College Literary, Languages & Cultural Festival, third edition, 15–16 January 2027.'
};

const COUNCIL = [
  { name: 'Ali Nawaz', role: 'President of Event' },
  { name: 'Mehdi Ali Syed', role: 'General Secretary of Event' },
  { name: 'Momin Hashim', role: 'General Secretary of Event' },
  { name: 'M. Aayan Ahmed', role: 'Head of Event' }
];

export default function AboutPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-label">About</p>
          <h1 className="page-title">The third edition.</h1>
          <p className="page-lead">15–16 January 2027 · Aitchison College, Lahore</p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="article">
          <p className="lede">
            ACLLCF is the Aitchison College Literary, Languages &amp; Cultural Festival:
            two days of competition in English, French, German, Heritage &amp; Horizons and
            Faith &amp; Expression.
          </p>
          <p>
            The second edition brought more than 850 delegates and thirty categories to the
            campus. The third keeps that programme and adds to it. Delegations register
            through their schools; categories and schedules are issued by the festival
            office.
          </p>

          <h2>The council</h2>
          <ul className="council">
            {COUNCIL.map(person => (
              <li key={person.name}>
                <span className="name">{person.name}</span>
                <span className="role">{person.role}</span>
              </li>
            ))}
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
