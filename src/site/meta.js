/* Page titles (as the design names them), descriptions and share cards, for search engines and link previews. */
export const SITE_URL = 'https://www.savebytes.in';
export const EMAIL = 'ankit.singh4x@gmail.com';
const shareImage = { url: '/og.png', width: 1200, height: 630, alt: 'SaveBytes: we build the systems businesses run on' };

export function meta(title, description, path, extra = {}) {
  const { type = 'website', ...article } = extra;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'SaveBytes', locale: 'en_IN', type, images: [shareImage], ...article },
    twitter: { card: 'summary_large_image', title, description, images: [shareImage.url] },
  };
}
