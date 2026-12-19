import { notFound } from 'next/navigation';
import { Article } from '../../../src/site/pages';
import { loadSite } from '../../../src/site/load';
import { meta } from '../../../src/site/meta';
export const dynamicParams = false;
export async function generateStaticParams() { const { articles } = await loadSite(); return articles.map((a) => ({ slug: a.slug })); }
const find = async (slug) => (await loadSite()).articles.find((a) => a.slug === slug);
export async function generateMetadata({ params }) {
  const a = await find(params.slug);
  return a ? meta(a.title + ' · SaveBytes', a.data.summary, '/writing/' + a.slug, { type: 'article', publishedTime: a.date, authors: ['SaveBytes'] }) : {};
}
export default async function Page({ params }) { const a = await find(params.slug); if (!a) notFound(); return <Article article={a} />; }
