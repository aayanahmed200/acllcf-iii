import Link from 'next/link';

export const metadata = {
  title: 'Page not found'
};

export default function NotFound() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="eyebrow-line">404</p>
          <h1 className="page-title">This page is not on the programme.</h1>
          <p className="page-lead">
            The link may have changed since it was shared. Everything about the festival is a
            click away.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="not-found-links">
            <Link className="button solid" href="/">
              Home
            </Link>
            <Link className="button" href="/register">
              Register
            </Link>
            <Link className="button" href="/programme">
              Programme
            </Link>
            <Link className="button" href="/leaderboard">
              Standings
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
