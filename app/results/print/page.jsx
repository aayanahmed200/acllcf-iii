import PrintButton from '../../../components/PrintButton';
import { publishedResults } from '../../../lib/results';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Category results — print sheets',
  robots: { index: false, follow: false }
};

function printedOn() {
  return new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Karachi'
  });
}

export default async function PrintResultsPage() {
  let categories = [];

  try {
    categories = await publishedResults();
  } catch {
    categories = [];
  }

  const stamp = printedOn();

  return (
    <main id="main" className="print-sheet">
      <div className="print-actions">
        <div>
          <h1 className="print-heading">Category results</h1>
          <p className="print-lead">
            Published placings, one category per sheet. Print at A4; each category starts on a
            new page.
          </p>
        </div>
        {categories.length > 0 ? <PrintButton /> : null}
      </div>

      {categories.length === 0 ? (
        <p className="print-empty">
          No results are published yet. Publish them from the admin results panel and this page
          will fill in.
        </p>
      ) : (
        categories.map(sheet => (
          <section className="print-category" key={`${sheet.wing}-${sheet.category}-${sheet.round}`}>
            <p className="sheet-eyebrow">Aitchison College · ACLLCF III · Awards evening</p>
            <h2 className="sheet-title">{sheet.category}</h2>
            <p className="sheet-meta">
              {[sheet.wing, sheet.round].filter(Boolean).join(' · ')}
            </p>

            <table className="sheet-table">
              <thead>
                <tr>
                  <th scope="col" className="place">
                    Place
                  </th>
                  <th scope="col">Team</th>
                  <th scope="col">School</th>
                  <th scope="col" className="num">
                    Points
                  </th>
                </tr>
              </thead>
              <tbody>
                {sheet.entries.map(entry => (
                  <tr key={`${entry.place}-${entry.name}-${entry.school}`}>
                    <td className="place">{entry.place}</td>
                    <td className="team">{entry.name || '—'}</td>
                    <td className="school">{entry.name ? entry.school : entry.school || '—'}</td>
                    <td className="num">{entry.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="sheet-foot">
              Published results · printed {stamp} · {sheet.entries.length} placing
              {sheet.entries.length === 1 ? '' : 's'}
            </p>
          </section>
        ))
      )}
    </main>
  );
}
