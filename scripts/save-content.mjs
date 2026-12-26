/**
 * Saves a copy of everything the site reads from the Platform API into src/site/fallback.json. A build uses that copy
 * only when the Platform API is down (src/site/load.js), so run this after publishing something and commit the file:
 *
 *   PLATFORM_API_URL=https://api.savebytes.in npm run content:save
 */
import { writeFileSync } from 'node:fs';

const base = (process.env.PLATFORM_API_URL || 'https://api.savebytes.in').replace(/\/+$/, '');
const read = async (path) => {
  const res = await fetch(base + path, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`Could not read ${base}${path}: HTTP ${res.status}`);
  return res.json();
};

const LISTS = ['articles', 'changes', 'launches', 'legal'];
const lists = await Promise.all(LISTS.map(async (k) => [k, (await read('/public/site/' + k)).items]));
// plans made while testing the admin ("pa-…") never belong on the site
const plans = (await read('/public/plans')).plans.filter((p) => !/^pa-/.test(p.id) || !/test/i.test(p.name + p.tagline));
const content = { ...Object.fromEntries(lists), plans };
if (!['privacy', 'terms'].every((slug) => content.legal.some((d) => d.slug === slug))) throw new Error('Privacy or Terms is not published: nothing saved.');
if (!plans.length) throw new Error('No plans: nothing saved.');
writeFileSync(new URL('../src/site/fallback.json', import.meta.url), JSON.stringify({ savedOn: new Date().toISOString().slice(0, 10), ...content }, null, 2) + '\n');
console.log(`Saved ${LISTS.map((k) => `${content[k].length} ${k}`).join(', ')} and ${plans.length} plans: ${plans.map((p) => p.name).join(', ')}.`);
