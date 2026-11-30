import Link from 'next/link';

export const metadata = {
  title: 'Staff Access',
  alternates: { canonical: '/admin' },
  robots: { index: false, follow: false },
  description: 'Scoring office access for the ACLLCF III festival administration.'
};

export default function AdminPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-label">Scoring office</p>
          <h1 className="page-title">Staff access.</h1>
          <p className="page-lead">
            The scoring workspace is used by the festival administration to record category
            results and publish standings.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="access">
            <div className="access-panel">
              <p>
                Sign-in is invitation-only. Accounts are issued to category heads and
                administrators before the festival, and the workspace opens ahead of the
                first round.
              </p>
              <p>
                If you are expecting access, write to the festival office with your name and
                role. Do not share staff credentials.
              </p>
            </div>

            <div className="access-actions">
              <a className="button" href="mailto:acllcf.iii@gmail.com?subject=ACLLCF%20staff%20access">
                Request access
              </a>
              <Link className="text-link" href="/leaderboard">
                View published standings
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
