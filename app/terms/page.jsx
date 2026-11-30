export const metadata = {
  title: 'Website Terms',
  alternates: { canonical: '/terms' },
  description: 'Guidance for using the ACLLCF III website and published competition information.'
};

export default function TermsPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-label">Festival information</p>
          <h1 className="page-title">Website terms.</h1>
          <p className="page-lead">
            Guidance for using the ACLLCF III website and published competition information.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="article">
          <p className="lede">Last updated: 30 November 2026.</p>

          <h2>Using the website</h2>
          <p>
            You may browse the public festival information and standings for personal,
            informational use. Do not attempt to disrupt the service, probe staff-only
            routes, impersonate a staff member or submit unauthorised data to event systems.
          </p>

          <h2>Competition results</h2>
          <p>
            Public standings show only the results released by the festival administration.
            Results may be corrected after review. A displayed tie is intentional where
            teams or delegations have equal published totals.
          </p>

          <h2>Official information</h2>
          <p>
            Festival dates, categories, rules and operational decisions remain subject to
            official announcements from the organisers. The website is not a replacement for
            instructions issued directly to registered schools or delegates.
          </p>

          <h2>Contact</h2>
          <p>
            For questions about the website, write to{' '}
            <a href="mailto:acllcf.iii@gmail.com">acllcf.iii@gmail.com</a>.
          </p>

          <p>
            These website terms are a practical notice pending formal approval by the event
            organisers; they are not legal advice.
          </p>
          </div>
        </div>
      </section>
    </main>
  );
}
