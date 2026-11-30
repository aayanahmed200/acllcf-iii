import Link from 'next/link';

export const metadata = {
  title: 'About the Festival',
  alternates: { canonical: '/about' },
  description:
    'The idea behind ACLLCF, a welcome from the executive council, and the people behind the third edition.'
};

const COUNCIL = [
  { initials: 'AN', name: 'Ali Nawaz', role: 'President of Event' },
  { initials: 'MS', name: 'Mehdi Ali Syed', role: 'General Secretary of Event' },
  { initials: 'MH', name: 'Momin Hashim', role: 'General Secretary of Event' },
  { initials: 'AA', name: 'M. Aayan Ahmed', role: 'Head of Event' }
];

export default function AboutPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <p className="page-label">I · About</p>
          <h1 className="page-title">A festival of letters, languages and culture.</h1>
          <p className="page-lead">
            Two days for literature, language, ideas and the people who bring them to life.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="article">
          <h2>The idea</h2>
          <p className="lede">
            Words matter. So do the voices behind them.
          </p>
          <p>
            The Aitchison College Literary, Languages &amp; Cultural Festival brings
            together students from across the country to celebrate literature, language
            and culture through spirited competition and collaboration. At its heart is a
            simple belief: that words matter — and that listening to one another is where
            common ground begins.
          </p>

          <h2>A welcome from the council</h2>
          <div className="letter">
            <p>Dear Delegates, Teachers and Friends of the Festival,</p>
            <p>
              It is with great pride and warmth that we welcome you to the third edition of
              the Aitchison College Literary, Languages &amp; Cultural Festival. Whether you
              are travelling from Karachi or Quetta, Peshawar or Islamabad, or simply
              crossing Lahore, you arrive as part of a gathering that belongs to the whole
              nation.
            </p>
            <p>
              ACLLCF was founded on a simple belief: that words matter. In debate and verse,
              in the languages of our heritage and those of the wider world, young people
              find their voice — and in hearing one another, they find common ground. Over
              two days, you will compete, collaborate, and, we hope, leave with friendships
              that outlast the final ceremony.
            </p>
            <p>
              Our predecessors set a remarkable standard with ACLLCF II. We have inherited
              their torch with gratitude, and we promise to carry it further — with sharper
              competitions, warmer hospitality, and a festival worthy of the talent you
              bring.
            </p>
            <p>
              We look forward to receiving you at Aitchison College on 15–16 January 2027.
              Come ready to speak, to listen, and to be inspired.
            </p>
            <p className="signature">The Executive Council · ACLLCF III</p>
          </div>

          <h2>The people behind the third edition</h2>
          <ul className="council">
            {COUNCIL.map(person => (
              <li key={person.initials + person.name}>
                <span className="initials">{person.initials}</span>
                <span className="name">{person.name}</span>
                <span className="role">{person.role}</span>
              </li>
            ))}
          </ul>

          <h2>Get in touch</h2>
          <p>
            For festival enquiries, write to{' '}
            <a href="mailto:acllcf.iii@gmail.com">acllcf.iii@gmail.com</a>, or find the
            venue and directions on the <Link href="/contact">contact page</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
