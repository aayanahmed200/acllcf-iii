import Link from 'next/link';

export const metadata = {
  title: 'Page not found'
};

export default function NotFound() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-label">404</p>
          <h1 className="page-title">This page is not part of the festival.</h1>
          <p className="page-lead">
            The address may have changed. Return to the homepage, or find the festival,
            its wings and the standings from there.
          </p>
          <div className="access-actions">
            <Link className="button solid" href="/">Back to the homepage</Link>
            <Link className="text-link" href="/contact">Contact the festival</Link>
          </div>
        </div>
      </header>
    </main>
  );
}
