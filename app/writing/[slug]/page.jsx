import { notFound } from 'next/navigation';
import { Article } from '../../../src/site/pages';
import { loadSite } from '../../../src/site/load';
import { meta } from '../../../src/site/meta';
export const dynamicParams = false;
/* A static export needs at least one page here, so while nothing is published the list names one placeholder,
   which renders the not-found page. */
export async function generateStaticParams() { const { articles } = await loadSite(); return articles.length ? articles.map((a) => ({ slug: a.slug })) : [{ slug: 'none' }]; }
const find = async (slug) => (await loadSite()).articles.find((a) => a.slug === slug);
export async function generateMetadata({ params }) {
  const a = await find(params.slug);
  return a ? meta(a.title + ' · SaveBytes', a.data.summary, '/writing/' + a.slug, { type: 'article', publishedTime: a.date, authors: ['SaveBytes'] }) : {};
}
export default async function Page({ params }) { const a = await find(params.slug); if (!a) notFound(); return <Article article={a} />; }
