import Link from 'next/link';
import { sb } from '../../lib/supabase';

export const metadata = {
  title: 'The Five Wings',
  alternates: { canonical: '/wings' },
  description:
    'English, French, German, Heritage & Horizons and Faith & Expression — the five wings of ACLLCF III.'
};

export const dynamic = 'force-dynamic';

const FALLBACK = [
  { name: 'English', categories: ['Debate', 'Creative Writing', 'Drama', 'Literary Analysis'] },
  { name: 'French', categories: ['Dialogue', 'Poetry', 'Cultural Presentation'] },
  { name: 'German', categories: ['Language Skills', 'Poetry', 'Cultural Knowledge'] },
  { name: 'Heritage & Horizons', categories: ['Historical Analysis', 'Simulations', 'Storytelling'] },
  { name: 'Faith & Expression', categories: ['Recitation', 'Speeches', 'Mushaira', 'Prose'] }
];

async function loadWings() {
  try {
    const rows = await sb(
      'acllcf_wings?select=id,name,sort,acllcf_categories(name,sort)&order=sort.asc,name.asc'
    );
    if (!rows || rows.length === 0) return FALLBACK;
    return rows.map(wing => ({
      name: wing.name,
      categories: (wing.acllcf_categories || [])
        .sort((a, b) => (a.sort || 0) - (b.sort || 0) || a.name.localeCompare(b.name))
        .map(category => category.name)
    }));
  } catch {
    return FALLBACK;
  }
}

export default async function WingsPage() {
  const wings = await loadWings();

  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Five wings.</h1>
          <p className="page-lead">
            Each wing carries its own languages and competitions. Categories run across rounds;
            the category guide sets out each format.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="wings-list">
            {wings.map(wing => (
              <article className="wing-row" key={wing.name}>
                <h2 className="wing-name">{wing.name}</h2>
                <p className="wing-events">{wing.categories.join(' · ')}</p>
              </article>
            ))}
          </div>

          <div className="section-foot">
            <div className="section-actions">
              <Link className="button solid" href="/register">
                Register your school
              </Link>
              <a
                className="button"
                href="https://drive.google.com/file/d/1BYwz_g3W-7jigWQY8IYKOsGHrDjnX4yT/view?usp=sharing"
                target="_blank"
                rel="noreferrer"
              >
                Category guide
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
