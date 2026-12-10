import './site.css';
import Script from 'next/script';
import Header from '../src/site/Header';
import Footer from '../src/site/Footer';
import Splash, { splashScript } from '../src/site/Splash';
import { site } from '../src/config/site';
import { pageMetadata } from '../src/config/routes';
import { analyticsConfig } from '../src/lib/analytics';

export const metadata = {
  metadataBase: new URL(site.url),
  ...pageMetadata('home'),
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  // Search Console and Bing ownership checks. Set these in the deploy environment (see docs/SEO_SETUP.md).
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
};

/** Who we are, for search engines: name, address, contact and profiles, all from src/config/site. */
const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  url: site.url,
  logo: site.url + '/apple-touch-icon.png',
  description: site.description,
  areaServed: 'IN',
  email: site.email.address,
  address: { '@type': 'PostalAddress', addressLocality: 'Navi Mumbai', addressRegion: 'Maharashtra', addressCountry: 'IN' },
  founder: { '@type': 'Person', name: site.founder.name },
  sameAs: Object.values(site.social).map((s) => s.href),
};

export const viewport ={ themeColor: '#ffffff', colorScheme: 'light' };

export default function RootLayout({ children }) {
  const { provider, src, siteId } = analyticsConfig;
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: splashScript }} />
        <link rel="preload" href="/fonts/AtkinsonHyperlegibleNext-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
        <Splash />
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {provider === 'plausible' && src && <Script defer data-domain={siteId || 'savebytes.in'} src={src} strategy="afterInteractive" />}
        {provider === 'umami' && src && <Script defer data-website-id={siteId} src={src} strategy="afterInteractive" />}
      </body>
    </html>
  );
}
