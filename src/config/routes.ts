import { site } from './site';
// @ts-ignore: plain JS data modules
import { PRODUCTS } from '../products/index.js';
// @ts-ignore: plain JS data modules
import { hasWriting, published } from '../writing/index.js';

type Page = { id: string; path: string; title: string; description: string };

/**
 * The site's own pages. Products come from src/products and Writing from src/writing; the header,
 * footer, sitemap and page metadata are all built from these three sources.
 */
export const pages: Page[] = [
  { id: 'home', path: '/', title: 'SaveBytes · Quiet software for busy places, starting with clinics', description: site.description },
  { id: 'writing', path: '/writing', title: 'Writing · SaveBytes', description: 'Notes from SaveBytes on technology, strategy and how we build.' },
  { id: 'about', path: '/about', title: 'About SaveBytes', description: 'How a GitHub repository name became a software company, and how we build.' },
  { id: 'contact', path: '/contact', title: 'Contact SaveBytes', description: 'Talk to SaveBytes about your clinic, a partnership, or what we are building.' },
  { id: 'privacy', path: '/privacy', title: 'Privacy Policy · SaveBytes', description: 'How savebytes.in and SaveBytes Health handle personal data.' },
  { id: 'terms', path: '/terms', title: 'Terms · SaveBytes', description: 'The terms for using savebytes.in and SaveBytes Health.' },
];

type Link = { id: string; label: string; href: string };
type Product = { slug: string; nav: string; pricing?: unknown };
const productLinks: Link[] = PRODUCTS.map((p: Product) => ({ id: p.slug, label: p.nav, href: '/' + p.slug }));
// One pricing link per product that has prices. With a single product it is just "Pricing".
const pricingLinks: Link[] = PRODUCTS.filter((p: Product) => p.pricing).map((p: Product, _i: number, all: Product[]) => ({
  id: p.slug + '-pricing', label: all.length > 1 ? p.nav + ' pricing' : 'Pricing', href: '/' + p.slug + '/pricing',
}));
const writingLinks: Link[] = hasWriting() ? [{ id: 'writing', label: 'Writing', href: '/writing' }] : [];
const about: Link = { id: 'about', label: 'About', href: '/about' };
const contact: Link = { id: 'contact', label: 'Contact', href: '/contact' };

/** Header: products, their pricing, then Writing (once there is any), then About. Contact is the header's one action. */
export const navLinks: Link[] = [...productLinks, ...pricingLinks, ...writingLinks, about];

/** Footer: one column of places to go, plus the legal links in the bottom bar. */
export const footerLinks: Link[] = [...productLinks, ...pricingLinks, ...writingLinks, about, contact];
export const legalLinks: Link[] = [
  { id: 'privacy', label: 'Privacy Policy', href: '/privacy' },
  { id: 'terms', label: 'Terms', href: '/terms' },
];

/** Every address in the sitemap, with the date it last changed where we know it (articles). */
export const sitemapEntries = (): { path: string; date?: string }[] => [
  ...pages.filter((p) => p.id !== 'writing' || hasWriting()).map((p) => ({ path: p.path })),
  ...productLinks.map((l) => ({ path: l.href })),
  ...pricingLinks.map((l) => ({ path: l.href })),
  ...published().map((p: { slug: string; date: string }) => ({ path: '/writing/' + p.slug, date: p.date })),
];

/** The share card every page uses (public/og.png, made by scripts/og-image.mjs). */
export const shareImage = { url: '/og.png', width: 1200, height: 630, alt: 'SaveBytes: quiet software for busy places' };

type Extra = { type?: 'website' | 'article'; publishedTime?: string; authors?: string[] };

export function metadataFor(title: string, description: string, path: string, extra: Extra = {}) {
  const { type = 'website', ...article } = extra;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: site.name, locale: site.locale, type, images: [shareImage], ...article },
    twitter: { card: 'summary_large_image' as const, title, description, images: [shareImage.url] },
  };
}

export function pageMetadata(id: string) {
  const p = pages.find((x) => x.id === id)!;
  return metadataFor(p.title, p.description, p.path);
}
