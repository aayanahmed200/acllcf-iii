/**
 * The placeholder shown while the staff workspace loads. It mirrors the real
 * page frame: the same compact hero, the same toolbar panel and the same
 * two-column points grid, so the page does not jump when the data arrives.
 */
export default function AdminSkeleton() {
  return (
    <main id="main" className="admin-skeleton">
      <header className="page-hero admin-hero">
        <div className="wrap">
          <h1 className="page-title">Staff.</h1>
          <p className="page-lead">Enter the staff password to record points.</p>
        </div>
      </header>

      <section className="section">
        <div className="wrap" aria-busy="true">
          <span className="sr-only" role="status">
            Loading the staff workspace
          </span>

          <div className="admin-bar admin-skeleton-bar">
            <span className="skeleton skeleton-bar" />
            <span className="skeleton skeleton-bar skeleton-bar-short" />
          </div>

          <div className="score-toolbar">
            <div className="score-selects">
              {[0, 1].map(field => (
                <div className="admin-skeleton-field" key={field}>
                  <span className="skeleton skeleton-label" />
                  <span className="skeleton skeleton-field" />
                </div>
              ))}
            </div>
          </div>

          <div className="score-grid">
            {[0, 1, 2, 3, 4, 5].map(cell => (
              <div className="score-cell" key={cell}>
                <span className="skeleton skeleton-line" />
                <span className="skeleton skeleton-input" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
