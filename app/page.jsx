import Link from 'next/link';
import Image from 'next/image';
import Countdown from '../components/Countdown';
import { isConfigured, sb } from '../lib/supabase';

export const metadata = {
  alternates: { canonical: '/' }
};

export const dynamic = 'force-dynamic';

const WINGS = [
  { name: 'English', copy: 'Debate, creative writing, drama and literary analysis.', count: '' },
  { name: 'French', copy: 'Language, poetry and Francophone culture.', count: '' },
  { name: 'German', copy: 'Language skills, poetry and cultural knowledge.', count: '' },
  { name: 'Heritage & Horizons', copy: 'History and geography, read together.', count: '' },
  { name: 'Faith & Expression', copy: 'Islamic Studies and Urdu: recitation, speeches and mushaira.', count: '' }
];

const WING_COPY = Object.fromEntries(WINGS.map(wing => [wing.name, wing.copy]));

const GUIDE =
  'https://drive.google.com/file/d/1BYwz_g3W-7jigWQY8IYKOsGHrDjnX4yT/view?usp=sharing';
const INVITE =
  'https://drive.google.com/file/d/1TDjefoK5Dt1yXzoOcq9YQ0ZwYEjmOM-V/view?usp=sharing';

async function upNext() {
  if (!isConfigured()) return [];

  try {
    const rows = await sb(
      'acllcf_rounds?select=id,name,starts_at,venue,acllcf_categories(name,acllcf_wings(name))&starts_at=not.is.null&order=starts_at.asc&limit=4'
    );

    return (rows || []).map(row => ({
      id: row.id,
      round: row.name,
      category: row.acllcf_categories?.name || '',
      wing: row.acllcf_categories?.acllcf_wings?.name || '',
      venue: row.venue || '',
      startsAt: row.starts_at
    }));
  } catch {
    return [];
  }
}

async function wingList() {
  if (!isConfigured()) return WINGS;

  try {
    const rows = await sb('acllcf_wings?select=name,acllcf_categories(id)&order=sort.asc');
    if (!rows || rows.length === 0) return WINGS;

    return rows.map(row => {
      const total = row.acllcf_categories?.length || 0;
      return {
        name: row.name,
        copy: WING_COPY[row.name] || 'Categories confirmed by the wing head.',
        count: total === 1 ? '1 category' : `${total} categories`
      };
    });
  } catch {
    return WINGS;
  }
}

function slot(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Karachi'
  });
}

export default async function HomePage() {
  const [sessions, wings] = await Promise.all([upNext(), wingList()]);

  return (
    <main id="main">
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <Image
            src="/campus-dusk.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            quality={88}
            className="hero-image"
          />
        </div>

        <div className="hero-inner wrap">
          <p className="hero-eyebrow">Aitchison College · Third edition</p>
          <h1 className="hero-title">ACLLCF III</h1>
          <p className="hero-line">
            Two days of literature, languages and culture on the Mall, with delegations from
            schools across Pakistan.
          </p>

          <div className="hero-actions">
            <Link className="button solid" href="/register">
              Register your school
            </Link>
            <Link className="button ghost" href="/programme">
              See the programme
            </Link>
          </div>
        </div>

        <dl className="hero-strip wrap">
          <div>
            <dt>Dates</dt>
            <dd>15–16 January 2027</dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>Aitchison College, Lahore</dd>
          </div>
          <div>
            <dt>Opens in</dt>
            <dd>
              <Countdown />
            </dd>
          </div>
          <div>
            <dt>Delegates in 2026</dt>
            <dd>650+</dd>
          </div>
        </dl>
      </section>

      <section className="band">
        <div className="wrap band-inner">
          <div>
            <p className="band-kicker">The festival</p>
            <h2 className="section-title">
              Five wings, one campus, thirty-odd categories.
            </h2>
          </div>
          <div className="band-copy">
            <p>
              The Council of Literary and Cultural Societies runs the festival for the
              third year: debate and declamation in the morning, writing and languages
              through the afternoon, and the mushaira closing the second evening.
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

      <section className="band band-alt">
        <div className="wrap">
          <div className="band-head">
            <h2 className="section-title">Next on the programme.</h2>
            <Link className="text-link" href="/programme">
              Full programme
            </Link>
          </div>

          {sessions.length === 0 ? (
            <p className="band-empty">
              Room draws are being confirmed with each wing head. The published programme
              appears here as soon as the first rounds are scheduled.
            </p>
          ) : (
            <ol className="next-list">
              {sessions.map(session => (
                <li key={session.id}>
                  <time>{slot(session.startsAt)}</time>
                  <span className="next-round">{session.category}</span>
                  <span className="next-meta">
                    {session.wing}
                    {session.venue ? ` · ${session.venue}` : ''}
                  </span>
                </li>
              ))}
            </ol>
          )}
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
            {wings.map((wing, index) => (
              <Link className="wing-card" href="/wings" key={wing.name}>
                <span className="wing-index">{String(index + 1).padStart(2, '0')}</span>
                <h3>{wing.name}</h3>
                <p>{wing.copy}</p>
                {wing.count ? <span className="wing-count">{wing.count}</span> : null}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap cta-inner">
          <div>
            <h2 className="cta-title">Entries for the third edition are open.</h2>
            <p className="cta-copy">
              One form per school. The office confirms your categories before the draw, and
              the category guide lists every format and marking scheme.
            </p>
          </div>
          <div className="cta-actions">
            <Link className="button solid" href="/register">
              Register
            </Link>
            <a className="button ghost" href={GUIDE} target="_blank" rel="noreferrer">
              Category guide
            </a>
            <a className="text-link" href={INVITE} target="_blank" rel="noreferrer">
              Invitation pack
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
