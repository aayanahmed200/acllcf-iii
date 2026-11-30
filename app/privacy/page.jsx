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
          <p className="page-label">Festival information</p>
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

          <h2>Staff accounts</h2>
          <p>
            Staff sign-in is invitation-only. A staff account may store an email address, an
            account identifier, a display name and a role so category heads and
            administrators can use the scoring workspace.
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
            This website does not intentionally use advertising or behavioural analytics
            cookies. Staff authentication may use browser storage to maintain a signed-in
            session. The contact page embeds a Google Map, which is served by Google and
            may set its own cookies once the map loads.
          </p>

          <h2>Data questions</h2>
          <p>
            For questions or requests concerning event information on this site, contact{' '}
            <a href="mailto:acllcf.iii@gmail.com">acllcf.iii@gmail.com</a>. Do not send
            sensitive personal information through the public website.
          </p>

          <p>
            This notice describes the current site implementation and is not a substitute
            for legal advice or an organiser-approved privacy policy.
          </p>
          </div>
        </div>
      </section>
    </main>
  );
}
