import Link from 'next/link';

export const metadata = {
  title: 'Page not found'
};

export default function NotFound() {
  return (
    <main id="main" className="not-found">
      <div className="wrap not-found-inner">
        <p className="not-found-kicker">ACLLCF III</p>
        <h1 className="not-found-code">404</h1>
        <p className="not-found-copy">
          This page is not on the programme. It may have moved, or the address may be
          mistyped.
        </p>
        <div className="not-found-actions">
          <Link className="button solid" href="/">
            Back to the festival
          </Link>
          <a
            className="button"
            href="https://drive.google.com/file/d/1spsUG0ZKPZtNzW876ALJebNpFFZBURzm/view"
            target="_blank"
            rel="noreferrer"
          >
            Category guide
          </a>
        </div>
      </div>
    </main>
  );
}
