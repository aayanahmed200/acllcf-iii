import { Fraunces, Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import ImageGuard from '../components/ImageGuard';

const serif = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-fraunces'
});

const sans = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter'
});

// Set GOOGLE_SITE_VERIFICATION in Vercel to the token Search Console gives you;
// the tag is only emitted when the value is present.
const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION;

export const metadata = {
  metadataBase: new URL('https://acllcf.vercel.app'),
  applicationName: 'ACLLCF III',
  authors: [{ name: 'Aitchison College' }],
  creator: 'Aitchison College',
  publisher: 'Aitchison College',
  category: 'education',
  robots: { index: true, follow: true },
  ...(googleSiteVerification ? { verification: { google: googleSiteVerification } } : {}),
  title: {
    default: 'ACLLCF III — Aitchison College Festival',
    template: '%s | ACLLCF III'
  },
  description:
    'The Aitchison College Literary, Languages & Cultural Festival. Third edition, 3–4 February 2027, Lahore.',
  icons: {
    icon: [
      { url: '/favicon-transparent.ico?v=3', sizes: 'any' },
      { url: '/icons/icon-192.png?v=3', type: 'image/png', sizes: '192x192' },
      { url: '/icons/icon-512.png?v=3', type: 'image/png', sizes: '512x512' }
    ],
    apple: '/apple-icon.png?v=3',
    shortcut: '/favicon-transparent.ico?v=3'
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: 'ACLLCF III — Aitchison College Festival',
    description:
      'The Aitchison College Literary, Languages & Cultural Festival. 3–4 February 2027, Lahore.',
    url: 'https://acllcf.vercel.app',
    siteName: 'ACLLCF III',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Aitchison College main building with the ACLLCF III festival name'
      }
    ],
    locale: 'en_PK',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ACLLCF III — Aitchison College Festival',
    description:
      'The Aitchison College Literary, Languages & Cultural Festival. 3–4 February 2027, Lahore.',
    images: ['/og-image.jpg']
  }
};

export const viewport = {
  themeColor: '#04121f'
};

const EVENT = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Aitchison College Literary, Languages & Cultural Festival III',
  alternateName: 'ACLLCF III',
  description:
    'The third edition of the Aitchison College Literary, Languages & Cultural Festival: two days of debate, writing, theatre, music and art across five wings — English, German, French, Faith & Expression, and Heritage & Horizons — for school delegations from across Pakistan.',
  startDate: '2027-02-03T12:30:00+05:00',
  endDate: '2027-02-04T20:00:00+05:00',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: {
    '@type': 'Place',
    name: 'Aitchison College',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Shahrah-e-Quaid-e-Azam',
      addressLocality: 'Lahore',
      addressRegion: 'Punjab',
      addressCountry: 'PK'
    },
    geo: { '@type': 'GeoCoordinates', latitude: 31.5516555, longitude: 74.3463241 }
  },
  organizer: {
    '@type': 'Organization',
    name: 'Aitchison College',
    url: 'https://acllcf.vercel.app'
  },
  // Change this when the festival office names a guest artist or speaker.
  performer: {
    '@type': 'Organization',
    name: 'Aitchison College',
    url: 'https://acllcf.vercel.app'
  },
  // Entry is by delegation registration, so the lowest price is 0.
  // If the festival office charges delegates, change price to that amount.
  offers: {
    '@type': 'Offer',
    price: 0,
    priceCurrency: 'PKR',
    availability: 'https://schema.org/InStock',
    url: 'https://acllcf.vercel.app/register',
    description: 'Entry is by delegation registration through the festival office.'
  },
  image: ['https://acllcf.vercel.app/og-image.jpg'],
  url: 'https://acllcf.vercel.app'
};

const ORGANISATION = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Aitchison College Literary, Languages & Cultural Festival',
  alternateName: 'ACLLCF III',
  url: 'https://acllcf.vercel.app',
  logo: 'https://acllcf.vercel.app/icons/icon-512.png',
  email: 'acllcf.iii@gmail.com',
  sameAs: ['https://instagram.com/acllcf', 'https://linktr.ee/acllcf.iii']
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        <ImageGuard />
        <Analytics />
        <SpeedInsights />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // A < in the data must never be able to close this script element.
            __html: JSON.stringify([EVENT, ORGANISATION])
              .replace(/</g, '\\u003c')
              .replace(/\u2028/g, '\\u2028')
              .replace(/\u2029/g, '\\u2029')
          }}
        />
      </body>
    </html>
  );
}
