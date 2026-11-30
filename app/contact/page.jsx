export const metadata = {
  title: 'Contact & Venue',
  alternates: { canonical: '/contact' },
  description:
    'Write to ACLLCF III, follow the festival, and find Aitchison College in Lahore.'
};

export default function ContactPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-label">IV · Correspondence</p>
          <h1 className="page-title">Venue &amp; correspondence.</h1>
          <p className="page-lead">Find us in Lahore, or write to us.</p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="contact-grid">
            <div className="contact-block">
              <p className="label">Email</p>
              <a className="value" href="mailto:acllcf.iii@gmail.com">acllcf.iii@gmail.com</a>
              <p>For festival enquiries and correspondence.</p>
            </div>

            <div className="contact-block">
              <p className="label">Instagram</p>
              <a
                className="value"
                href="https://instagram.com/acllcf"
                target="_blank"
                rel="noreferrer"
              >
                @acllcf
              </a>
              <p>Updates and announcements from ACLLCF III.</p>
            </div>
          </div>

          <div className="contact-grid">
            <div className="contact-block">
              <p className="label">The venue</p>
              <a
                className="value"
                href="https://www.google.com/maps/dir/?api=1&destination=31.5516555,74.3463241"
                target="_blank"
                rel="noreferrer"
              >
                Aitchison College, Lahore
              </a>
              <p>15–16 January 2027 · Lahore, Pakistan</p>
            </div>

            <div className="contact-block">
              <p className="label">Festival office</p>
              <p>
                Staff access to the scoring workspace is invitation-only. Write to the
                festival email above for access or result queries.
              </p>
            </div>
          </div>

          <div className="map-frame">
            <iframe
              title="Map showing Aitchison College, Lahore"
              src="https://www.google.com/maps?q=31.5516555,74.3463241&z=16&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </main>
  );
}
