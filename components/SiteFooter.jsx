import { InstagramIcon, MailIcon } from './Icons';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <img className="footer-mark" src="/emblem.png" alt="ACLLCF III" width="48" height="48" />

        <p className="footer-word">ACLLCF III</p>

        <div className="footer-side">
          <div className="footer-icons">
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
            <img className="icon-img" src="/linktree.png" alt="" width="96" height="96" aria-hidden="true" />
          </a>
          <a className="icon-link" href="mailto:acllcf.iii@gmail.com" aria-label="Email the festival">
            <MailIcon />
          </a>
          </div>

          <p className="footer-credit">
            Made by{' '}
            <a href="https://instagram.com/aayan.197" target="_blank" rel="noreferrer">
              Aayan
            </a>{' '}
            and Tawassal
          </p>
        </div>
      </div>
    </footer>
  );
}
