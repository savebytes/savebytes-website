import { Changelog } from '../../src/site/pages';
import { loadSite } from '../../src/site/load';
import { meta } from '../../src/site/meta';
export const metadata = meta('Changelog · SaveBytes', 'Every change to SaveBytes Health, dated.', '/changelog');
export default async function Page() { const { changes } = await loadSite(); return <Changelog changes={changes} />; }
