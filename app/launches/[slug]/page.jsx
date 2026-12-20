import { notFound } from 'next/navigation';
import { LaunchView } from '../../../src/site/pages';
import { loadSite } from '../../../src/site/load';
import { meta } from '../../../src/site/meta';
export const dynamicParams = false;
/* A static export needs at least one page here, so while nothing is published the list names one placeholder,
   which renders the not-found page. */
export async function generateStaticParams() { const { launches } = await loadSite(); return launches.length ? launches.map((l) => ({ slug: l.slug })) : [{ slug: 'none' }]; }
const find = async (slug) => (await loadSite()).launches.find((l) => l.slug === slug);
export async function generateMetadata({ params }) {
  const l = await find(params.slug);
  return l ? meta(l.title.replace(/\.$/, ''), l.data.lead, '/launches/' + l.slug, { type: 'article', publishedTime: l.date }) : {};
}
export default async function Page({ params }) { const l = await find(params.slug); if (!l) notFound(); return <LaunchView launch={l} />; }
