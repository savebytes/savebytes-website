/**
 * The plans and their prices, read from the SaveBytes platform when the site is built (CORE-15). The platform
 * database is the one place prices live; this site keeps no copy. If the plans cannot be read, the build stops,
 * so a page with no prices (or old ones) is never published.
 *
 *   PLATFORM_API_URL   the Platform API, e.g. https://api.dev.savebytes.in (set in .env.production)
 *
 * Shape returned by GET /public/plans:
 *   { currency: 'INR', plans: [{ id, name, tagline, prices: { m1, m3, m6, m12, year }, messagesPerMonth, storageGb,
 *     extraLocation: { m1, m3, m6, m12, year, messagesPerMonth, storageGb }, placesLeft }] }
 */

const TERMS = ['m1', 'm3', 'm6', 'm12', 'year'];
const isCount = (n) => Number.isInteger(n) && n >= 0;

function check(body) {
  const plans = body && Array.isArray(body.plans) ? body.plans : null;
  if (!plans || plans.length === 0) throw new Error('the platform returned no plans');
  for (const pl of plans) {
    const ok = typeof pl.id === 'string' && typeof pl.name === 'string'
      && pl.prices && TERMS.every((t) => isCount(pl.prices[t]))
      && isCount(pl.messagesPerMonth) && isCount(pl.storageGb)
      && (pl.extraLocation == null || TERMS.every((t) => isCount(pl.extraLocation[t])));
    if (!ok) throw new Error(`plan "${pl && pl.id}" is missing a price or an allowance`);
  }
  return plans;
}

let loaded;

/** Every public plan, in display order. Founding is in the list only while it has places left. */
export function loadPlans() {
  if (!loaded) {
    loaded = (async () => {
      const base = (process.env.PLATFORM_API_URL || '').replace(/\/+$/, '');
      if (!base) throw new Error('Set PLATFORM_API_URL (see .env.example): the pricing pages read the plans from the platform.');
      const url = `${base}/public/plans`;
      let res;
      try {
        res = await fetch(url, { cache: 'force-cache' });
      } catch (err) {
        throw new Error(`Could not reach ${url} to read the plans: ${err.message}`);
      }
      if (!res.ok) throw new Error(`Could not read the plans from ${url}: HTTP ${res.status}`);
      return check(await res.json());
    })();
    // a failed read is not kept, so the next page in a dev session tries again
    loaded.catch(() => { loaded = undefined; });
  }
  return loaded;
}
