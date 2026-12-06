import Link from 'next/link';
import CategoryPoints from '../../components/CategoryPoints';

export const metadata = {
  title: 'Category points',
  alternates: { canonical: '/category-points' },
  description:
    'Points for every category at ACLLCF III, wing by wing, from Aitchison College.'
};

export default function CategoryPointsPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Category points.</h1>
          <p className="page-lead">
            Pick a wing, then a category, to see the table for that category alone.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <CategoryPoints />

          <div className="section-actions">
            <Link className="text-link" href="/leaderboard">
              Overall standings
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
