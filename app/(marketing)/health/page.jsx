import Product from '../../../src/views/Product';
import { getProduct } from '../../../src/products/index.js';
import { loadPlans } from '../../../src/products/plans.js';
import { metadataFor } from '../../../src/config/routes';

// Each product page is this file with its own slug. The content lives in src/products/index.js; the price range for
// search engines comes from the platform's plans (src/products/plans.js).
const p = getProduct('health');
export const metadata = metadataFor(p.meta.title, p.meta.description, '/' + p.slug);
export default async function Page() {
  return <Product product={p} plans={p.pricing ? await loadPlans() : []} />;
}
