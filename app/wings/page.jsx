export const metadata = {
  title: 'The Five Wings',
  alternates: { canonical: '/wings' },
  description:
    'English, French, German, Heritage & Horizons and Faith & Expression — the five wings of ACLLCF III.'
};

const WINGS = [
  {
    name: 'English',
    copy: 'Debate, creative writing, dramatic arts and literary analysis.',
    events: 'Debate · Creative writing · Drama · Literary analysis'
  },
  {
    name: 'French',
    copy: 'Language, poetry and Francophone culture.',
    events: 'Dialogue · Poetry · Cultural presentation'
  },
  {
    name: 'German',
    copy: 'Language skills, poetry and cultural knowledge.',
    events: 'Language skills · Poetry · Cultural knowledge'
  },
  {
    name: 'Heritage & Horizons',
    copy: 'History and geography, read together.',
    events: 'Historical analysis · Simulations · Storytelling'
  },
  {
    name: 'Faith & Expression',
    copy: 'Islamic Studies and Urdu.',
    events: 'Recitation · Speeches · Mushaira · Prose'
  }
];

export default function WingsPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Five wings.</h1>
          <p className="page-lead">Each wing carries its own languages and competitions.</p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="wings-list">
            {WINGS.map(wing => (
              <article className="wing-row" key={wing.name}>
                <div>
                  <h2 className="wing-name">{wing.name}</h2>
                  <p className="wing-copy">{wing.copy}</p>
                </div>
                <p className="wing-events">{wing.events}</p>
              </article>
            ))}
          </div>

          <div className="section-foot">
            <p className="section-note">
              Categories and schedules are published by the festival office.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
