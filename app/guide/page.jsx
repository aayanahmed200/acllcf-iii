import Link from 'next/link';
import { INTRO, WINGS } from '../../lib/guide';

export const metadata = {
  title: 'Category Guide',
  alternates: { canonical: '/guide' },
  description:
    'Every wing and category of ACLLCF III, 15–16 January 2027 at Aitchison College, Lahore.'
};

export default function GuidePage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-kicker">III · ACLLCF · 15–16 January</p>
          <h1 className="page-title">Category guide.</h1>
          <p className="page-lead">
            Every wing and category, with the format and rules for each.
          </p>
        </div>
      </header>

      <section className="section guide-intro">
        <div className="wrap">
          <div className="guide-prose">
            <h2 className="guide-heading">What is ACLLCF?</h2>
            {INTRO.map(paragraph => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>

          <nav className="guide-jump" aria-label="Wings">
            {WINGS.map(wing => (
              <a key={wing.slug} href={`#${wing.slug}`}>
                {wing.name.replace(' Wing', '')}
                <span>{String(wing.categories.length).padStart(2, '0')}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      {WINGS.map(wing => (
        <section className="section guide-wing" id={wing.slug} key={wing.slug}>
          <div className="wrap">
            <div className="guide-wing-head">
              <h2 className="guide-heading">{wing.name}</h2>
              <p className="guide-blurb">{wing.blurb}</p>
            </div>

            <ol className="guide-list">
              {wing.categories.map(category => (
                <li className="guide-item" key={category.title}>
                  <div className="guide-item-head">
                    <span className="guide-no">{category.no}</span>
                    <h3>{category.title}</h3>
                    {category.compulsory ? (
                      <span className="guide-tag">Compulsory</span>
                    ) : null}
                  </div>
                  <p className="guide-meta">{category.team}</p>
                  {category.body.map(paragraph => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                  ))}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}

      <section className="section guide-foot">
        <div className="wrap guide-foot-inner">
          <div>
            <h2 className="guide-heading">Ready to enter?</h2>
            <p className="guide-blurb">
              One form per school. The office confirms your categories before the draw.
            </p>
          </div>
          <Link className="button solid" href="/register">
            Register your school
          </Link>
        </div>
      </section>
    </main>
  );
}
