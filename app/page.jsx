import Link from 'next/link';
import Image from 'next/image';
import { InstagramIcon, MailIcon } from '../components/Icons';

export const metadata = {
  alternates: { canonical: '/' }
};

const WINGS = [
  { name: 'English', copy: 'Debate, creative writing, drama and literary analysis.' },
  { name: 'French', copy: 'Language, poetry and Francophone culture.' },
  { name: 'German', copy: 'Language skills, poetry and cultural knowledge.' },
  { name: 'Heritage & Horizons', copy: 'History and geography, read together.' },
  { name: 'Faith & Expression', copy: 'Islamic Studies and Urdu: recitation, speeches and mushaira.' }
];

export default function HomePage() {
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
        <h1 className="hero-wordmark">ACLLCF III</h1>
      </section>

      <section className="section">
        <div className="wrap split">
          <h2 className="section-title">Literature, languages and culture.</h2>
          <div>
            <p className="section-note">
              Two days of competition across five wings at Aitchison College, Lahore.
              The third edition runs 15–16 January 2027.
            </p>

            <div className="stats">
              <div className="stat">
                <p className="value">650+</p>
                <p className="label">Delegates in 2026</p>
              </div>
              <div className="stat">
                <p className="value">02</p>
                <p className="label">Days</p>
              </div>
              <div className="stat">
                <p className="value">30+</p>
                <p className="label">Categories</p>
              </div>
            </div>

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

      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Five wings.</h2>

          <div className="wings-list">
            {WINGS.map(wing => (
              <article className="wing-row" key={wing.name}>
                <h3 className="wing-name">{wing.name}</h3>
                <p className="wing-copy">{wing.copy}</p>
              </article>
            ))}
          </div>

          <div className="section-foot">
            <Link className="text-link" href="/wings">
              See every wing
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
