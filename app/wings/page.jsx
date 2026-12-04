import Link from 'next/link';
import Flag from '../../components/Flags';
import { WINGS } from '../../lib/guide';

export const metadata = {
  title: 'The Five Wings',
  alternates: { canonical: '/wings' },
  description:
    'English, French, German, Faith & Expression and Heritage & Horizons — every category of ACLLCF III and its rules.'
};

const FLAGS = {
  english: 'gb',
  french: 'fr',
  german: 'de',
  'faith-expression': 'pk',
  'heritage-horizons': 'world'
};

export default function WingsPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Five wings.</h1>
          <p className="page-lead">
            Each wing carries its own languages and competitions. Open a wing for every
            category, its format and its rules.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="wing-drawers">
            {WINGS.map(wing => (
              <details className="wing-drawer" id={wing.slug} key={wing.slug}>
                <summary>
                  {FLAGS[wing.slug] ? <Flag country={FLAGS[wing.slug]} /> : null}
                  <span className="wing-drawer-name">{wing.name}</span>
                  <span className="wing-drawer-count">
                    {wing.categories.length} categories
                  </span>
                  <span className="wing-drawer-marker" aria-hidden="true">
                    +
                  </span>
                </summary>

                <div className="wing-drawer-body">
                  {wing.categories.map(category => (
                    <article className="guide-item" key={category.title}>
                      <div className="guide-item-lead">
                        <div className="guide-item-head">
                          <span className="guide-no">{category.no}</span>
                          <h3>{category.title}</h3>
                          {category.compulsory ? (
                            <span className="guide-tag">Compulsory</span>
                          ) : null}
                        </div>
                        <p className="guide-meta">{category.team}</p>
                      </div>
                      <div className="guide-item-body">
                        {category.body.map(paragraph => (
                          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </details>
            ))}
          </div>

          <div className="section-actions">
            <Link className="button solid" href="/register">
              Register your school
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
