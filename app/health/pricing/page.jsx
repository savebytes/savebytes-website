import { Health } from '../../../src/site/pages';
import { loadSite } from '../../../src/site/load';
import { meta } from '../../../src/site/meta';
export const metadata = meta('Pricing · SaveBytes Health', 'One price per clinic location, with unlimited doctors and staff. Pay less for 3, 6 or 12 months.', '/health/pricing');
export default async function Page() { const { plans } = await loadSite(); return <Health plans={plans} atPricing />; }
