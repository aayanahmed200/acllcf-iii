export const metadata = {
  title: 'The Five Wings',
  alternates: { canonical: '/wings' },
  description:
    'English, French, German, Heritage & Horizons and Faith & Expression — the five wings of ACLLCF III.'
};

const WINGS = [
  {
    roman: 'I',
    name: 'English',
    copy: 'A celebration of expression and eloquence, the English Wing challenges participants to explore the depths of language through debate, creative writing, dramatic arts and literary analysis. It is where voices rise, ideas meet, and words leave a lasting impact.'
  },
  {
    roman: 'II',
    name: 'French',
    copy: 'A journey into the elegance of Francophone culture, the French Wing blends language with creativity. Participants showcase their flair through dialogues, poetry and cultural presentations that celebrate the art, history and sophistication of France.'
  },
  {
    roman: 'III',
    name: 'German',
    copy: 'Structured yet expressive, the German Wing opens the door to one of Europe’s influential languages and literary traditions. Competitions in language skills, poetry and cultural knowledge offer a taste of the Germanic world.'
  },
  {
    roman: 'IV',
    name: 'Heritage & Horizons',
    copy: 'Combining History and Geography, this wing brings time and place alive. Delegates explore historical analysis, simulations and storytelling, reading the world like a map and the past as a guide to the present.'
  },
  {
    roman: 'V',
    name: 'Faith & Expression',
    copy: 'Combining Islamic Studies and Urdu, this wing honours the richness of Islamic thought alongside the beauty of the national language. Through recitation, speeches, mushaira, prose readings and discussion, it fosters a deeper connection with faith, philosophy and South Asian literary heritage.'
  }
];

export default function WingsPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-label">II · Our Wings</p>
          <h1 className="page-title">Five wings, one festival.</h1>
          <p className="page-lead">
            Each wing is a chapter of its own — with its own languages, traditions and
            competitions.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="wings-list">
            {WINGS.map(wing => (
              <article className="wing-row" key={wing.roman}>
                <span className="roman">{wing.roman}</span>
                <h2 className="wing-name">{wing.name}</h2>
                <p className="wing-copy">{wing.copy}</p>
              </article>
            ))}
          </div>

          <div className="section-foot">
            <p className="section-note" style={{ marginTop: 0 }}>
              Individual competition categories and scoring schedules will be published by
              the festival administration.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
