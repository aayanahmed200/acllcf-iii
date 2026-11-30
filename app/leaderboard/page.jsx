export const metadata = {
  title: 'Team & Delegation Standings',
  alternates: { canonical: '/leaderboard' },
  description:
    'Team and delegation standings for ACLLCF III, published once results are confirmed.'
};

export default function LeaderboardPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-label">Standings</p>
          <h1 className="page-title">The table.</h1>
          <p className="page-lead">Results appear here as the festival office confirms them.</p>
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
                Team and delegation tables open once the first round is scored. Draft and
                withdrawn entries are never shown.
              </p>
            </div>
          </div>

          <div className="notes">
            <div>
              <h2>Team awards</h2>
              <p>Each registered team is ranked on its own published points.</p>
            </div>
            <div>
              <h2>Delegation awards</h2>
              <p>
                A school&apos;s total adds the points of every team it registers, so Best
                Team and Best Delegation are separate tables.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
