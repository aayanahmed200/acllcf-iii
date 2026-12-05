import Link from 'next/link';
import Flag from '../components/Flags';
import Countdown from '../components/Countdown';
import { WINGS as GUIDE_WINGS } from '../lib/guide';

export const metadata = {
  title: 'ACLLCF III — Aitchison College Literary, Languages & Cultural Festival',
  description:
    'The third Aitchison College Literary, Languages & Cultural Festival: five wings, thirty categories, two days of competition in Lahore, 3–4 February 2027.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'ACLLCF III — Aitchison College Festival',
    description:
      'Five wings and thirty categories across two days at Aitchison College, Lahore. 3–4 February 2027.',
    url: '/',
    siteName: 'ACLLCF III',
    locale: 'en_PK',
    type: 'website',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Aitchison College main building with the ACLLCF III festival name'
      }
    ]
  }
};

export const dynamic = 'force-dynamic';

const INVITE =
  'https://drive.google.com/file/d/1HFfhz39aj9yYQ8_7JqppW55GlnAYQc9A/view';
const CAT_GUIDE =
  'https://drive.google.com/file/d/1spsUG0ZKPZtNzW876ALJebNpFFZBURzm/view';

const ORDER = ['english', 'french', 'german', 'faith-expression', 'heritage-horizons'];
const FLAGS = {
  english: 'gb',
  french: 'fr',
  german: 'de',
  'faith-expression': 'pk',
  'heritage-horizons': 'world'
};

const WINGS = ORDER.map(slug => {
  const wing = GUIDE_WINGS.find(item => item.slug === slug);
  return {
    slug,
    name: wing.name.replace(' Wing', ''),
    copy: wing.blurb,
    flag: FLAGS[slug],
    count: `${wing.categories.length} categories`
  };
});

export default function HomePage() {
  return (
    <main id="main">
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <img
            src="/campus-field.webp"
            srcSet="/campus-field.webp 1024w, /campus-field-1600.webp 1600w, /campus-field-2200.webp 2200w"
            sizes="100vw"
            alt=""
            width="1024"
            height="683"
            fetchPriority="high"
            decoding="async"
            className="hero-image"
          />
        </div>

        <h1 className="hero-title">ACLLCF III</h1>
      </section>

      <section className="countdown-band" aria-label="Countdown to the festival">
        <div className="wrap countdown-inner">
          <p className="band-kicker">Opens 3 February 2027 · Aitchison College, Lahore</p>
          <Countdown />
        </div>
      </section>

      <section className="band">
        <div className="wrap band-inner">
          <div>
            <p className="band-kicker">The festival</p>
            <h2 className="section-title">
              Five wings, one campus, thirty categories.
            </h2>
          </div>
          <div className="band-copy">
            <p>
              The third edition is a combined effort of the Literary, Geography, History,
              French, German, Bazm-e-Tamseel and Bazm-e-Adab societies: debate and
              declamation in the morning, writing and languages through the afternoon, and
              the mushaira closing the second evening.
            </p>
            <p>
              Delegations enter by wing. A school may enter as many categories as it can
              staff, and the overall trophy is decided on points across all five.
            </p>
            <Link className="text-link" href="/about">
              About the festival
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="band-head">
            <h2 className="section-title">The five wings.</h2>
            <Link className="text-link" href="/wings">
              Every category
            </Link>
          </div>

          <div className="wings-grid">
            {WINGS.map((wing, index) => (
              <Link className="wing-card" href={`/wings#${wing.slug}`} key={wing.slug}>
                <span className="wing-index">{String(index + 1).padStart(2, '0')}</span>
                {wing.flag ? <Flag country={wing.flag} /> : null}
                <h3>{wing.name}</h3>
                <p>{wing.copy}</p>
                <span className="wing-count">{wing.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band cta-band">
        <div className="wrap cta-inner">
          <div>
            <h2 className="cta-title">Entries for the third edition are open.</h2>
            <p className="cta-copy">
              One form per school. The office confirms your categories before the draw, and
              the wings page lists every format and marking scheme.
            </p>
          </div>
          <div className="cta-actions">
            <Link className="button solid" href="/register">
              Register
            </Link>
            <a className="button ghost" href={CAT_GUIDE} target="_blank" rel="noreferrer">
              Category guide
            </a>
            <a className="button ghost" href={INVITE} target="_blank" rel="noreferrer">
              Invite
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
