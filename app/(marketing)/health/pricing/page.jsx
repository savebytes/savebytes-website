import Pricing from '../../../../src/views/Pricing';
import { getProduct } from '../../../../src/products/index.js';
import { metadataFor } from '../../../../src/config/routes';

// A product's pricing page: this file with the product's slug. The prices live in src/products/index.js.
const p = getProduct('health');
export const metadata = metadataFor(p.pricing.meta.title, p.pricing.meta.description, '/' + p.slug + '/pricing');
export default function Page() {
  return <Pricing product={p} />;
}
