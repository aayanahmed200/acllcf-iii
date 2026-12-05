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
    caption: 'The Switzerland stall at the expo.'
  },
  {
    src: '/gallery/best-delegation-trophy.webp',
    caption: 'ACLLCF II’s extended EC with the trophy.'
  },
  {
    src: '/gallery/delegates-trophies.webp',
    caption: 'Trophies after the closing ceremony.'
  },
  {
    src: '/gallery/podium.webp',
    caption: 'ACLLCF I’s president addressing the hall.'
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
    caption: 'Scrabble between categories.'
  },
  {
    src: '/gallery/festival-banners.webp',
    caption: 'Delegates arriving past the banners.'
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
    caption: 'The college front on festival day.'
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
    src: '/gallery/lectern-address.webp',
    caption: 'A speaker at the lectern.'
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
            Photographs from earlier editions at Aitchison College, Lahore.
          </p>
        </div>
      </section>
    </main>
  );
}
