import fs from 'node:fs';
import path from 'node:path';

export const metadata = {
  title: 'About the Festival',
  alternates: { canonical: '/about' },
  description:
    'The Aitchison College Literary, Languages & Cultural Festival, third edition, 3–4 February 2027.'
};

const COUNCIL = [
  { name: 'Ali Nawaz', role: 'President of Event', slug: 'ali-nawaz' },
  { name: 'M. Aayan Ahmed', role: 'Head of Event', slug: 'aayan-ahmed' },
  { name: 'Mehdi Ali Syed', role: 'General Secretary of Event', slug: 'mehdi-ali-syed' },
  { name: 'Momin Hashim', role: 'General Secretary of Event', slug: 'momin-hashim' }
];

const EXTENDED = [
  { name: 'Tawassal Khan', role: 'Head of Core Team', slug: 'tawassal-khan' },
  { name: 'Ali Piracha', role: 'Head of Core Team', slug: 'ali-piracha' }
];

function portrait(slug) {
  const file = path.join(process.cwd(), 'public', 'council', `${slug}.jpg`);
  try {
    // The version keeps browsers from showing a portrait cached before a reshoot.
    return fs.existsSync(file) ? `/council/${slug}.jpg?v=3` : null;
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

function CouncilCard({ person }) {
  const photo = portrait(person.slug);
  return (
    <li>
      <div className="council-photo">
        {photo ? (
          <img
            src={photo}
            alt={person.name}
            width="600"
            height="800"
            draggable={false}
            loading="lazy"
          />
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
}

export default function AboutPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">The third edition.</h1>
          <p className="page-lead">3–4 February 2027 · Aitchison College, Lahore</p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="article">
            <p className="lede">
              ACLLCF is the Aitchison College Literary, Languages &amp; Cultural Festival: two
              days of competition in English, French, German, Faith &amp; Expression and
              Heritage &amp; Horizons.
            </p>
            <p>
              The second edition brought over 850 delegates and more than thirty categories to
              the campus. The third keeps that programme and adds to it. Delegations register
              through their schools; categories and schedules are issued by the festival office.
            </p>

            <h2>The council</h2>
            <ul className="council">
              {COUNCIL.map(person => (
                <CouncilCard key={person.name} person={person} />
              ))}
            </ul>

            <h3 className="council-subhead">Extended council</h3>
            <ul className="council">
              {EXTENDED.map(person => (
                <CouncilCard key={person.name} person={person} />
              ))}
            </ul>

            <h2>Welcome</h2>
            <p>
              The festival began as a single day of debate and poetry on this campus. The third
              edition runs over two days, 3–4 February 2027, with five wings and thirty
              categories, and closes with a mushaira on the second evening.
            </p>
            <p>
              Delegates may spend the morning defending a character in a literary trial and the
              afternoon spelling French words over a game of Jenga; a team may build a city from
              cardboard and then debate the politics of the French Revolution.
            </p>
            <p>
              Category heads, wing heads and the festival office are on campus for both days.
              Register your school, read the category you are entering, and ask us before the
              round rather than after it.
            </p>
            <p className="welcome-sign">
              <img
                className="welcome-sign-img"
                src="/signature.png"
                alt="ACLLCF"
                width="312"
                height="88"
              />
            </p>

          </div>
        </div>
      </section>
    </main>
  );
}
