import '../src/ds/tokens.css';
import '../src/ds/bundle.css';
import '../src/ds/site.css';
import '../src/site/extra.css';
import { SiteProvider, SiteClicks } from '../src/site/pages';
import { loadIndex } from '../src/site/load';
import { meta, SITE_URL, EMAIL } from '../src/site/meta';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  ...meta('SaveBytes: we build the systems businesses run on', 'Fast, reliable products where your data stays yours. Our first is SaveBytes Health, patient records for clinics.', '/'),
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
};
export const viewport = { themeColor: '#ffffff', colorScheme: 'light' };

const orgLd = {
  '@context': 'https://schema.org', '@type': 'Organization', name: 'SaveBytes', url: SITE_URL, logo: SITE_URL + '/apple-touch-icon.png',
  email: EMAIL, areaServed: 'IN',
  address: { '@type': 'PostalAddress', addressLocality: 'Navi Mumbai', addressRegion: 'Maharashtra', addressCountry: 'IN' },
  sameAs: ['https://www.linkedin.com/in/ankit-singh-72b744225/', 'https://www.instagram.com/advaiticc', 'https://x.com/singhankitt_'],
};

/* Light only, as the design: the page is always drawn with the light theme. */
export default async function RootLayout({ children }) {
  const index = await loadIndex();
  return (
    <html lang="en-IN" data-theme="light">
      <head>
        <link rel="preload" href="/fonts/IBMPlexSans-400-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
        <SiteProvider value={index}>
          <SiteClicks />
          {children}
        </SiteProvider>
      </body>
    </html>
  );
}
