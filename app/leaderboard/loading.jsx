export default function LoadingStandings() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Standings.</h1>
          <p className="page-lead">Live team and delegation tables, updated as results are published.</p>
        </div>
      </header>

      <section className="section">
        <div className="wrap" aria-busy="true">
          <div className="skeleton-list">
            {[0, 1, 2, 3, 4, 5].map(row => (
              <div className="skeleton-row" key={row}>
                <span className="skeleton skeleton-rank" />
                <span className="skeleton skeleton-line" />
                <span className="skeleton skeleton-points" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
