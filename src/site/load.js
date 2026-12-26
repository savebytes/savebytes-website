/**
 * Everything the site shows that is edited in the Platform admin (Website section): writing, the changelog,
 * launches, Privacy and Terms, and the plans and prices (CORE-15). Read once when the site is built; the
 * admin starts a rebuild when something is published.
 *
 *   PLATFORM_API_URL   the Platform API, e.g. https://api.savebytes.in (.env.production)
 *
 * If the Platform API is down (no answer, or HTTP 5xx), the site is built from the last saved copy, fallback.json,
 * and the build log says so. Refresh that copy with "npm run content:save". If the API answers but its content is
 * wrong or incomplete, the build still stops, so a broken page is never published.
 * Server only: this file is imported by the page files, never by the browser.
 */

const LISTS = ['articles', 'changes', 'launches', 'legal'];
const TERMS = ['m1', 'm3', 'm6', 'm12', 'year'];
const isCount = (n) => Number.isInteger(n) && n >= 0;

function base() {
  const url = (process.env.PLATFORM_API_URL || '').replace(/\/+$/, '');
  if (!url)
    throw new Error('Set PLATFORM_API_URL (see .env.example): the site reads its content from the Platform API.');
  return url;
}

/* Pages are built ahead of time only from cached fetches, and Next keeps that cache between builds. Each build
   asks with its own stamp, so a rebuild after publishing in the admin always reads the new content. */
const STAMP = process.env.SITE_BUILD_STAMP || String(Date.now());

/* The Platform API is not there: only this falls back to the saved copy. */
class PlatformDown extends Error {}
const WAIT_MS = 15000;

async function read(path) {
  const url = base() + path;
  let res;
  try {
    res = await fetch(url + '?build=' + STAMP, { cache: 'force-cache', signal: AbortSignal.timeout(WAIT_MS) });
  } catch (err) {
    throw new PlatformDown(`Could not reach ${url}: ${err.message}`);
  }
  if (res.status >= 500) throw new PlatformDown(`Could not read ${url}: HTTP ${res.status}`);
  if (!res.ok) throw new Error(`Could not read ${url}: HTTP ${res.status}`);
  return res.json();
}

function checkPlans(body) {
  const plans = body && Array.isArray(body.plans) ? body.plans : null;
  if (!plans || plans.length === 0) throw new Error('the platform returned no plans');
  for (const pl of plans) {
    const ok =
      typeof pl.id === 'string' &&
      typeof pl.name === 'string' &&
      pl.prices &&
      TERMS.every((t) => isCount(pl.prices[t])) &&
      isCount(pl.messagesPerMonth) &&
      isCount(pl.storageGb) &&
      (pl.extraLocation == null || TERMS.every((t) => isCount(pl.extraLocation[t])));
    if (!ok) throw new Error(`plan "${pl && pl.id}" is missing a price or an allowance`);
  }
  return plans;
}

/** The saved copy, checked like the real thing. Always the whole set, so prices and pages never come from two dates. */
async function savedCopy(reason) {
  const { savedOn, plans, ...lists } = (await import('./fallback.json')).default;
  console.warn(`\n[content] ${reason}\n[content] The Platform API is down: building from the copy saved on ${savedOn}.\n`);
  return { ...lists, plans: checkPlans({ plans }) };
}

let loaded;

/** { articles, changes, launches, legal, plans }, newest first. Read once per build. */
export function loadSite() {
  if (!loaded) {
    loaded = (async () => {
      const [lists, plans] = await Promise.all([
        Promise.all(
          LISTS.map((k) =>
            read('/public/site/' + k).then((b) => {
              if (!b || !Array.isArray(b.items)) throw new Error(`the platform returned no list of ${k}`);
              return b.items;
            }),
          ),
        ),
        read('/public/plans').then(checkPlans),
      ]);
      const [articles, changes, launches, legal] = lists;
      // writing, the changelog and launches may be empty; the site is never published without its Privacy Policy and Terms
      const missing = ['privacy', 'terms'].filter((slug) => !legal.some((d) => d.slug === slug));
      if (missing.length)
        throw new Error(`the platform has no published ${missing.join(' or ')} page: publish it in the Platform admin (Website), then rebuild`);
      return { articles, changes, launches, legal, plans };
    })().catch((err) => {
      if (err instanceof PlatformDown) return savedCopy(err.message);
      throw err;
    });
    // a failed read is not kept, so the next page in a dev session tries again
    loaded.catch(() => {
      loaded = undefined;
    });
  }
  return loaded;
}

/** What every page needs for the header, the writing cards and the latest news: no article bodies. */
export async function loadIndex() {
  const s = await loadSite();
  return {
    posts: s.articles.map((a) => ({
      slug: a.slug,
      title: a.title,
      date: a.date,
      summary: a.data.summary,
      section: a.data.section || 'team',
      cover: a.data.cover || null,
    })),
    launches: s.launches.map((l) => ({ slug: l.slug, title: l.title, date: l.date, data: l.data })),
    changes: s.changes.slice(0, 3).map((c) => ({ slug: c.slug, title: c.title, date: c.date })),
  };
}
