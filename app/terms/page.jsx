import { Legal } from '../../src/site/pages';
import { loadSite } from '../../src/site/load';
import { meta } from '../../src/site/meta';
const doc = async () => (await loadSite()).legal.find((d) => d.slug === 'terms');
export async function generateMetadata() { const d = await doc(); return meta('Terms · SaveBytes', d ? d.data.lead : '', '/terms'); }
export default async function Page() { return <Legal which="terms" doc={await doc()} />; }
