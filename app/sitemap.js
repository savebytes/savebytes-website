import { loadSite } from '../src/site/load';
import { SITE_URL } from '../src/site/meta';

export const dynamic = 'force-static';
export default async function sitemap() {
  const s = await loadSite();
  const built = new Date();
  const at = (d) => new Date(d + 'T00:00:00+05:30');
  const pages = ['/', '/products', '/health', '/health/pricing', '/writing', '/changelog', '/launches', '/about', '/contact'];
  return [
    ...pages.map((p) => ({ url: SITE_URL + p, lastModified: built, priority: p === '/' ? 1 : p.startsWith('/health') ? 0.9 : 0.6 })),
    ...s.articles.map((a) => ({ url: SITE_URL + '/writing/' + a.slug, lastModified: at(a.updatedAt ? a.updatedAt.slice(0, 10) : a.date), priority: 0.6 })),
    ...s.launches.map((l) => ({ url: SITE_URL + '/launches/' + l.slug, lastModified: at(l.date), priority: 0.6 })),
    ...s.legal.map((d) => ({ url: SITE_URL + '/' + d.slug, lastModified: at(d.date), priority: 0.3 })),
  ];
}
