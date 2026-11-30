import Link from 'next/link';

const WINGS = [
  {
    roman: 'I',
    name: 'English',
    copy: 'Debate, creative writing, dramatic arts and literary analysis — the wing where voices rise and words leave a mark.'
  },
  {
    roman: 'II',
    name: 'French',
    copy: 'Francophone language, poetry and cultural presentation, from dialogue to the art and history of France.'
  },
  {
    roman: 'III',
    name: 'German',
    copy: 'Language skills, poetry and cultural knowledge — structured, expressive, and a door into the Germanic world.'
  },
  {
    roman: 'IV',
    name: 'Heritage & Horizons',
    copy: 'History and Geography read together: historical analysis, simulations and storytelling across time and place.'
  },
  {
    roman: 'V',
    name: 'Faith & Expression',
    copy: 'Islamic Studies and Urdu in dialogue — recitation, speeches, mushaira and South Asian literary heritage.'
  }
];

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-media">
          <img
            src="/campus-aerial.webp"
            alt="Aerial view of the Aitchison College campus in Lahore"
            width="3600"
            height="1600"
            fetchPriority="high"
          />
        </div>

        <div className="hero-inner">
          <p className="hero-eyebrow">Aitchison College · Lahore · Third Edition · 2027</p>

          <h1 className="hero-wordmark">ACLLCF III</h1>

          <div className="hero-lower">
            <div>
              <p className="hero-tagline">Till the Third.</p>
              <div className="hero-actions">
                <Link className="button solid" href="/about">Explore the festival</Link>
                <Link className="text-link" href="/leaderboard">View the standings</Link>
              </div>
            </div>
            <p className="hero-lead">
              The Aitchison College Literary, Languages &amp; Cultural Festival brings
              students together for two days of literature, language and culture — in
              debate and verse, in the languages of our heritage and those of the wider
              world.
            </p>
          </div>

          <div className="hero-meta">
            <div>
              <span className="meta-label">Dates</span>
              <span className="meta-value">15–16 January 2027</span>
            </div>
            <div>
              <span className="meta-label">Venue</span>
              <span className="meta-value">Aitchison College, Lahore</span>
            </div>
            <div>
              <span className="meta-label">Edition</span>
              <span className="meta-value">The third</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="festival">
        <div className="wrap">
          <p className="section-label">I · The Festival</p>

          <div className="festival-grid">
            <h2 className="section-title">A festival of letters, languages and culture.</h2>
            <div className="festival-copy">
              <p>
                At ACLLCF, young people find their voice — in debate and verse, in the
                languages of our heritage and those of the wider world. Across two days,
                delegates compete, collaborate and discover common ground in the company
                of fellow readers, speakers and thinkers.
              </p>
              <p>
                The third edition follows ACLLCF II, which brought more than 850 delegates
                and thirty competition categories to the Aitchison campus. We carry that
                standard forward on 15–16 January 2027.{' '}
                <Link href="/about">More about the festival</Link>
              </p>
            </div>
          </div>

          <div className="stats">
            <div className="stat">
              <p className="value">850+</p>
              <p className="label">Delegates at ACLLCF II</p>
            </div>
            <div className="stat">
              <p className="value">02</p>
              <p className="label">Days of festival</p>
            </div>
            <div className="stat">
              <p className="value">30+</p>
              <p className="label">Categories last edition</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="wings">
        <div className="wrap">
          <p className="section-label">II · The Wings</p>
          <h2 className="section-title">Five wings, one festival.</h2>
          <p className="section-note">
            Each wing is a chapter of its own — with its own languages, traditions and
            competitions.
          </p>

          <div className="wings-list">
            {WINGS.map(wing => (
              <article className="wing-row" key={wing.roman}>
                <span className="roman">{wing.roman}</span>
                <h3 className="wing-name">{wing.name}</h3>
                <p className="wing-copy">{wing.copy}</p>
              </article>
            ))}
          </div>

          <div className="section-foot">
            <Link className="text-link" href="/wings">Explore all five wings</Link>
            <span className="section-note" style={{ marginTop: 0 }}>
              Individual categories and schedules are published by the festival administration.
            </span>
          </div>
        </div>
      </section>

      <section className="section" id="competition">
        <div className="wrap">
          <p className="section-label">III · The Competition</p>

          <div className="competition-grid">
            <div>
              <h2 className="section-title">Two rankings, one register of results.</h2>
              <p className="section-note">
                Team awards rank each registered team on its own points. Delegation awards
                add the published points of every team a school registers, so a school with
                several teams competes on both tables. Equal totals share a place.
              </p>
              <div className="section-foot">
                <Link className="text-link" href="/leaderboard">See how standings are published</Link>
              </div>
            </div>

            <ul className="awards">
              <li>
                <span className="award-name">Best Team</span>
                <span className="award-note">The highest published total for a single registered team.</span>
              </li>
              <li>
                <span className="award-name">Runner-up Team</span>
                <span className="award-note">The next ranked team, or a shared place on equal points.</span>
              </li>
              <li>
                <span className="award-name">Best Delegation</span>
                <span className="award-note">Combined points across every team registered by one school.</span>
              </li>
              <li>
                <span className="award-name">Runner-up Delegation</span>
                <span className="award-note">The next ranked school, or a shared place on equal points.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="gathering">
        <div className="wrap">
          <p className="section-label">IV · The Gathering</p>

          <div className="gathering">
            <div>
              <h2 className="section-title">The next chapter belongs to those who arrive.</h2>
              <p className="section-note">
                Join us at Aitchison College, Lahore, on 15–16 January 2027. Follow the
                festival and keep an eye on the standings as the competition unfolds.
              </p>

              <div className="venue">
                <span className="venue-name">Aitchison College</span>
                <span className="venue-meta">15–16 January 2027 · Lahore, Pakistan</span>
              </div>
            </div>

            <div className="gathering-actions">
              <Link className="button" href="/contact">Venue &amp; correspondence</Link>
              <a
                className="text-link"
                href="https://maps.google.com/?q=Aitchison+College+Lahore"
                target="_blank"
                rel="noreferrer"
              >
                Directions
              </a>
              <a
                className="text-link"
                href="https://instagram.com/acllcf"
                target="_blank"
                rel="noreferrer"
              >
                Follow @acllcf
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
