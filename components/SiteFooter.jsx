import Link from 'next/link';
import { InstagramIcon, MailIcon, LinkIcon } from './Icons';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <img src="/emblem.png" alt="" width="60" height="60" aria-hidden="true" />
            <div>
              <p className="footer-name">ACLLCF III</p>
              <p className="footer-copy">
                15–16 January 2027
                <br />
                Aitchison College, Lahore
              </p>
            </div>
          </div>

          <div className="footer-col">
            <p className="footer-heading">Festival</p>
            <Link href="/about">About</Link>
            <Link href="/wings">Wings</Link>
            <Link href="/guide">Category guide</Link>
            <Link href="/leaderboard">Standings</Link>
          </div>

          <div className="footer-col">
            <p className="footer-heading">Take part</p>
            <Link href="/register">Register your school</Link>
            <a href="mailto:acllcf.iii@gmail.com">acllcf.iii@gmail.com</a>
            <a
              href="https://linktr.ee/acllcf.iii"
              target="_blank"
              rel="noreferrer"
            >
              Linktree
            </a>
            <Link href="/contact">Contact &amp; venue</Link>
          </div>
        </div>

        <div className="footer-base">
          <span>© 2027 ACLLCF III · Aitchison College</span>
          <div className="footer-social">
            <a
              className="icon-link"
              href="https://instagram.com/acllcf"
              target="_blank"
              rel="noreferrer"
              aria-label="ACLLCF on Instagram"
            >
              <InstagramIcon />
            </a>
            <a
              className="icon-link"
              href="https://linktr.ee/acllcf.iii"
              target="_blank"
              rel="noreferrer"
              aria-label="ACLLCF on Linktree"
            >
              <LinkIcon />
            </a>
            <a
              className="icon-link"
              href="mailto:acllcf.iii@gmail.com"
              aria-label="Email the festival"
            >
              <MailIcon />
            </a>
          </div>
          <div className="footer-legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
