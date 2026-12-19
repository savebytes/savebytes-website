import { Health } from '../../src/site/pages';
import { loadSite } from '../../src/site/load';
import { meta } from '../../src/site/meta';
export const metadata = meta('SaveBytes Health: patient records for clinics', 'Patient records for clinics with 2 to 5 doctors, in one place. Dental, child care and general medicine.', '/health');
export default async function Page() { const { plans } = await loadSite(); return <Health plans={plans} />; }
