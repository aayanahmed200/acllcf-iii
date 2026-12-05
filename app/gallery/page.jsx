import { WINGS } from '../../lib/guide';

export const metadata = {
  title: 'Gallery',
  alternates: { canonical: '/gallery' },
  description:
    'Photographs from past editions of the Aitchison College Literary, Languages & Cultural Festival.',
  openGraph: {
    title: 'ACLLCF gallery',
    description: 'Stalls, stages, halls and delegates from past editions of ACLLCF.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Aitchison College main building with the ACLLCF III festival name'
      }
    ]
  }
};

const PHOTOS = [
  {
    src: '/gallery/switzerland-stall.webp',
    caption: 'The Switzerland stall at the countries’ expo.'
  },
  {
    src: '/gallery/german-stall.webp',
    caption: 'The German stall, with its delegates in front.'
  },
  {
    src: '/gallery/delegates-trophies.webp',
    caption: 'Delegations and trophies after the closing ceremony.'
  },
  {
    src: '/gallery/podium.webp',
    caption: 'A delegate addressing the hall.'
  },
  {
    src: '/gallery/campus-festival.webp',
    caption: 'The campus dressed for the festival.'
  },
  {
    src: '/gallery/delegates-hall.webp',
    caption: 'Delegates between rounds.'
  },
  {
    src: '/gallery/audience-hall.webp',
    caption: 'The hall before an evening session.'
  },
  {
    src: '/gallery/scrabble-round.webp',
    caption: 'Scrabble on the tables between categories.'
  },
  {
    src: '/gallery/festival-banners.webp',
    caption: 'Delegates arriving past the festival banners.'
  },
  {
    src: '/gallery/festival-letters.webp',
    caption: 'The festival letters in the garden.'
  },
  {
    src: '/gallery/stage-opening.webp',
    caption: 'The opening ceremony on stage.'
  },
  {
    src: '/gallery/front-building.webp',
    caption: 'The front of the college, dressed for the festival.'
  },
  {
    src: '/gallery/lawn-badminton.webp',
    caption: 'A game on the lawns between rounds.'
  },
  {
    src: '/gallery/german-visitors.webp',
    caption: 'Visitors at the German stall.'
  },
  {
    src: '/gallery/best-delegation-trophy.webp',
    caption: 'Delegates from the winning school with the Best Delegation trophy.'
  },
  {
    src: '/gallery/lectern-address.webp',
    caption: 'A speaker addressing the hall from the lectern.'
  }
];

export default function GalleryPage() {
  return (
    <main id="main">
      <header className="page-hero">
        <div className="wrap">
          <h1 className="page-title">The gallery.</h1>
          <p className="page-lead">
            Past editions in pictures: stalls and stages, halls and the delegates who filled
            them.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="gallery-grid">
            {PHOTOS.map(photo => (
              <figure className="gallery-item" key={photo.src}>
                <img
                  src={photo.src}
                  alt={photo.caption}
                  width="750"
                  height="500"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>{photo.caption}</figcaption>
              </figure>
            ))}
          </div>

          <p className="gallery-note">
            {WINGS.length} wings and two editions behind us. Photographs from earlier festivals
            at Aitchison College, Lahore.
          </p>
        </div>
      </section>
    </main>
  );
}
