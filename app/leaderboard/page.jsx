export const metadata = {
  title: 'Live Team & Delegation Standings',
  alternates: { canonical: '/leaderboard' },
  description:
    'Published team and delegation standings for ACLLCF III, with the rules behind both rankings.'
};

export default function LeaderboardPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-label">III · The Live Table</p>
          <h1 className="page-title">The standings.</h1>
          <p className="page-lead">
            Follow the teams and school delegations as results are confirmed across the
            festival.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="standings">
            <div className="standings-head">
              <span>ACLLCF III · 2027</span>
              <span>Published results only</span>
            </div>

            <div className="standings-empty">
              <p className="title">No results published yet.</p>
              <p className="copy">
                Standings appear here once the festival administration releases the first
                set of category results. Registered teams may be listed before scoring
                begins; award positions stay open until points are confirmed.
              </p>
            </div>
          </div>

          <div className="notes">
            <div>
              <h3>Team awards</h3>
              <p>
                Each registered team is ranked independently on its own published points.
                Equal totals share a place.
              </p>
            </div>
            <div>
              <h3>Delegation awards</h3>
              <p>
                A delegation&apos;s total adds the published points of every team that school
                registers. A school may enter more than one team, so Best Team and Best
                Delegation are separate rankings.
              </p>
            </div>
            <div>
              <h3>Published only</h3>
              <p>
                Draft and void entries are never shown publicly. Results may be corrected
                after review.
              </p>
            </div>
            <div>
              <h3>Questions</h3>
              <p>
                For queries about a result, contact the festival office at{' '}
                <a href="mailto:acllcf.iii@gmail.com">acllcf.iii@gmail.com</a>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
