export const metadata = {
  title: 'Privacy Notice',
  alternates: { canonical: '/privacy' },
  description: 'What the ACLLCF III website stores, what it displays, and how to get in touch.'
};

export default function PrivacyPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Privacy notice.</h1>
          <p className="page-lead">
            What this website stores, what it displays, and how to contact the festival
            about it.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="article">
          <p className="lede">Last updated: 30 November 2026.</p>

          <h2>Public event information</h2>
          <p>
            The public website may display registered team names, school or delegation
            names, categories and scores that the festival administration has approved for
            publication. It is not intended to publish student, parent or guardian contact
            details.
          </p>

          <h2>Staff access</h2>
          <p>
            The staff workspace is locked with a password held by the festival office. Signing
            in sets a session cookie in that browser. No staff names, email addresses or roles
            are stored by this website.
          </p>

          <h2>Registration spreadsheet</h2>
          <p>
            The registration integration is designed to import only a school name, team
            name and an optional registration identifier. Student names, email addresses,
            phone numbers, guardian details and private notes should not be mapped into the
            public site.
          </p>

          <h2>Cookies and analytics</h2>
          <p>
            This website sets one cookie: the staff session. Page views and loading speed are
            measured with Vercel Analytics, which does not use cookies and does not track you
            across other sites. The contact page embeds a Google Map, which is served by
            Google and may set its own cookies once the map loads.
          </p>

          <h2>Data questions</h2>
          <p>
            For questions or requests concerning event information on this site, contact{' '}
            <a href="mailto:acllcf.iii@gmail.com">acllcf.iii@gmail.com</a>. Do not send
            sensitive personal information through the public website.
          </p>

          </div>
        </div>
      </section>
    </main>
  );
}
