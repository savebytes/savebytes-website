import { sitemapEntries } from '../src/config/routes';
import { site } from '../src/config/site';

export const dynamic = 'force-static';
export default function sitemap() {
  const built = new Date();
  return sitemapEntries().map(({ path, date }) => ({
    url: site.url + path,
    lastModified: date ? new Date(date + 'T00:00:00+05:30') : built,
    changeFrequency: path.startsWith('/writing/') ? 'yearly' : 'monthly',
    priority: path === '/' ? 1 : path === '/health' || path.endsWith('/pricing') ? 0.9 : 0.6,
  }));
}
