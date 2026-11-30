import './globals.css';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';

export const metadata = {
  metadataBase: new URL('https://acllcf.vercel.app'),
  title: {
    default: 'ACLLCF III — Aitchison College Festival',
    template: '%s | ACLLCF III'
  },
  description:
    'The Aitchison College Literary, Languages & Cultural Festival. Third edition, 15–16 January 2027, Lahore.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' }
    ],
    apple: '/apple-icon.png',
    shortcut: '/favicon.ico'
  },
  manifest: '/site.webmanifest',
  openGraph: {
    title: 'ACLLCF III — Aitchison College Festival',
    description:
      'The Aitchison College Literary, Languages & Cultural Festival. 15–16 January 2027, Lahore.',
    url: 'https://acllcf.vercel.app',
    siteName: 'ACLLCF III',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Aerial view of Aitchison College' }],
    locale: 'en_PK',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ACLLCF III — Aitchison College Festival',
    description:
      'The Aitchison College Literary, Languages & Cultural Festival. 15–16 January 2027, Lahore.',
    images: ['/og-image.jpg']
  }
};

export const viewport = {
  themeColor: '#06182b'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..500&family=Inter:wght@300..600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
