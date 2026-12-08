import Pricing from '../../../../src/views/Pricing';
import { getProduct } from '../../../../src/products/index.js';
import { loadPlans } from '../../../../src/products/plans.js';
import { metadataFor } from '../../../../src/config/routes';

// A product's pricing page: this file with the product's slug. The wording lives in src/products/index.js; the plans
// and prices are read from the platform when the site is built (src/products/plans.js).
const p = getProduct('health');

export async function generateMetadata() {
  const plans = await loadPlans();
  const main = plans.filter((pl) => p.pricing.shown.includes(pl.id));
  const from = '₹' + Math.min(...main.map((pl) => pl.prices.m12)).toLocaleString('en-IN');
  return metadataFor(p.pricing.meta.title, p.pricing.meta.description.replace('{from}', from), '/' + p.slug + '/pricing');
}

export default async function Page() {
  return <Pricing product={p} plans={await loadPlans()} />;
}
