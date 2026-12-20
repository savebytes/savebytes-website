/**
 * Everything the site shows that is edited in the Platform admin (Website section): writing, the changelog,
 * launches, Privacy and Terms, and the plans and prices (CORE-15). Read once when the site is built; the
 * admin starts a rebuild when something is published.
 *
 *   PLATFORM_API_URL   the Platform API, e.g. https://api.savebytes.in (.env.production)
 *
 * If any of it cannot be read, the build stops, so a page with missing or old content is never published.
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

async function read(path) {
  const url = base() + path;
  let res;
  try {
    res = await fetch(url + '?build=' + STAMP, { cache: 'force-cache' });
  } catch (err) {
    throw new Error(`Could not reach ${url}: ${err.message}`);
  }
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
    })();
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
