import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="footer-line">Till the Third.</p>

        <div className="footer-grid">
          <div>
            <p className="footer-label">The festival</p>
            <p className="footer-copy">
              The Aitchison College Literary, Languages &amp; Cultural Festival.
              <br />
              Third edition · 15–16 January 2027 · Lahore.
            </p>
          </div>

          <div>
            <p className="footer-label">Pages</p>
            <ul className="footer-links">
              <li><Link href="/about">About</Link></li>
              <li><Link href="/wings">Wings</Link></li>
              <li><Link href="/leaderboard">Leaderboard</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>

          <div>
            <p className="footer-label">Elsewhere</p>
            <ul className="footer-links">
              <li><a href="https://instagram.com/acllcf" target="_blank" rel="noreferrer">Instagram</a></li>
              <li><a href="mailto:acllcf.iii@gmail.com">Email</a></li>
              <li><Link href="/admin">Staff access</Link></li>
            </ul>
          </div>

          <div>
            <p className="footer-label">Information</p>
            <ul className="footer-links">
              <li><Link href="/privacy">Privacy</Link></li>
              <li><Link href="/terms">Terms</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-base">
          <span>© 2027 ACLLCF III</span>
          <span>Aitchison College, Lahore</span>
        </div>
      </div>
    </footer>
  );
}
