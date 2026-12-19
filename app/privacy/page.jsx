import { Legal } from '../../src/site/pages';
import { loadSite } from '../../src/site/load';
import { meta } from '../../src/site/meta';
const doc = async () => (await loadSite()).legal.find((d) => d.slug === 'privacy');
export async function generateMetadata() { const d = await doc(); return meta('Privacy Policy · SaveBytes', d ? d.data.lead : '', '/privacy'); }
export default async function Page() { return <Legal which="privacy" doc={await doc()} />; }
