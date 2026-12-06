import Link from 'next/link';
import Flag from '../../components/Flags';
import { WINGS } from '../../lib/guide';
import { publishedResults } from '../../lib/results';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Results',
  alternates: { canonical: '/results' },
  description:
    'Published placings for every ACLLCF III category, wing by wing, from Aitchison College.'
};

const FLAGS = {
  english: 'gb',
  french: 'fr',
  german: 'de',
  'faith-expression': 'pk',
  'heritage-horizons': 'world'
};

// The site's wing order, as the home page lists the wings, with the flag shown
// beside each name.
const SITE_ORDER = [
  'english',
  'french',
  'german',
  'faith-expression',
  'heritage-horizons'
];

const WINGS_IN_ORDER = SITE_ORDER.map(slug => {
  const wing = WINGS.find(item => item.slug === slug);
  return { name: wing.name, flag: FLAGS[slug] };
});

function groupByWing(sheets) {
  return WINGS_IN_ORDER.map(wing => ({
    ...wing,
    sheets: sheets
      .filter(sheet => sheet.wing === wing.name)
      .sort(
        (a, b) =>
          a.category.localeCompare(b.category) ||
          (a.round || '').localeCompare(b.round || '')
      )
  })).filter(wing => wing.sheets.length > 0);
}

export default async function ResultsPage() {
  let sheets = [];
  let failed = false;

  try {
    sheets = await publishedResults();
  } catch {
    failed = true;
  }

  const wings = groupByWing(sheets);

  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">The results.</h1>
          <p className="page-lead">
            Placings for every category, published as the office finishes scoring it. The
            overall table adds the same points up across all five wings.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          {failed ? (
            <p className="board-empty">
              The results could not be loaded right now. Refresh the page in a moment.
            </p>
          ) : wings.length === 0 ? (
            <div className="empty-block">
              <h2>Not published yet</h2>
              <p>
                Placings appear here as the office finishes scoring each category, and the
                same points join the standings.
              </p>
            </div>
          ) : (
            wings.map(wing => (
              <section className="results-wing" key={wing.name}>
                <h2 className="results-wing-name">
                  <Flag country={wing.flag} />
                  {wing.name}
                </h2>

                <div className="results-grid">
                  {wing.sheets.map(sheet => (
                    <article
                      className="result-card"
                      key={`${sheet.category}-${sheet.round}`}
                    >
                      <div className="result-card-head">
                        <h3 className="result-category">{sheet.category}</h3>
                        {sheet.round ? (
                          <span className="result-round">{sheet.round}</span>
                        ) : null}
                      </div>

                      <ol className="result-places">
                        {sheet.entries.map(entry => (
                          <li className="result-place" key={entry.place}>
                            <span className="result-place-no">
                              {String(entry.place).padStart(2, '0')}
                            </span>
                            <span className="result-place-team">
                              {entry.name}
                              <em>{entry.school}</em>
                            </span>
                            <span className="result-place-points">{entry.points}</span>
                          </li>
                        ))}
                      </ol>
                    </article>
                  ))}
                </div>
              </section>
            ))
          )}

          <div className="section-actions">
            <Link className="text-link" href="/leaderboard">
              Overall standings
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
