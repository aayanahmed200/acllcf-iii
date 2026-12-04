import Link from 'next/link';
import EntryFormLink from '../../components/EntryFormLink';

export const metadata = {
  title: 'Register',
  alternates: { canonical: '/register' },
  description:
    'Register a delegation for ACLLCF III, open the invitation pack, read the category guide, and see how entries are confirmed.'
};

const FORM =
  'https://docs.google.com/forms/d/e/1FAIpQLSc2suh1YHPyrwOwoB8YYrUaEjNyNchwAzbXb0f5yprplFU26A/viewform?usp=dialog';
const INVITE =
  'https://drive.google.com/file/d/1HFfhz39aj9yYQ8_7JqppW55GlnAYQc9A/view';
const CAT_GUIDE =
  'https://drive.google.com/file/d/1spsUG0ZKPZtNzW876ALJebNpFFZBURzm/view';
const LINKTREE = 'https://linktr.ee/acllcf.iii';

const STEPS = [
  {
    title: 'Send the entry form',
    copy: 'One form per delegation. Give the school, a teacher in charge and the categories you intend to enter.'
  },
  {
    title: 'Get your category list',
    copy: 'The festival office confirms your entries by email and sends the category list for your delegation.'
  },
  {
    title: 'Name your delegates',
    copy: 'Reply with delegate names for each confirmed category. Changes are accepted until the office closes the list.'
  }
];

export default function RegisterPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">Register.</h1>
          <p className="page-lead">
            Entries for the third edition are open to schools across Pakistan. Send the form
            once per delegation and the festival office will confirm your categories.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="register-actions">
            <EntryFormLink href={FORM}>
              <span className="register-kicker">Entry form</span>
              <span className="register-label">Register your delegation</span>
              <span className="register-note">Google Form · opens in a new tab</span>
            </EntryFormLink>

            <a className="register-card" href={INVITE} target="_blank" rel="noreferrer">
              <span className="register-kicker">PDF</span>
              <span className="register-label">Invitation pack</span>
              <span className="register-note">Letter, dates and contact details in Drive</span>
            </a>

            <a
              className="register-card"
              href={CAT_GUIDE}
              target="_blank"
              rel="noreferrer"
            >
              <span className="register-kicker">Guide</span>
              <span className="register-label">Category guide</span>
              <span className="register-note">Every category, format and marking, by wing</span>
            </a>
          </div>

          <div className="register-steps">
            {STEPS.map((step, index) => (
              <article className="register-step" key={step.title}>
                <span className="register-index">{String(index + 1).padStart(2, '0')}</span>
                <h2>{step.title}</h2>
                <p>{step.copy}</p>
              </article>
            ))}
          </div>

          <div className="register-foot">
            <p>
              Questions about entries, categories or travel go to the festival office at{' '}
              <a href="mailto:acllcf.iii@gmail.com">acllcf.iii@gmail.com</a>.
            </p>
            <div className="register-links">
              <Link className="text-link" href="/wings">
                See the five wings
              </Link>
              <a className="text-link" href={LINKTREE} target="_blank" rel="noreferrer">
                All our links
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
