import Link from 'next/link';
import { InstagramIcon, MailIcon } from './Icons';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <img src="/emblem.png" alt="" width="56" height="56" aria-hidden="true" />
            <div>
              <p className="footer-name">ACLLCF III</p>
              <p className="footer-copy">
                15–16 January 2027 · Aitchison College, Lahore
              </p>
            </div>
          </div>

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
            <a className="icon-link" href="mailto:acllcf.iii@gmail.com" aria-label="Email the festival">
              <MailIcon />
            </a>
          </div>
        </div>

        <div className="footer-base">
          <span>© 2027 ACLLCF III</span>
          <div className="footer-legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
          <span>Lahore, Pakistan</span>
        </div>
      </div>
    </footer>
  );
}
