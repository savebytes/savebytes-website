/* savebytes.in: the company website, built from the SaveBytes design system (Marketing website flavour).
 Ported from the design's site.js: the same components, words and motion, with real page paths in place of
 #routes, and writing, the changelog, launches, Privacy, Terms and prices read from the Platform API when the
 site is built (src/site/load.js). Edited in the Platform admin, Website section. */
'use client';
import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import S from '../ds/savebytes';
import { applyTheme, chooseTheme, currentTheme, subscribeTheme, watchTheme } from './theme';

const h = React.createElement;
const { useState, useEffect } = React;

export const WHATSAPP = 'https://wa.me/918789286009';
export const LIVE = 'https://www.savebytes.in';
export const EMAIL = 'ankit.singh4x@gmail.com';

/* What every page needs from the Platform API: the writing list, the launches and the latest changes. */
const SiteContext = React.createContext({ posts: [], launches: [], changes: [] });
export function SiteProvider(p) {
  return h(SiteContext.Provider, { value: p.value }, p.children);
}
const useSite = () => React.useContext(SiteContext);

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
/* 2026-12-19 -> 19 December 2026, the same on the server and in the browser */
const dateLabel = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number);
  return d + ' ' + MONTHS[m - 1] + ' ' + y;
};
/* Indian digit grouping: 1,499 and 34,990 and 1,49,999 */
const num = (n) => {
  const s = String(Math.round(n));
  return s.length <= 3 ? s : s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
};

/* The newest launch and change: the header's latest line, the announcement bar and the heroes' "New" line. */
function useLatest() {
  const { launches, changes } = useSite();
  const l = launches[0],
    c = changes[0];
  const title = l ? l.title.replace(/\.$/, '') : '';
  return {
    launch: l ? { title, short: title.replace(/\s+is ready$/i, ''), href: '/launches/' + l.slug } : null,
    change: c ? { title: c.title, href: '/changelog#' + c.slug } : null,
  };
}

/* ---------- small helpers ---------- */
const wrap = (...kids) => h('div', { className: 'sb-container' }, ...kids);
const section = (...kids) => h('section', { className: 'pg-section' }, wrap(...kids));
const prose = (...paras) =>
  h(
    'div',
    { className: 'pg-prose' },
    paras.map((p, i) => h('p', { key: i }, p)),
  );

function openOutside(url) {
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
const still = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function scrollToEl(t) {
  if (t.scrollIntoView) t.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' });
}
function lowEnd() {
  const c = navigator.connection || {};
  return !!c.saveData || (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2);
}

/* Design-system buttons take no link, so their labels say where they lead. */
const BUTTON_ROUTES = {
  'Get in touch': '/contact',
  'See pricing': '/health/pricing',
  'See our products': '/products',
  'See SaveBytes Health': '/health',
};
/* The one text button that goes with "Message us on WhatsApp": on the Health page it scrolls to How it works,
   anywhere else it opens the Health page. */
const HOW = 'See how it works \u2192';
const FOUNDING_TEXT = 'Hi, I run a clinic and would like to ask about a founding place for SaveBytes Health.';

/* One listener for the whole site, as in the design: buttons go where their label says, links to other sites
   open in a new tab, and links inside the site move without reloading the page. Mounted once, in the layout. */
export function SiteClicks() {
  const router = useRouter();
  const news = useLatest();
  const launchHref = news.launch ? news.launch.href : '/launches';
  useEffect(() => {
    if (lowEnd()) document.documentElement.classList.add('pg-low');
  }, []);
  const pathname = usePathname();
  useEffect(watchTheme, []);
  useEffect(applyTheme, [pathname]);
  useEffect(() => {
    const here = () => location.pathname.replace(/\/+$/, '') || '/';
    const go = (path) => {
      if (path === '/health/pricing') {
        const priced = document.getElementById('pricing');
        if (priced) return scrollToEl(priced);
      }
      if (path === here()) return window.scrollTo(0, 0);
      router.push(path);
    };
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const el = e.target.closest && e.target.closest('a, button');
      if (!el) return;
      if (el.tagName === 'BUTTON') {
        const owner = el.closest('.sb-launch__cta') && el.closest('[data-action]');
        const to = el.dataset.go || (owner ? owner.dataset.action : '');
        if (to) {
          e.preventDefault();
          if (/^https?:/.test(to)) return openOutside(to);
          if (to.startsWith('mailto:')) {
            location.href = to;
            return;
          }
          return go(to);
        }
        const label = el.textContent.trim();
        if (label === HOW) {
          e.preventDefault();
          const t = document.getElementById('how');
          return t ? scrollToEl(t) : go('/health');
        }
        if (label === 'Read the launch') {
          e.preventDefault();
          return go(launchHref);
        }
        if (BUTTON_ROUTES[label]) {
          e.preventDefault();
          return go(BUTTON_ROUTES[label]);
        }
        if (/founding place/i.test(label)) {
          e.preventDefault();
          return openOutside(WHATSAPP + '?text=' + encodeURIComponent(FOUNDING_TEXT));
        }
        if (/WhatsApp/.test(label) && !el.closest('.pg-form, .pg-steps, .pg-app')) {
          e.preventDefault();
          return openOutside(WHATSAPP);
        }
        return;
      }
      const href = el.getAttribute('href') || '';
      if (el.hasAttribute('data-in-page')) {
        e.preventDefault();
        const t = document.getElementById(href.slice(1));
        if (t) scrollToEl(t);
        return;
      }
      if (el.target || el.hasAttribute('download')) return;
      if (/^https?:/.test(href)) {
        e.preventDefault();
        return openOutside(href);
      }
      if (href.startsWith('/') && !href.startsWith('//')) {
        e.preventDefault();
        return go(href);
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router, launchHref]);
  return null;
}

/* ---------- shared site parts ---------- */
const PRODUCTS = [
  {
    title: 'Care',
    items: [
      {
        name: 'SaveBytes Health',
        line: 'Patient records, prescriptions and bills for clinics',
        href: '/health',
        icon: 'heart',
        mark: 'health',
      },
    ],
  },
  { title: 'Money', items: [] },
  { title: 'People', items: [] },
];
const SiteLogo = () => h(S.MarkLogo, { name: 'SaveBytes', href: '/' });

/* How much this page loaded, read from the browser. Left out when the browser doesn't say. */
function pageWeightKB() {
  try {
    const all = performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource'));
    const bytes = all.reduce((t, e) => t + (e.encodedBodySize || e.transferSize || 0), 0);
    return bytes > 0 ? Math.round(bytes / 1024) : 0;
  } catch (err) {
    return 0;
  }
}

/* Footer: the design system's dark band with the mark, five columns and the big wordmark.
   Links that leave the site end in ↗. */
const out = (label) => label + ' \u2197';
const FOOT_COLUMNS = [
  {
    title: 'Products',
    links: [
      { label: 'SaveBytes Health', href: '/health' },
      { label: 'Pricing', href: '/health/pricing' },
      { label: 'Launches', href: '/launches' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: out('Email'), href: 'mailto:' + EMAIL },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Writing', href: '/writing' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
  {
    title: 'Social',
    links: [
      { label: out('WhatsApp'), href: WHATSAPP },
      { label: out('LinkedIn'), href: 'https://www.linkedin.com/in/ankit-singh-72b744225/' },
      { label: out('Instagram'), href: 'https://www.instagram.com/advaiticc' },
      { label: out('X'), href: 'https://x.com/singhankitt_' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
];
function Footer() {
  const [kb, setKb] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setKb(pageWeightKB()), 1200);
    return () => clearTimeout(t);
  }, []);
  return h(S.SiteFooter, { band: true, columns: FOOT_COLUMNS, note: kb ? 'This page weighs ' + kb + ' KB.' : null });
}

/* ---------- pictures: pieces of the real app ----------
   The app is drawn at its own size, scaled to fit the frame, and cut. The edges where the cut falls fade out.
   Never upscaled past its real size; a narrow piece (the phone layout) sits in the middle of its frame. */
function Crop(p) {
  const ref = React.useRef(null);
  const view = p.view || 640;
  const [fit, setFit] = useState({ k: 0.5, ox: 0 });
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth || view;
      const k = Math.min(p.max || 1, w / view);
      setFit({ k, ox: p.center ? Math.max(0, (w - view * k) / 2) : 0 });
    };
    measure();
    if (!('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);
  return h(
    'div',
    { ref, className: 'pg-crop' + (p.className ? ' ' + p.className : ''), 'aria-hidden': 'true', inert: '' },
    h(
      'div',
      {
        className: 'pg-crop__app',
        'data-flavour': 'clinic',
        style: {
          width: (p.width || 1040) + 'px',
          '--k': fit.k,
          '--ox': fit.ox + 'px',
          '--cx': (p.x || 0) + 'px',
          '--cy': (p.y || 0) + 'px',
        },
      },
      p.children,
    ),
  );
}

/* The SaveBytes mark as a single-colour line drawing, for launch art and the letter on Launches */
let lineSeq = 0;
function MarkLine(p) {
  const [id] = useState(() => 'sbl' + ++lineSeq);
  return h(
    'svg',
    {
      viewBox: '-2 -2 52 52',
      width: p.size || 64,
      height: p.size || 64,
      className: 'pg-markline',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    h('defs', null, h('clipPath', { id }, h('rect', { width: 48, height: 48, rx: 16 }))),
    h('rect', { width: 48, height: 48, rx: 16 }),
    h('path', { d: 'M34 -8C34 24 14 24 14 56', clipPath: 'url(#' + id + ')' }),
  );
}

/* Covers for writing: one line drawing for each piece, in the brand colour only */
function Cover(p) {
  /* A cover uploaded in the admin is shown as it is; the drawings are for the pieces written before uploads. */
  if (p.image)
    return h('img', {
      className: 'pg-cover pg-cover--photo',
      src: p.image.url,
      alt: p.alt ? p.image.alt : '',
      loading: p.eager ? undefined : 'lazy',
      decoding: 'async',
    });
  const ticks = (x0, x1, y, step, len) => {
    const d = [];
    for (let x = x0; x <= x1; x += step) d.push('M' + x + ' ' + y + 'v' + len);
    return d.join('');
  };
  const art = {
    'the-detail-inside-the-line': [
      h('path', { key: 1, d: 'M28 120H292' }),
      h('path', { key: 2, className: 'is-faint', d: ticks(36, 284, 120, 16, -8) }),
      h('circle', { key: 3, cx: 196, cy: 96, r: 46 }),
      h('path', { key: 4, d: 'M229 129l26 26' }),
      h('path', { key: 5, d: 'M156 108H236' }),
      h('path', { key: 6, className: 'is-faint', d: ticks(162, 230, 108, 6, -12) }),
    ],
    'one-record-three-specialties': [
      h('path', { key: 1, d: 'M28 50C116 50 132 96 200 96M28 96H200M28 142C116 142 132 96 200 96' }),
      h('rect', { key: 2, x: 212, y: 62, width: 64, height: 68, rx: 10 }),
      h('path', { key: 3, className: 'is-faint', d: 'M226 80H262M226 94H262M226 108H250' }),
    ],
    'why-fhir-and-medplum': [
      h('rect', { key: 1, x: 40, y: 70, width: 56, height: 40, rx: 8 }),
      h('rect', { key: 2, x: 132, y: 70, width: 56, height: 40, rx: 8 }),
      h('rect', { key: 3, x: 224, y: 70, width: 56, height: 40, rx: 8 }),
      h('path', { key: 4, d: 'M96 90H132M188 90H224' }),
      h('path', { key: 5, className: 'is-faint', d: 'M68 70V40H252V70M68 110V140H252V110' }),
    ],
    'quiet-software': [0, 1, 2, 3, 4].map((i) =>
      h('path', {
        key: i,
        className: i ? 'is-faint' : '',
        d:
          'M28 ' +
          (60 + i * 18) +
          ' C88 ' +
          (60 + i * 18 - (14 - i * 3)) +
          ' 132 ' +
          (60 + i * 18 + (14 - i * 3)) +
          ' 192 ' +
          (60 + i * 18) +
          ' S 262 ' +
          (60 + i * 18 - (8 - i * 2)) +
          ' 292 ' +
          (60 + i * 18),
      }),
    ),
    'the-3-minute-opd': [
      h('circle', { key: 1, cx: 160, cy: 90, r: 60 }),
      h('path', {
        key: 2,
        className: 'is-faint',
        d: Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return (
            'M' +
            (160 + 52 * Math.sin(a)).toFixed(1) +
            ' ' +
            (90 - 52 * Math.cos(a)).toFixed(1) +
            'L' +
            (160 + 58 * Math.sin(a)).toFixed(1) +
            ' ' +
            (90 - 58 * Math.cos(a)).toFixed(1)
          );
        }).join(''),
      }),
      h('path', { key: 3, d: 'M160 90V48M160 90L178 98' }),
      h('path', { key: 4, className: 'is-bold', d: 'M160 22A68 68 0 0 1 181 25.2' }),
    ],
    launch: [
      h('circle', { key: 1, className: 'is-faint', cx: 160, cy: 90, r: 58 }),
      h('circle', { key: 2, className: 'is-faint', cx: 160, cy: 90, r: 82 }),
      h(
        'g',
        { key: 3, transform: 'translate(136 66)' },
        h('rect', { width: 48, height: 48, rx: 16 }),
        h('path', { d: 'M34 0C34 24 14 24 14 48' }),
      ),
    ],
  };
  return h(
    'svg',
    {
      viewBox: '0 0 320 180',
      className: 'pg-cover',
      preserveAspectRatio: 'xMidYMid meet',
      'aria-hidden': 'true',
      focusable: 'false',
    },
    art[p.name] || art.launch,
  );
}

/* ---------- layout helpers ---------- */
/* A section: a full-width hairline above it, a heading with a statement and a support line, then its content. */
const chapter = (title, soft, ...kids) =>
  h('section', { className: 'pg-section' }, wrap(h(S.ChapterHeading, { title, soft }, ...kids)));
/* A list section (Specifications, Questions): a one- or two-word label and no support line. */
const listSection = (label, opts, ...kids) =>
  h(
    'section',
    { className: 'pg-section' + (opts.beside ? ' pg-section--beside' : ''), id: opts.id },
    wrap(
      h(
        'div',
        { className: 'pg-list' },
        h('h2', { className: 'pg-label' }, label),
        h('div', { className: 'pg-list__body' }, ...kids),
      ),
    ),
  );
const more = (label, href) => h('a', { className: 'sb-link pg-more', href }, label + ' \u2192');

/* Content hero (Writing, Changelog, and the plain pages): one big word, then tabs and a search box. No buttons, no picture. */
function ContentHero(p) {
  return h(
    'section',
    { className: 'pg-chero' },
    wrap(
      h('h1', { className: 'pg-chero__title' }, p.title),
      p.sub ? h('p', { className: 'pg-chero__sub' }, p.sub) : null,
      p.lead ? h('p', { className: 'pg-chero__lead' }, p.lead) : null,
      p.meta ? h('p', { className: 'pg-chero__meta' }, p.meta) : null,
      p.tabs
        ? h(
            'div',
            { className: 'pg-chero__bar' },
            h(S.Segmented, {
              label: p.tabsLabel || 'Show',
              name: p.name,
              value: p.tab,
              onChange: p.onTab,
              options: p.tabs,
            }),
            h(
              'div',
              { className: 'pg-chero__search' },
              h(S.Field, {
                label: 'Search',
                icon: 'search',
                value: p.query,
                onChange: p.onQuery,
                placeholder: p.searchHint,
              }),
            ),
          )
        : null,
    ),
  );
}

/* Light or dark. Both icons are in the page and the stylesheet shows the right one, so it is correct before React starts. */
function ThemeButton() {
  const dark = React.useSyncExternalStore(subscribeTheme, () => currentTheme() === 'dark', () => false);
  const icon = (name, ...kids) =>
    h(
      'svg',
      {
        className: 'pg-theme__' + name, viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false',
      },
      ...kids,
    );
  return h(
    'button',
    {
      type: 'button', className: 'sb-iconbtn pg-theme', role: 'switch', 'aria-checked': dark ? 'true' : 'false',
      'aria-label': 'Dark mode', title: dark ? 'Switch to light mode' : 'Switch to dark mode',
      onClick: () => chooseTheme(currentTheme() === 'dark' ? 'light' : 'dark'),
    },
    icon('moon', h('path', { d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' })),
    icon(
      'sun',
      h('circle', { cx: 12, cy: 12, r: 4 }),
      h('path', { d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41' }),
    ),
  );
}

function Shell(p) {
  const news = useLatest();
  return h(
    'div',
    { className: 'sb-root sb-site sb-stage pg', 'data-flavour': 'consumer' },
    p.announce && news.launch ? h(S.AnnouncementBar, { href: news.launch.href, text: news.launch.title }) : null,
    h(S.SiteHeader, {
      logo: h(SiteLogo),
      tools: h(ThemeButton),
      products: PRODUCTS,
      latest: news.launch ? { text: news.launch.title, href: news.launch.href } : undefined,
      links: [
        { label: 'Writing', href: '/writing' },
        { label: 'Changelog', href: '/changelog' },
        { label: 'About', href: '/about' },
      ],
    }),
    h('main', { id: 'main' }, p.children),
    h(Footer),
  );
}
const closing = (extra) =>
  h(
    S.ClosingBlock,
    Object.assign(
      { title: 'Ready to run on SaveBytes?', soft: 'Talk to the team on WhatsApp.', secondary: HOW },
      extra,
    ),
  );

/* Hero typing: only the last few words of a hero headline type themselves, once, after the hero has risen in.
   Two or three words at most, so the typed part never runs past one line. Opacity only; the whole line is laid out
   from the start, so nothing moves while it types. Reduced motion and cheap phones see the finished line. */
/* The design system's SignalHero and ProductHero now type the last word or two themselves. */
function TypeEnd(p) {
  return p.children;
}

const AUTHOR = 'SaveBytes';
/* Writing tabs. Each article's tab is its Section, chosen in the admin; launches sit under Launches. */
const TABS = [
  { value: 'all', label: 'All' },
  { value: 'health', label: 'Health' },
  { value: 'platform', label: 'Platform' },
  { value: 'launches', label: 'Launches' },
  { value: 'team', label: 'From the team' },
];
const TAB_LABEL = { health: 'Health', platform: 'Platform', launches: 'Launches', team: 'From the team' };
/* Every card on Writing: the articles, newest first, then the launches. */
function usePosts() {
  const { posts, launches } = useSite();
  return posts
    .map((a) => ({
      key: a.slug,
      cover: a.slug,
      image: a.cover,
      title: a.title,
      summary: a.summary,
      date: a.date,
      dateLabel: dateLabel(a.date),
      href: '/writing/' + a.slug,
      kind: a.section || 'team',
    }))
    .concat(
      launches.map((l) => ({
        key: 'launch-' + l.slug,
        cover: 'launch',
        title: l.title.replace(/\.$/, ''),
        summary: l.data.line,
        date: l.date,
        dateLabel: dateLabel(l.date),
        href: '/launches/' + l.slug,
        kind: 'launches',
      })),
    );
}
/* The contact form opens WhatsApp, as in the design, and also keeps a copy in the Platform admin's Enquiries,
   so a message is not lost when WhatsApp does not open. */
function saveEnquiry(f) {
  const endpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
  if (!endpoint) return;
  const body = {
    name: f.name.trim(),
    clinic: f.org.trim(),
    role: f.role,
    city: f.city.trim(),
    reach: f.reach.trim(),
    message: f.msg.trim(),
    source: 'Contact page',
  };
  fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {});
}

/* Post card: cover drawing, title, a short summary, then who wrote it and when */
function PostCard(p) {
  return h(
    'a',
    { className: 'pg-post', href: p.href },
    h('span', { className: 'pg-post__cover' }, h(Cover, { name: p.cover, image: p.image })),
    h(
      'span',
      { className: 'pg-post__body' },
      h('h3', { className: 'pg-post__title' }, p.title),
      h('span', { className: 'pg-post__sum' }, p.summary),
      h(
        'span',
        { className: 'pg-post__meta' },
        h('span', null, AUTHOR),
        p.date ? h('time', { dateTime: p.date }, p.dateLabel) : h('span', null, p.dateLabel),
      ),
    ),
  );
}
const posts = (list) =>
  h(
    S.CardGrid,
    null,
    list.map((x) => h(PostCard, Object.assign({ key: x.key }, x))),
  );

const DAY_PAIRS = [
  {
    icon: 'file',
    title: 'One record. It opens where you left it.',
    body: "In place of writing the same patient's history, again.",
  },
  {
    icon: 'pill',
    title: 'A signed prescription, before they stand up.',
    body: 'In place of the pad, the stamp and the photocopy.',
  },
  {
    icon: 'users',
    title: 'One queue, on every screen in the clinic.',
    body: 'In place of only the front desk knowing who is next.',
  },
  {
    icon: 'receipt',
    title: 'Bills and receipts, already totalled.',
    body: "In place of adding up the day's bills at closing time.",
  },
];
const HONEST = [
  {
    icon: 'info',
    title: 'We say what is ready',
    body: 'Pilot means ready to try, before a week of real use confirms it. Draft means built, but not yet signed off by a doctor.',
  },
  {
    icon: 'lock',
    title: 'Your data stays yours',
    body: "Each clinic's records are kept apart, and only the people you allow can see them.",
  },
  {
    icon: 'file',
    title: 'No lock-in',
    body: 'Records are kept in FHIR, the open health record standard, and you can export all of them.',
  },
  {
    icon: 'stethoscope',
    title: 'Doctors decide',
    body: 'The software suggests and keeps track. Every clinical decision stays with the doctor.',
  },
];
const WRITING_TITLE = ['Notes on how we build.', 'Essays on technology, strategy and building SaveBytes.'];

/* ---------- pages ---------- */
export function Home() {
  const news = useLatest();
  const POSTS = usePosts();
  return h(
    Shell,
    { announce: true },
    h(
      TypeEnd,
      { words: 2, after: 900 },
      h(S.SignalHero, {
        title: 'We build the systems businesses run on.',
        typed: 'businesses run on.',
        lead: 'Fast, reliable products where your data stays yours. Our first is SaveBytes Health, for clinics.',
        secondary: HOW,
        news: news.launch ? { tag: 'New', text: news.launch.short, href: news.launch.href } : undefined,
        core: h(S.Mark, { size: 56 }),
      }),
    ),
    chapter(
      'Start with how the work runs.',
      'We study real workdays and find where the time goes.',
      h(S.SpecGrid, { items: DAY_PAIRS }),
    ),
    chapter(
      'Build one focused system for it.',
      'Each product does one job well, starting with clinics.',
      h(
        S.CardGrid,
        null,
        h(S.ProductCard, {
          name: 'SaveBytes Health',
          group: 'Care',
          icon: 'heart',
          mark: 'health',
          line: 'Patient records, prescriptions and bills for clinics with 2 to 5 doctors.',
          href: '/health',
        }),
        h(S.ProductCard, { group: 'Money', icon: 'wallet' }),
        h(S.ProductCard, { group: 'People', icon: 'users' }),
      ),
    ),
    chapter('Stay honest about what is ready.', 'And about who owns the data.', h(S.SpecGrid, { items: HONEST })),
    chapter(WRITING_TITLE[0], WRITING_TITLE[1], posts(POSTS.slice(0, 3)), more('All writing', '/writing')),
    closing(),
  );
}

const SOON = [
  ['Automatic reminders', 'clock', "Reminders sent from the clinic's own WhatsApp number, without pressing send."],
  ['Patient app', 'phone', "Prescriptions, reports and visits, on the patient's phone."],
  ['ABDM', 'link', "Connection to India's national digital health records."],
  ['Laboratory', 'flask', 'Lab orders and reports inside the record.'],
  ['Pharmacy', 'pill', 'Dispensing linked to the prescription.'],
];
export function Products() {
  return h(
    Shell,
    null,
    h(
      TypeEnd,
      { words: 2, after: 900 },
      h(S.SignalHero, {
        title: 'One focused system for each line of work.',
        lead: 'Every SaveBytes product is named for the work it does. We add a product only when it is ready to be used every day.',
        secondary: HOW,
        core: h(S.Mark, { size: 56 }),
      }),
    ),
    chapter(
      'Care starts with SaveBytes Health.',
      'Software for clinics and the people in them.',
      h(
        S.CardGrid,
        null,
        h(S.ProductCard, {
          name: 'SaveBytes Health',
          group: 'Care',
          icon: 'heart',
          mark: 'health',
          line: 'Patient records, prescriptions and bills for clinics with 2 to 5 doctors.',
          href: '/health',
        }),
      ),
    ),
    chapter(
      'Planned for SaveBytes Health.',
      'Built in the order clinics ask for them. No dates set.',
      h(
        S.CardGrid,
        null,
        SOON.map(([name, icon, line]) =>
          h(S.ProductCard, { key: name, name, group: 'Care', status: 'soon', icon, line }),
        ),
      ),
    ),
    closing(),
  );
}

/* The clinic app as it is in the SaveBytes Health code (read 18 Dec 2026): the tabs Today, Appointments, Patients,
   Collections and To do; Today at the desk with the arrival box, Still to arrive, Ready to pay and In the clinic;
   the consultation in the order of the visit. Sample names only. */
const APP_NAV = [
  { id: 'today', label: 'Today', icon: 'home' },
  { id: 'appointments', label: 'Appointments', icon: 'calendar' },
  { id: 'patients', label: 'Patients', icon: 'users' },
  { id: 'billing', label: 'Collections', icon: 'rupee' },
  { id: 'todo', label: 'To do', icon: 'listChecks' },
];
const APP_CLINIC = { name: 'Sample Family Clinic', color: 'var(--color-brand)' };
const APP_USER = { name: 'Dr Asha Rao', role: 'Doctor' };
const APP_DESK = { name: 'Kavya Desai', role: 'Reception' };
const appShell = (current, user, extra, ...kids) =>
  h(
    S.AppShell,
    Object.assign(
      {
        nav: APP_NAV,
        clinic: APP_CLINIC,
        user,
        current,
        notifications: 1,
        topActions: h(S.Button, { size: 'sm', variant: 'secondary', icon: 'userPlus' }, 'Register patient'),
      },
      extra,
    ),
    ...kids,
  );
const qrow = (lead, name, meta, end) =>
  h(
    'div',
    { className: 'sb-qrow sb-qrow--time' },
    h('span', { className: 'sb-qrow__token' }, lead),
    h('div', null, h('div', { className: 'sb-qrow__name' }, name), h('div', { className: 'sb-qrow__meta' }, meta)),
    h('div', { className: 'sb-qrow__end' }, end),
  );
const block = (title, n, kids) =>
  h(
    'section',
    { className: 'pg-app__block' },
    h('h2', { className: 'sb-h4' }, title, ' ', h('span', { className: 'sb-count' }, n)),
    kids,
  );

function DeskToday(p) {
  const [doc, setDoc] = useState('all');
  return appShell(
    'today',
    APP_DESK,
    { height: p.height },
    h(
      'div',
      { className: 'sb-page pg-app' },
      h(
        'div',
        { className: 'sb-page__head' },
        h(
          'div',
          null,
          h('h1', { className: 'sb-page__title' }, 'Today'),
          h('div', { className: 'sb-sec', style: { fontSize: 14 } }, 'Thu 17 Dec, 10:12 am · 5 to come, 2 done'),
        ),
        h(S.Button, { variant: 'secondary', icon: 'calendar' }, 'Book appointment'),
      ),
      h(S.ChipGroup, {
        label: 'Doctor',
        multiple: false,
        value: doc,
        onChange: (v) => setDoc(v || 'all'),
        options: [
          { value: 'all', label: 'All doctors' },
          { value: 'a', label: 'Dr Asha Rao' },
          { value: 'v', label: 'Dr Vikram Menon' },
          { value: 'p', label: 'Dr Priya Kulkarni' },
        ],
      }),
      h(S.Field, {
        label: 'Who has come in',
        icon: 'search',
        placeholder: 'Mobile number or name',
        help: 'Mobile number, name or patient number.',
      }),
      h(
        'div',
        { className: 'sb-today' },
        block(
          'Still to arrive',
          5,
          h(
            'div',
            { className: 'sb-queue' },
            qrow(
              '10:30 am',
              'Gauri Sane',
              'Second opinion on wheeze · Dr Asha Rao · Booked online',
              h(S.Button, { size: 'sm' }, 'Check in'),
            ),
            qrow(
              '10:45 am',
              'Hridaan Mane',
              '3 y 5 m · Male · Cough and cold · Dr Asha Rao',
              h(S.Button, { size: 'sm', variant: 'secondary' }, 'Check in'),
            ),
            qrow(
              '11:00 am',
              'Vedika Agarwal',
              '9 y · Female · Follow-up · Dr Vikram Menon',
              h(S.Button, { size: 'sm', variant: 'secondary' }, 'Check in'),
            ),
            qrow(
              '11:15 am',
              'Prisha Agarwal',
              'Dental treatment · Dr Priya Kulkarni · Chair 1',
              h(S.Button, { size: 'sm', variant: 'secondary' }, 'Check in'),
            ),
          ),
        ),
        h(
          'div',
          { className: 'pg-app__side' },
          block(
            'Ready to pay',
            1,
            h(
              'div',
              { className: 'sb-queue' },
              qrow(
                'T2',
                'Rohan Joshi',
                'Consultation · Dr Vikram Menon',
                h(S.Button, { size: 'sm', variant: 'secondary', icon: 'receipt' }, 'Open bill'),
              ),
            ),
          ),
          block(
            'In the clinic',
            3,
            h(
              'div',
              { className: 'sb-queue' },
              qrow(
                'T5',
                'Meera Iyer',
                'With the doctor · Dr Asha Rao',
                h(S.StatusBadge, { status: 'in-consult', label: 'With the doctor' }),
              ),
              qrow(
                'T6',
                'Arjun Nair',
                'Ready for the doctor · Dr Asha Rao',
                h(S.StatusBadge, { status: 'checked-in', label: 'Vitals done' }),
              ),
              qrow(
                'T7',
                'Sana Khan',
                'Waiting for vitals · Dr Vikram Menon',
                h(S.StatusBadge, { status: 'waiting', label: 'Waiting' }),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

/* The Health page's hero: one visit note, close up and tilted, with the nurse and the doctor writing in it at the
   same time. It plays over and over while it is on screen. With reduced motion, Data Saver or a cheap phone the
   finished note is simply there. Each line below is [starts at ms, who, text]; the names are samples. */
const LIVE_LINES = {
  pulse: [1400, 'nurse', '96 a minute'],
  spo2: [3600, 'nurse', '98%'],
  diagnosis: [900, 'doctor', 'Acute tonsillitis. No allergies on record.'],
  medicine: [5000, 'doctor', 'Paracetamol 650 mg, three times a day, after food'],
};
const LIVE_WHO = { nurse: 'Nurse Priya', doctor: 'Dr Asha' };
const LIVE_KEY = 75; // ms for one letter
const LIVE_LOOP = 14000;
const liveEnd = (k) => LIVE_LINES[k][0] + LIVE_LINES[k][2].length * LIVE_KEY;
/* Whose caret is where: each person's caret waits at the end of their last line until they start the next. */
const liveAt = (who, ms) =>
  Object.keys(LIVE_LINES)
    .filter((k) => LIVE_LINES[k][1] === who && ms >= LIVE_LINES[k][0] - 500)
    .sort((a, b) => LIVE_LINES[b][0] - LIVE_LINES[a][0])[0];
function LiveVisit() {
  const ref = React.useRef(null);
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (still() || lowEnd()) return setMs(LIVE_LOOP - 1000);
    let timer = 0,
      from = performance.now(),
      gone = 0;
    const tick = () => {
      setMs((gone + performance.now() - from) % LIVE_LOOP);
    };
    const run = (on) => {
      if (on && !timer) {
        from = performance.now();
        timer = setInterval(tick, LIVE_KEY);
      } else if (!on && timer) {
        gone += performance.now() - from;
        clearInterval(timer);
        timer = 0;
      }
    };
    const io = new IntersectionObserver((es) => run(es[es.length - 1].isIntersecting));
    io.observe(ref.current);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, []);
  const type = (k) => {
    const [at, who, text] = LIVE_LINES[k];
    const n = Math.max(0, Math.min(text.length, Math.floor((ms - at) / LIVE_KEY)));
    const here = liveAt(who, ms) === k;
    return h(
      'span',
      { className: 'pg-live__typed pg-live__typed--' + who },
      h('span', { className: n ? 'pg-live__ink' : undefined }, text.slice(0, n)),
      here ? h('span', { className: 'pg-live__caret' + (ms > liveEnd(k) + 1500 ? ' is-idle' : '') }, h('b', null, LIVE_WHO[who])) : null,
    );
  };
  const row = (a, b, note, flag) =>
    h('div', { className: 'pg-live__row' }, h('span', null, a), h('span', { className: flag ? 'pg-live__flag' : undefined }, b), h('span', null, note));
  const med = (name, dose, when) => h('div', { className: 'pg-live__med' }, h('b', null, name), h('span', null, dose), h('i', null, when));
  return h(
    'div',
    { ref, className: 'pg-live' + (ms > LIVE_LOOP - 700 || ms < 300 ? ' is-turning' : '') },
    h(
      'div',
      { className: 'pg-live__page' },
      h('div', { className: 'pg-live__who' }, h('b', null, 'Meera Iyer'), h('span', null, '34 y, Female'), h('span', null, 'Token 8'), h('span', { className: 'pg-live__stage' }, 'In consultation')),
      h('p', null, 'Fever for 3 days, worse at night, with a sore throat. Took paracetamol twice at home.', h('br'), 'No cough, no rash. Eating less than usual, drinking well.'),
      h(
        'div',
        { className: 'pg-live__table' },
        h('div', { className: 'pg-live__row pg-live__row--head' }, h('span', null, 'Vitals'), h('span', null, 'Today'), h('span', null, 'Last visit')),
        row('Temperature', '100.8 °F', '98.4 °F', true),
        row('Pulse', type('pulse'), '78 a minute'),
        row('SpO2', type('spo2'), '99%'),
        row('Blood pressure', '128/84', '122/80'),
      ),
      h('h4', null, 'Diagnosis'),
      h('p', { className: 'pg-live__line' }, type('diagnosis')),
      h('h4', null, 'Prescription'),
      h('p', { className: 'pg-live__line' }, type('medicine')),
      h(
        'div',
        { className: 'pg-live__rx' },
        med('Amoxicillin 500 mg', '1 capsule', 'three times a day, after food, 5 days'),
        med('Salt water gargle', '1 glass', 'morning and night, 5 days'),
      ),
    ),
  );
}

function Consultation(p) {
  const [complaints, setComplaints] = useState(['Fever', 'Sore throat']);
  const [exam, setExam] = useState({ throat: 'abnormal', chest: 'normal', abdomen: 'not' });
  const ex = (k, name, more) =>
    h(
      S.ExamRow,
      Object.assign({ name, state: exam[k], onChange: (v) => setExam(Object.assign({}, exam, { [k]: v })) }, more),
    );
  const part = (title, kids, action) =>
    h(
      'section',
      { className: 'sb-section' },
      h('div', { className: 'sb-section__head' }, h('h3', { className: 'sb-h4' }, title), action || null),
      kids,
    );
  return appShell(
    'today',
    APP_USER,
    { height: p.height, ground: true },
    h(
      'div',
      { className: 'sb-record__sticky' },
      h(S.PatientHeader, {
        name: 'Meera Iyer',
        age: '34 y',
        sex: 'Female',
        mrn: 'SB-000871',
        mobile: '+91 98200 41187',
        allergyState: 'none',
        stage: 'in-consult',
        vitals: [
          { k: 'BP', v: '128/84', unit: 'mmHg' },
          { k: 'Pulse', v: '96', unit: '/min' },
          { k: 'Temp', v: '100.8', unit: '°F', flag: 'high' },
          { k: 'SpO2', v: '98', unit: '%' },
          { k: 'Wt', v: '61', unit: 'kg' },
        ],
      }),
    ),
    h(
      'div',
      { className: 'sb-page__head pg-app__visit' },
      h('h1', { className: 'sb-page__title' }, 'Consultation'),
      h(S.Button, { variant: 'secondary' }, 'Open chart'),
    ),
    h(
      'div',
      { className: 'sb-consult' },
      h(
        'div',
        { className: 'sb-consult__grid' },
        h(
          'div',
          { className: 'sb-col' },
          part('Complaint and findings', [
            h(S.ChipGroup, {
              key: 'c',
              label: 'Complaint',
              value: complaints,
              onChange: setComplaints,
              options: ['Fever', 'Cough', 'Cold', 'Body ache', 'Headache', 'Sore throat', 'Loose motions', 'Vomiting'],
            }),
            h(S.WrittenLine, {
              key: 'h',
              label: 'History',
              text: 'Fever for 3 days, worse at night. Took paracetamol twice.',
            }),
            h(
              'div',
              { key: 'e' },
              ex('throat', 'Throat', { note: 'Tonsils enlarged, no pus' }),
              ex('chest', 'Chest', { normalText: 'Clear on both sides' }),
              ex('abdomen', 'Abdomen'),
            ),
          ]),
        ),
        h(
          'div',
          { className: 'sb-col' },
          part('Diagnosis', h(S.WrittenLine, { label: 'Diagnosis', text: 'Acute tonsillitis' })),
          part(
            'Prescription',
            h(
              'div',
              null,
              h(S.MedicineLine, {
                name: 'Paracetamol',
                strength: '650 mg',
                form: 'Tablet',
                parts: { dose: '1 tablet', frequency: 'Three times a day', timing: 'After food', duration: '3 days' },
                onEdit() {},
              }),
              h(S.MedicineLine, {
                name: 'Amoxicillin',
                strength: '500 mg',
                form: 'Capsule',
                parts: { dose: '1 capsule', frequency: 'Three times a day', timing: 'After food', duration: '5 days' },
                onEdit() {},
              }),
            ),
            h(S.TextButton, { icon: 'plus' }, 'Add a medicine'),
          ),
          part('Tests advised', h(S.WrittenLine, { label: 'Tests advised', text: 'CBC' })),
          part(
            'Advice and follow-up',
            h(S.WrittenLine, {
              label: 'Advice',
              text: 'Warm fluids and rest. Come back in 5 days if the fever stays.',
            }),
          ),
        ),
      ),
    ),
    h(S.SignBar, {
      checks: [
        { label: 'Visit notes', ok: true },
        { label: 'Diagnosis', ok: true },
        { label: 'Prescription', ok: true },
        { label: 'Advice', ok: true },
      ],
      primaryLabel: 'Sign the visit',
      onSign() {},
      onNext() {},
    }),
  );
}
const I = (name, size) => h(S.Icon, { name, size: size || 14, strokeWidth: 2 });

/* The three specialty pictures, redrawn from the SaveBytes Health app's own screens (savebytes/savebytes-health):
   the dental chart's tooth drawings, the growth chart's WHO lines and the specialty forms. Sample names only. */

/* Dental: the app's tooth chart. Each tooth is drawn as the app draws it, the side view (root and crown) with the
   biting view split into five surfaces. Cropped to the patient's left side, as a dentist sees one half at a time. */
const TOOTH = {
  incisor: {
    o: 'M20 3C16 8 14 22 14.5 33C11.5 40 11 51 13 56.5Q20 59.5 27 56.5C29 51 28.5 40 25.5 33C26 22 24 8 20 3Z',
    c: 'M14.5 33C11.5 40 11 51 13 56.5Q20 59.5 27 56.5C29 51 28.5 40 25.5 33Q20 36.5 14.5 33Z',
    k: ['M20 10L20 32'],
    t: [6, 9, 28, 22, 9, 12, 18, 16, 4],
  },
  canine: {
    o: 'M20 2C16 8 14 22 14 33C11 40 11 49 14 54Q17 57.5 20 59Q23 57.5 26 54C29 49 29 40 26 33C26 22 24 8 20 2Z',
    c: 'M14 33C11 40 11 49 14 54Q17 57.5 20 59Q23 57.5 26 54C29 49 29 40 26 33Q20 37 14 33Z',
    k: ['M20 9L20 32'],
    t: [8, 5, 24, 30, 11, 15, 15, 10, 10],
  },
  premolar: {
    o: 'M20 4C16.5 9 14.5 22 14 33C10.5 39 10 50 12.5 55Q16 58.5 20 55.5Q24 58.5 27.5 55C30 50 29.5 39 26 33C25.5 22 23.5 9 20 4Z',
    c: 'M14 33C10.5 39 10 50 12.5 55Q16 58.5 20 55.5Q24 58.5 27.5 55C30 50 29.5 39 26 33Q20 36.5 14 33Z',
    k: ['M20 11L20 32'],
    t: [6, 4, 28, 32, 13, 14, 14, 12, 12],
  },
  upperMolar: {
    o: 'M9 34C7 26 8 12 11 5C14 10 15 20 16.5 27C18 22 19 20 20 20C21 20 22 22 23.5 27C25 20 26 10 29 5C32 12 33 26 31 34C34.5 40 35 50 32.5 55Q28.5 58.5 24.5 55.5Q20 58.5 15.5 55.5Q11.5 58.5 7.5 55C5 50 5.5 40 9 34Z',
    c: 'M9 34C5.5 40 5 50 7.5 55Q11.5 58.5 15.5 55.5Q20 58.5 24.5 55.5Q28.5 58.5 32.5 55C35 50 34.5 40 31 34Q20 38 9 34Z',
    k: ['M11.5 11L13 32', 'M28.5 11L27 32'],
    t: [3, 3, 34, 34, 10, 13, 13, 14, 14],
  },
  lowerMolar: {
    o: 'M9 34C7.5 24 9 10 12.5 4C16 10 17.5 22 18 29Q20 26.5 22 29C22.5 22 24 10 27.5 4C31 10 32.5 24 31 34C34.5 40 35 50 32.5 55Q28.5 58.5 24.5 55.5Q20 58.5 15.5 55.5Q11.5 58.5 7.5 55C5 50 5.5 40 9 34Z',
    c: 'M9 34C5.5 40 5 50 7.5 55Q11.5 58.5 15.5 55.5Q20 58.5 24.5 55.5Q28.5 58.5 32.5 55C35 50 34.5 40 31 34Q20 38 9 34Z',
    k: ['M13 10L13.5 32', 'M27 10L26.5 32'],
    t: [3, 3, 34, 34, 10, 13, 13, 14, 14],
  },
};
/* What is charted on this sample patient's left side. Surfaces: o biting, m towards the middle, d away, b cheek, l tongue. */
const CHARTED = {
  24: { surf: { o: 'caries' } },
  25: { whole: ['crown', 'canal'] },
  26: { surf: { o: 'caries', m: 'caries' } },
  27: { surf: { o: 'filling', d: 'filling' } },
  28: { whole: ['missing'] },
};
let toothSeq = 0;
function ToothDrawing({ n }) {
  const pos = n % 10,
    lower = Math.floor(n / 10) >= 3;
  const kind =
    pos <= 2 ? 'incisor' : pos === 3 ? 'canine' : pos <= 5 ? 'premolar' : lower ? 'lowerMolar' : 'upperMolar';
  const s = TOOTH[kind];
  const widen = kind === 'incisor' ? (lower ? 0.82 : pos === 1 ? 1.16 : 0.94) : pos === 8 ? 0.9 : 1;
  const c = CHARTED[n] || {},
    whole = c.whole || [],
    surf = c.surf || {};
  const missing = whole.includes('missing'),
    crowned = whole.includes('crown') && !missing;
  const [x, y, w, ht, r, ix, iy, iw, ih] = s.t;
  const x2 = x + w,
    y2 = y + ht,
    a2 = ix + iw,
    b2 = iy + ih;
  /* left on screen is towards the middle of the mouth on the patient's left side; the cheek is up for upper teeth */
  const slot = { centre: 'o', left: 'm', right: 'd', top: lower ? 'l' : 'b', bottom: lower ? 'b' : 'l' };
  const zones = {
    top: `${x},${y} ${x2},${y} ${a2},${iy} ${ix},${iy}`,
    bottom: `${x},${y2} ${x2},${y2} ${a2},${b2} ${ix},${b2}`,
    left: `${x},${y} ${ix},${iy} ${ix},${b2} ${x},${y2}`,
    right: `${x2},${y} ${a2},${iy} ${a2},${b2} ${x2},${y2}`,
    centre: `${ix},${iy} ${a2},${iy} ${a2},${b2} ${ix},${b2}`,
  };
  const side = h(
    'g',
    { transform: lower ? 'translate(0 104) scale(1 -1)' : undefined },
    h(
      'g',
      { transform: `translate(20 60) scale(${widen} 1) translate(-20 -60)` },
      h('path', { d: s.o, className: 'pg-tc__root' }),
      h('path', { d: s.c, className: 'pg-tc__cap' + (crowned ? ' is-crown' : '') }),
      whole.includes('canal') && !missing ? s.k.map((d) => h('path', { key: d, d, className: 'pg-tc__canal' })) : null,
    ),
    missing ? h('path', { d: 'M8 14 32 54M32 14 8 54', className: 'pg-tc__cross' }) : null,
  );
  const clip = 'pg-tc-clip-' + n + '-' + ++toothSeq;
  const top = h(
    'g',
    { transform: lower ? undefined : 'translate(0 64)' },
    h(
      'g',
      { transform: `translate(20 20) scale(${widen} 1) translate(-20 -20)` },
      h('clipPath', { id: clip }, h('rect', { x, y, width: w, height: ht, rx: r })),
      missing
        ? null
        : h(
            'g',
            { clipPath: `url(#${clip})` },
            Object.keys(zones).map((k) =>
              h('polygon', {
                key: k,
                points: zones[k],
                className: 'pg-tc__surf' + (surf[slot[k]] ? ' is-' + surf[slot[k]] : ''),
              }),
            ),
          ),
      h('rect', { x, y, width: w, height: ht, rx: r, className: 'pg-tc__rim' + (crowned ? ' is-crown' : '') }),
    ),
  );
  return h(
    'svg',
    { viewBox: '0 0 40 104', className: 'pg-tc__glyph' + (missing ? ' is-missing' : ''), 'aria-hidden': 'true' },
    side,
    top,
  );
}
function DentalArt() {
  const row = (nums, arch) =>
    h(
      'div',
      { className: 'pg-tc__row', 'data-arch': arch },
      nums.map((n) =>
        h(
          'div',
          { key: n, className: 'pg-tc__tooth' + (n === 26 ? ' is-on' : '') },
          h(ToothDrawing, { n }),
          h('span', { className: 'pg-tc__n' }, n),
        ),
      ),
    );
  const key = (label, el) => h('li', null, el, label);
  return spec(
    h(
      'div',
      { className: 'pg-sp__panel pg-tc' },
      h(
        'div',
        { className: 'pg-tc__head' },
        h('span', { className: 'pg-tc__title' }, 'Tooth chart'),
        h(
          'span',
          { className: 'pg-sp__chips' },
          h('span', { className: 'is-on' }, 'Adult teeth'),
          h('span', null, 'Mixed'),
          h('span', null, 'Child teeth'),
        ),
      ),
      h(
        'svg',
        { width: 0, height: 0, className: 'pg-tc__defs', 'aria-hidden': 'true' },
        h(
          'defs',
          null,
          h(
            'pattern',
            { id: 'pg-tc-hatch', width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
            h('rect', { width: 4, height: 4, className: 'pg-tc__hatchbg' }),
            h('rect', { width: 2, height: 4, className: 'pg-tc__hatchfg' }),
          ),
        ),
      ),
      h(
        'div',
        { className: 'pg-tc__chart' },
        h('div', { className: 'pg-tc__label' }, 'Upper left'),
        row([21, 22, 23, 24, 25, 26, 27, 28], 'upper'),
      ),
      h(
        'ul',
        { className: 'pg-tc__key' },
        key('Caries', h('i', { className: 'pg-tc__sw is-caries' })),
        key('Filling', h('i', { className: 'pg-tc__sw is-filling' })),
        key('Crown', h('i', { className: 'pg-tc__sw is-crown' })),
        key('Missing', h('i', { className: 'pg-tc__sw is-missing' })),
      ),
    ),
    h(
      'div',
      { className: 'sb-piccard__float pg-sp__float pg-sp__float--br pg-sp__float--wide', style: { '--d': '120ms' } },
      h('div', { className: 'pg-sp__ftitle' }, h('span', { className: 'pg-sp__tag' }, '26'), 'Root canal treatment'),
      h('div', { className: 'pg-sp__fmeta' }, 'Next sitting: Cleaning and shaping'),
      h('div', { className: 'pg-sp__steps pg-sp__steps--4' }, h('i', { className: 'is-on' }), h('i'), h('i'), h('i')),
    ),
    h(
      'div',
      { className: 'sb-piccard__float pg-sp__float pg-sp__float--bl', style: { '--d': '220ms' } },
      h('span', { className: 'pg-sp__ok' }, I('check', 12)),
      'Consent recorded, signed',
    ),
  );
}

/* Child care: the app's growth chart. WHO weight for age for a girl, with the median and the 2 and 3 SD lines and
   the bands between them, the child's own readings in the brand colour, and the doses due now. */
function ChildArt() {
  const WHO = {
    /* girls, weight for age, birth to 12 months: -3, -2, median, +2, +3 SD (kg) */
    '-3': [2.0, 2.7, 3.4, 4.0, 4.4, 4.8, 5.1, 5.3, 5.6, 5.8, 5.9, 6.1, 6.3],
    '-2': [2.4, 3.2, 3.9, 4.5, 5.0, 5.4, 5.7, 6.0, 6.3, 6.5, 6.7, 6.9, 7.0],
    0: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9],
    2: [4.2, 5.5, 6.6, 7.5, 8.2, 8.8, 9.3, 9.8, 10.2, 10.5, 10.9, 11.2, 11.5],
    3: [4.8, 6.2, 7.5, 8.5, 9.3, 10.0, 10.6, 11.1, 11.6, 12.0, 12.4, 12.8, 13.1],
  };
  const L = 26,
    R = 274,
    T = 8,
    B = 104,
    X = (m) => L + ((R - L) * m) / 12,
    Y = (kg) => B - ((B - T) * (kg - 2)) / 12;
  const path = (z) => 'M' + WHO[z].map((v, m) => X(m).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' L');
  const band = (a, b) =>
    path(a) +
    ' L' +
    WHO[b]
      .map((v, m) => X(m).toFixed(1) + ' ' + Y(v).toFixed(1))
      .reverse()
      .join(' L') +
    ' Z';
  const kid = [
    [0, 3.1],
    [1.5, 4.6],
    [3.5, 6.0],
    [6, 7.2],
    [9, 8.1],
  ];
  const last = kid[kid.length - 1];
  return spec(
    h(
      'div',
      { className: 'pg-sp__panel pg-gc' },
      h(
        'div',
        { className: 'pg-gc__meta' },
        h('span', null, h('b', null, 'Weight for age (kg)'), ' Latest: ', h('strong', null, '8.1 kg'), ' at 9 months'),
        h(
          'span',
          { className: 'pg-gc__legend' },
          h('i', { className: 'pg-gc__dotkey' }),
          'Child',
          h('i', { className: 'pg-gc__linekey' }),
          'WHO median / \u00b1SD',
        ),
      ),
      h(
        'svg',
        { viewBox: '0 0 316 120', className: 'pg-sp__svg' },
        h('path', { d: band('-3', '3'), className: 'pg-gc__outer' }),
        h('path', { d: band('-2', '2'), className: 'pg-gc__inner' }),
        [4, 6, 8, 10, 12].map((kg) =>
          h(
            'g',
            { key: kg },
            h('line', { x1: L, x2: R, y1: Y(kg), y2: Y(kg), className: 'pg-gc__grid' }),
            h('text', { x: L - 6, y: Y(kg) + 3, textAnchor: 'end', className: 'pg-gc__tick' }, kg),
          ),
        ),
        [3, 6, 9].map((m) => h('line', { key: m, x1: X(m), x2: X(m), y1: T, y2: B, className: 'pg-gc__vgrid' })),
        ['-3', '-2', '0', '2', '3'].map((z) =>
          h('path', {
            key: z,
            d: path(z),
            className: 'pg-gc__z pg-gc__z--' + (z === '0' ? 'm' : Math.abs(+z) === 2 ? '2' : '3'),
          }),
        ),
        [
          ['3', '+3 SD'],
          ['2', '+2 SD'],
          ['0', 'median'],
          ['-2', '\u22122 SD'],
          ['-3', '\u22123 SD'],
        ].map(([z, t]) =>
          h(
            'text',
            {
              key: z,
              x: R + 4,
              y: Y(WHO[z][12]) + 3 + (z === '-3' ? 3 : z === '-2' ? -2 : 0),
              className: 'pg-gc__zl' + (z === '0' ? ' is-m' : ''),
            },
            t,
          ),
        ),
        h('path', {
          d: 'M' + kid.map(([m, v]) => X(m).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' L'),
          className: 'pg-gc__kid',
        }),
        h('circle', { cx: X(last[0]), cy: Y(last[1]), r: 9, className: 'pg-gc__halo' }),
        kid.map(([m, v], i) =>
          h('circle', { key: i, cx: X(m), cy: Y(v), r: i === kid.length - 1 ? 5 : 4, className: 'pg-gc__pt' }),
        ),
        h('text', { x: X(last[0]), y: Y(last[1]) - 12, textAnchor: 'middle', className: 'pg-gc__val' }, '8.1'),
        [
          [0, 'Birth'],
          [3, '3 m'],
          [6, '6 m'],
          [9, '9 m'],
          [12, '1 y'],
        ].map(([m, t]) =>
          h('text', { key: t, x: X(m), y: 117, textAnchor: m === 0 ? 'start' : 'middle', className: 'pg-gc__tick' }, t),
        ),
      ),
    ),
    h(
      'div',
      { className: 'sb-piccard__float pg-sp__float pg-sp__float--br pg-sp__float--wide', style: { '--d': '120ms' } },
      h('div', { className: 'pg-sp__ftitle' }, I('calendar', 13), 'Due now'),
      h(
        'div',
        { className: 'pg-sp__dose is-due' },
        h('span', { className: 'pg-sp__box' }),
        h('span', null, 'MMR, dose 1'),
        h('small', null, 'Due 17 Dec'),
      ),
    ),
    h(
      'div',
      { className: 'sb-piccard__float pg-sp__float pg-sp__float--bl', style: { '--d': '220ms' } },
      h('span', { className: 'pg-sp__badge is-ok' }, '21 given'),
      h('span', { className: 'pg-sp__badge is-due' }, '1 due now'),
    ),
  );
}

/* General medicine: the app's Fever visit form. The forms sit in tabs; answers are chips, examination is normal or
   not for each part, and the prescription goes out as a PDF on WhatsApp. */
function GeneralArt() {
  const chips = (on, all) =>
    h(
      'span',
      { className: 'pg-sp__chips' },
      all.map((c) => h('span', { key: c, className: on.includes(c) ? 'is-on' : undefined }, c)),
    );
  const q = (label, kids) => h('div', { className: 'pg-fm__q' }, h('span', { className: 'pg-fm__label' }, label), kids);
  const exam = (part, state) =>
    h(
      'div',
      { className: 'pg-fm__exam' },
      h('span', null, part),
      h(
        'span',
        { className: 'pg-fm__seg' },
        h('span', { className: state === 'normal' ? 'is-on' : undefined }, 'Normal'),
        h('span', { className: state === 'abnormal' ? 'is-on is-warn' : undefined }, 'Abnormal'),
      ),
    );
  return spec(
    h(
      'div',
      { className: 'pg-sp__panel pg-fm' },
      h(
        'div',
        { className: 'pg-gc__tabs' },
        h('span', null, 'General check-up'),
        h('span', { className: 'is-on' }, 'Fever visit'),
        h('span', null, 'Follow-up visit'),
      ),
      h('div', { className: 'pg-fm__sec' }, 'History'),
      q('Also has', chips(['Body ache', 'Headache'], ['Chills', 'Cough', 'Body ache', 'Headache'])),
      h('div', { className: 'pg-fm__sec' }, 'Examination', h('span', { className: 'pg-fm__btn' }, 'All normal')),
      exam('Throat', 'abnormal'),
    ),
    h(
      'div',
      { className: 'sb-piccard__float pg-sp__float pg-sp__float--br pg-sp__float--wide', style: { '--d': '120ms' } },
      h(
        'div',
        { className: 'pg-sp__rx' },
        h('span', { className: 'pg-sp__rxmark' }, 'Rx'),
        h(
          'span',
          null,
          h('b', null, 'Paracetamol 650 mg'),
          h('small', null, '1 tablet three times a day, after food, 3 days'),
        ),
      ),
      h('div', { className: 'pg-sp__sent' }, I('message', 12), 'PDF ready to send on WhatsApp'),
    ),
  );
}
/* Each specialty picture: a page of the clinic app, cut from the screen, with one or two notes resting on it. */
/* A specialty picture: the app's own panel at the top of the card, the notes in a row along the bottom edge, so
   no note sits on the drawing. Fills the card's picture area by itself. */
const spec = (panel, ...floats) =>
  h('div', { className: 'pg-spec' }, panel, h('div', { className: 'pg-spec__notes' }, ...floats));
const pic = (kind, panel, ...floats) => {
  const page = {
    note: [APP_USER, 'Visit note', 'Meera Iyer · Written by hand'],
  }[kind];
  return h(
    'div',
    { className: 'pg-pic' },
    h(
      Crop,
      { view: 600, width: 1040 },
      appShell(
        'patients',
        page[0],
        { height: 600 },
        h(
          'div',
          { className: 'sb-page pg-app' },
          h(
            'div',
            { className: 'sb-page__head' },
            h(
              'div',
              null,
              h('h1', { className: 'sb-page__title' }, page[1]),
              h('div', { className: 'sb-sec' }, page[2]),
            ),
          ),
          h('div', { className: 'pg-inapp' }, panel),
        ),
      ),
    ),
    ...floats,
  );
};

/* The phone layout of the same app (the app's own layout below 640px), with the clinic switcher open */
function PhoneArt() {
  return h(
    'div',
    { className: 'pg-pic' },
    h(
      Crop,
      { view: 390, width: 390, center: true },
      appShell(
        'today',
        APP_DESK,
        { height: 640 },
        h(
          'div',
          { className: 'sb-page pg-app' },
          h(
            'div',
            { className: 'sb-page__head' },
            h(
              'div',
              null,
              h('h1', { className: 'sb-page__title' }, 'Today'),
              h('div', { className: 'sb-sec' }, 'Thu 17 Dec · 5 to come'),
            ),
          ),
          h(
            'div',
            { className: 'sb-queue' },
            qrow('10:30 am', 'Gauri Sane', 'Dr Asha Rao · Booked online', h(S.Button, { size: 'sm' }, 'Check in')),
            qrow(
              '10:45 am',
              'Hridaan Mane',
              'Dr Asha Rao · Cough and cold',
              h(S.Button, { size: 'sm', variant: 'secondary' }, 'Check in'),
            ),
            qrow(
              '11:00 am',
              'Vedika Agarwal',
              'Dr Vikram Menon · Follow-up',
              h(S.Button, { size: 'sm', variant: 'secondary' }, 'Check in'),
            ),
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'sb-piccard__float pg-sp__float pg-sp__float--br pg-sp__float--wide', style: { '--d': '120ms' } },
      h('div', { className: 'pg-sp__ftitle' }, I('home', 13), 'Switch clinic'),
      h(
        'div',
        { className: 'pg-sp__dose' },
        h('span', { className: 'pg-sp__ok' }, I('check', 11)),
        h('span', null, 'Sample Family Clinic'),
        h('small', null, 'Open'),
      ),
      h(
        'div',
        { className: 'pg-sp__dose' },
        h('span', { className: 'pg-sp__due' }),
        h('span', null, 'Sample Dental Clinic'),
        h('small', null, ''),
      ),
    ),
  );
}
function TabletArt() {
  return pic(
    'note',
    h(
      'div',
      { className: 'pg-sp__panel' },
      h(
        'div',
        { className: 'pg-sp__bar' },
        h('span', null, 'Written by hand'),
        h('span', { className: 'pg-sp__pill' }, 'Pen'),
      ),
      h(
        'svg',
        { viewBox: '0 0 300 130', className: 'pg-art-svg pg-ink' },
        h('path', {
          d: 'M10 24 c10 -10 18 8 28 -2 s14 -10 22 2 s16 6 24 -4 s12 -8 20 2 s14 4 22 -6 M128 22 c8 -6 14 6 22 -2 s12 -6 18 2 s10 4 18 -4',
        }),
        h('path', { d: 'M10 60 c8 -8 16 6 24 -2 s12 -10 20 2 s14 6 22 -4 s14 -6 20 4 s12 2 18 -6 s10 -6 16 2' }),
        h('path', { d: 'M10 96 c10 -8 16 8 26 -2 s12 -8 18 2 M70 92 c6 -6 12 6 18 -2 s10 -6 16 2 s12 6 20 -4' }),
        h('path', { className: 'pg-ink__tick', d: 'M210 92 l10 10 l22 -26' }),
      ),
    ),
    h(
      'div',
      { className: 'sb-piccard__float pg-sp__float pg-sp__float--br', style: { '--d': '120ms' } },
      h('div', { className: 'pg-sp__ftitle' }, I('file', 13), 'Saved as PDF'),
      h('div', { className: 'pg-sp__fmeta' }, 'Added to the visit'),
    ),
  );
}

/* How it works: the prescription on the clinic's letterhead, and the bill at the desk. Sample details only. */
function RxPiece(p) {
  return appShell(
    'today',
    APP_USER,
    { height: p.height },
    h(
      'div',
      { className: 'sb-page pg-app' },
      h(
        'div',
        { className: 'sb-page__head' },
        h(
          'div',
          null,
          h('h1', { className: 'sb-page__title' }, 'Prescription'),
          h('div', { className: 'sb-sec' }, 'Meera Iyer · Signed at 10:24 am'),
        ),
        h(
          'div',
          { className: 'pg-app__acts' },
          h(S.Button, { variant: 'secondary', icon: 'printer' }, 'Print'),
          h(S.Button, { icon: 'message' }, 'Send on WhatsApp'),
        ),
      ),
      h(S.Letterhead, {
        kind: 'prescription',
        size: 'A5',
        clinic: { name: 'Sample Family Clinic', address: 'Navi Mumbai, Maharashtra' },
        doctor: 'Dr Asha Rao',
        qualification: 'MBBS',
        patient: { name: 'Meera Iyer', age: '34 y', sex: 'Female', mrn: 'SB-000871' },
        date: '17 Dec 2026',
        lines: [
          'Paracetamol 650 mg tablet. 1 tablet three times a day, after food, for 3 days.',
          'Amoxicillin 500 mg capsule. 1 capsule three times a day, after food, for 5 days.',
          'Tests: CBC',
          'Come back in 5 days if the fever stays.',
        ],
      }),
    ),
  );
}
function BillPiece(p) {
  const [pay, setPay] = useState('upi');
  const [paper, setPaper] = useState('80mm');
  const line = (what, amt) =>
    h('div', { className: 'pg-bill__row' }, h('span', null, what), h('span', { className: 'pg-mono' }, amt));
  return appShell(
    'billing',
    APP_DESK,
    { height: p.height },
    h(
      'div',
      { className: 'sb-page pg-app' },
      h(
        'div',
        { className: 'sb-page__head' },
        h(
          'div',
          null,
          h('h1', { className: 'sb-page__title' }, 'Bill'),
          h('div', { className: 'sb-sec' }, 'Rohan Joshi · Token T2 · Dr Vikram Menon'),
        ),
      ),
      h(
        'section',
        { className: 'pg-app__block pg-bill' },
        line('Consultation', '\u20b9500'),
        line('Dressing', '\u20b9150'),
        h(
          'div',
          { className: 'pg-bill__row pg-bill__total' },
          h('span', null, 'Total'),
          h('span', { className: 'pg-mono' }, '\u20b9650'),
        ),
      ),
      h(
        'div',
        { className: 'pg-app__block' },
        h('span', { className: 'sb-label' }, 'Paid by'),
        h(S.Segmented, {
          label: 'Paid by',
          name: 'pay',
          value: pay,
          onChange: setPay,
          options: [
            { value: 'cash', label: 'Cash' },
            { value: 'upi', label: 'UPI' },
            { value: 'card', label: 'Card' },
          ],
        }),
      ),
      h(
        'div',
        { className: 'pg-app__block' },
        h('span', { className: 'sb-label' }, 'Receipt'),
        h(S.Segmented, {
          label: 'Receipt',
          name: 'paper',
          value: paper,
          onChange: setPaper,
          options: [
            { value: 'a4', label: 'A4' },
            { value: '80mm', label: '80mm' },
          ],
        }),
      ),
      h(
        'div',
        { className: 'pg-app__acts' },
        h(S.Button, { icon: 'receipt' }, 'Take payment'),
        h(S.Button, { variant: 'secondary', icon: 'printer' }, 'Print receipt'),
      ),
    ),
  );
}

/* How it works: numbered steps on the left; the picture on the right changes with the step. */
const STEPS = [
  {
    title: 'Check in at the desk',
    body: 'One live queue for the desk, the nurse and the doctor.',
    pic: () => h(Crop, { view: 900, width: 1100 }, h(DeskToday, { height: 620 })),
  },
  {
    title: 'See the whole visit',
    body: 'Complaint, findings, diagnosis and tests on one record. Visits are signed when they are done.',
    pic: () => h(Crop, { view: 900, width: 1100 }, h(Consultation, { height: 620 })),
  },
  {
    title: 'Send the prescription',
    body: 'Saved sets and favourites, a warning when a medicine matches an allergy, and a PDF on your letterhead to send on WhatsApp or SMS.',
    pic: () => h(Crop, { view: 900, width: 1100 }, h(RxPiece, { height: 620 })),
  },
  {
    title: 'Take the payment',
    body: 'Fees added at check-in, several ways to pay, A4 or 80mm receipts, GST documents and exports for your CA.',
    pic: () => h(Crop, { view: 900, width: 1100 }, h(BillPiece, { height: 620 })),
  },
];
function StepList(p) {
  const [at, setAt] = useState(0);
  const step = p.steps[at];
  return h(
    'div',
    { className: 'pg-steps' },
    h(
      'ol',
      { className: 'pg-steps__list' },
      p.steps.map((s, i) =>
        h(
          'li',
          { key: s.title },
          h(
            'button',
            {
              type: 'button',
              className: 'pg-step' + (i === at ? ' is-on' : ''),
              'aria-pressed': i === at ? 'true' : 'false',
              onClick: () => setAt(i),
            },
            h('span', { className: 'pg-step__n', 'aria-hidden': 'true' }, i + 1),
            h(
              'span',
              { className: 'pg-step__text' },
              h('span', { className: 'pg-step__title' }, s.title),
              h('span', { className: 'pg-step__body' }, s.body),
            ),
          ),
        ),
      ),
    ),
    h(
      'div',
      {
        className: 'pg-steps__pic',
        role: 'img',
        'aria-label': 'The clinic app: ' + step.title.toLowerCase() + ', with sample names',
      },
      h('div', { key: at, className: 'pg-steps__frame' }, step.pic()),
    ),
  );
}

const SPECS = [
  {
    icon: 'shield',
    title: 'Access by role',
    body: "The server decides who sees what. Doctors don't see billing unless you allow it.",
  },
  {
    icon: 'lock',
    title: 'Signed visits are locked',
    body: 'A correction goes in as a dated note, so the record shows what changed.',
  },
  { icon: 'folder', title: 'Each clinic kept apart', body: "One clinic's records are never mixed with another's." },
  { icon: 'file', title: 'Export in FHIR', body: 'Take every record with you, in the open health record standard.' },
  {
    icon: 'search',
    title: 'Search in Hindi',
    body: 'Find patients by name in Hindi, with duplicate checks and family links.',
  },
  { icon: 'user', title: 'Two-step sign-in', body: 'Two-step sign-in for staff, and an activity log of who did what.' },
  {
    icon: 'calendar',
    title: 'Booking and day end',
    body: 'Online booking for patients, and a cash count at the end of the day.',
  },
  { icon: 'printer', title: 'Your letterhead', body: 'Referral letters, and your letterhead on every PDF.' },
];
const PILOT_NOTE =
  'Pilot means ready to try, before a week of real use confirms it. Draft means built, but not yet signed off by a doctor.';

/* There is no separate pricing page: /health/pricing is the Health page, opened at its pricing section. */
export function Health(p) {
  const news = useLatest();
  const POSTS = usePosts();
  useEffect(() => {
    if (!p.atPricing) return;
    const t = document.getElementById('pricing');
    if (t && t.scrollIntoView) t.scrollIntoView({ block: 'start' });
  }, [p.atPricing]);
  return h(
    Shell,
    null,
    h(
      TypeEnd,
      { words: 1, after: 600 },
      h(S.ProductHero, {
        name: 'SaveBytes Health',
        mark: 'health',
        line: 'Patient records for clinics with 2 to 5 doctors, in one place.',
        typed: false,
        scene: h(LiveVisit),
      }),
    ),
    chapter(
      'Specialties available today.',
      'Each with the forms its doctors use. More to come.',
      h(
        S.CardGrid,
        null,
        h(S.PictureCard, {
          title: 'Dental',
          status: 'pilot',
          art: h(DentalArt),
          body: 'Tooth chart, treatment plans, root canals, lab work, and consent in English, Hindi or Marathi.',
        }),
        h(S.PictureCard, {
          title: 'Child care',
          status: 'draft',
          art: h(ChildArt),
          body: 'WHO growth curves, vaccines and a list of doses due.',
        }),
        h(S.PictureCard, {
          title: 'General medicine',
          status: 'draft',
          art: h(GeneralArt),
          body: 'Forms for fever, cough and breathing, stomach, check-ups, follow-ups and preventive visits.',
        }),
      ),
      h('p', { className: 'pg-note pg-after' }, PILOT_NOTE),
    ),
    chapter(
      'Made for how you work.',
      'On a phone, or with a pen on a tablet.',
      h(
        S.CardGrid,
        null,
        h(S.PictureCard, {
          title: 'A phone app',
          art: h(PhoneArt),
          body: 'Switch between clinics in a tap. Android and iPhone listings are coming soon.',
        }),
        h(S.PictureCard, {
          title: 'Handwriting on a tablet',
          art: h(TabletArt),
          body: 'Write the way you always have. The page is saved to the visit as a PDF.',
        }),
      ),
    ),
    h(
      'section',
      { className: 'pg-section', id: 'how' },
      wrap(
        h(
          S.ChapterHeading,
          { title: 'The whole visit, on one record.', soft: 'The desk, nurse and doctor share one page.' },
          h(StepList, { steps: STEPS }),
          h('p', { className: 'pg-note pg-after' }, 'Screens on this page show sample clinic and patient names.'),
        ),
      ),
    ),
    listSection('Specifications', { beside: true }, h(S.SpecGrid, { items: SPECS })),
    h(PricingBlock, { plans: p.plans }),
    chapter(WRITING_TITLE[0], WRITING_TITLE[1], posts(POSTS.slice(0, 3)), more('All writing', '/writing')),
    closing({
      title: 'Run a clinic and want to try it?',
      soft: 'Ask for a founding place, or just say hello on WhatsApp.',
    }),
  );
}

const PERIODS = [
  { value: '1', label: 'Monthly' },
  { value: '3', label: '3 months' },
  { value: '6', label: '6 months' },
  { value: '12', label: '12 months, 2 months free' },
];
/* The plans as the pricing block shows them, from the Platform API (CORE-15): the price a month, the total billed
   for the term, and each extra location. Founding is shown on its own, below. */
const planRows = (plans) =>
  plans
    .filter((x) => x.id !== 'founding')
    .map((x) => ({
      name: x.name,
      for: x.tagline,
      msgs: num(x.messagesPerMonth) + ' a month',
      store: num(x.storageGb) + ' GB',
      price: Object.fromEntries(
        PERIODS.map(({ value: n }) => [
          n,
          [
            num(x.prices['m' + n]),
            n === '1' ? '' : num(n === '12' ? x.prices.year : x.prices['m' + n] * Number(n)),
            x.extraLocation ? num(x.extraLocation['m' + n]) : '',
          ],
        ]),
      ),
    }));
const FAQ = [
  [
    'Who owns our records?',
    'You do. You can export every record and file at any time, in an open format, and take it with you.',
  ],
  [
    'We work on paper today. Is it hard to start?',
    'No. We set up your clinic, your fees and your staff with you, and stay close for the first weeks.',
  ],
  ['Do we need new computers?', 'No. It runs in the browser on the computers, tablets and phones you already have.'],
  [
    'Do you charge per doctor?',
    'No. Add as many doctors and staff as you need. You pay for each clinic location, and every specialty is included.',
  ],
  [
    'What are the WhatsApp messages for?',
    'Booking confirmations, reminders, and prescription and bill links, sent automatically from SaveBytes with your clinic\u2019s name. If they run out, automatic messages pause until your next billing date, or you can buy a pack. Sending from your own WhatsApp by hand is always free.',
  ],
  ['Can we change plans?', 'Yes. Move up any time. Moving down takes effect when your current term ends.'],
  [
    'What if we stop?',
    'Monthly plans stop at the end of the month. Your records stay ready to export for 60 days after you leave.',
  ],
  [
    'Is GST included?',
    'SaveBytes is not registered under GST, so no GST is charged. If that changes, we will tell you before your next term. A term you have already paid for never changes.',
  ],
  ['How do we pay?', 'By UPI or bank transfer, against an invoice we send you.'],
];
const tick = (text) => h('li', null, h(S.Icon, { name: 'check', size: 16 }), h('span', null, text));
const row = (term, value) => h('div', null, h('dt', null, term), h('dd', null, value));

/* Pricing sits on the Health page itself */
/* Every plan includes, grouped as spec items */
const INCLUDE_SPECS = [
  { icon: 'users', title: 'Unlimited doctors and staff', body: 'With a role for each person on the team.' },
  { icon: 'stethoscope', title: 'Every specialty', body: 'Dental, child care and general medicine today.' },
  { icon: 'phone', title: 'Phone app and handwriting', body: 'Use a phone, or write by hand on a tablet.' },
  { icon: 'message', title: 'Prescriptions on WhatsApp', body: 'Send each prescription to the patient on WhatsApp.' },
  { icon: 'receipt', title: 'Bills, GST and booking', body: 'Bills and GST documents, and online booking.' },
  { icon: 'file', title: 'Export and setup help', body: 'Export everything, with help to get started.' },
];

/* Pricing sits on the Health page itself: a label heading, the plans, what every plan includes, the founding offer, then questions. */
function PricingBlock(props) {
  const PLANS = planRows(props.plans || []);
  const F = (props.plans || []).find((x) => x.id === 'founding');
  const [period, setPeriod] = useState('12');
  return h(
    React.Fragment,
    null,
    h(
      'section',
      { id: 'pricing', className: 'pg-section pg-pricing' },
      wrap(
        h('h2', { className: 'pg-label' }, 'Pricing'),
        h(
          'p',
          { className: 'pg-lead' },
          'One price per clinic location, with unlimited doctors and staff. Pay less for 3, 6 or 12 months.',
        ),
        h(
          'div',
          { className: 'pg-billing' },
          h('span', { className: 'sb-label', id: 'billing-label' }, 'Pay for'),
          h(S.Segmented, { label: 'Pay for', name: 'period', value: period, onChange: setPeriod, options: PERIODS }),
        ),
        h(
          'div',
          { className: 'pg-plans' },
          PLANS.map((p) => {
            const [month, total, extra] = p.price[period];
            return h(
              'article',
              { key: p.name, className: 'pg-plan' },
              h('h3', null, p.name),
              h('p', { className: 'pg-plan__for' }, p.for),
              h(
                'div',
                { className: 'pg-price' },
                h('b', null, '\u20b9' + month),
                h(
                  'span',
                  null,
                  period === '1'
                    ? 'a month for each location, billed monthly'
                    : 'a month for each location, \u20b9' + total + ' billed every ' + period + ' months',
                ),
              ),
              h(
                'dl',
                { className: 'pg-plan__facts' },
                row('WhatsApp messages', p.msgs),
                row('Storage', p.store),
                extra ? row('Each extra location', '\u20b9' + extra + ' a month') : null,
              ),
            );
          }),
        ),
        h(
          'div',
          { className: 'pg-notes' },
          h(
            'p',
            { className: 'pg-note' },
            'Another location of the same clinic costs half the plan price and adds half its messages and storage to your pool.',
          ),
          h(
            'p',
            { className: 'pg-note' },
            'SaveBytes is not registered under GST, so no GST is added to these prices.',
          ),
        ),
        h('h3', { className: 'pg-sublabel' }, 'Every plan includes'),
        h(S.SpecGrid, { items: INCLUDE_SPECS }),
        F ? h('h3', { className: 'pg-sublabel' }, 'Founding clinics') : null,
        F
          ? h(
              'article',
              { className: 'pg-plan pg-founding' },
              h(
                'ul',
                null,
                tick(
                  'For the first 10 clinics: the first month is free, then \u20b9' +
                    num(F.prices.m1) +
                    ' a month for each location for a year, with ' +
                    num(F.messagesPerMonth) +
                    ' WhatsApp messages a month and ' +
                    num(F.storageGb) +
                    ' GB of storage.',
                ),
                tick('After that year you move to the plan you need, at the 12-month price even if you pay monthly.'),
                tick('In return, a short call once a month to tell us what to fix.'),
                F.placesLeft != null
                  ? tick(F.placesLeft + ' founding place' + (F.placesLeft === 1 ? '' : 's') + ' left.')
                  : null,
              ),
              h(
                S.Button,
                {
                  variant: 'primary',
                  icon: 'message',
                  'data-go': WHATSAPP + '?text=' + encodeURIComponent(FOUNDING_TEXT),
                },
                'Message us on WhatsApp',
              ),
            )
          : null,
      ),
    ),
    listSection(
      'Questions',
      { id: 'questions' },
      h(
        'dl',
        { className: 'pg-faq' },
        FAQ.map(([q, a]) => h('div', { key: q }, h('dt', null, q), h('dd', null, a))),
      ),
      h(
        'p',
        { className: 'pg-note pg-after' },
        'Prices may change before general release. Your price holds for the term you paid for.',
      ),
    ),
  );
}

/* ---------- changelog ---------- */
const PRODUCT_LABEL = { health: 'SaveBytes Health' };
/* Pictures drawn for entries written before uploads. An entry with an uploaded picture shows that instead. */
const CHANGE_ART = { 'health-version-1': () => h(Crop, { view: 900, width: 1100 }, h(DeskToday, { height: 620 })) };
export function Changelog(p) {
  const CHANGES = (p.changes || []).map((c) => ({
    id: c.slug,
    product: c.data.product,
    title: c.title,
    date: c.date,
    dateLabel: dateLabel(c.date),
    body: c.data.body,
    image: c.data.image,
    groups: c.data.groups.map((g) => ({ title: g.title, items: g.items.map((x) => [x.area, x.line]) })),
  }));
  const CHANGE_TABS = [{ value: 'all', label: 'All products' }].concat(
    Array.from(new Set(CHANGES.map((c) => c.product))).map((v) => ({ value: v, label: PRODUCT_LABEL[v] || v })),
  );
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const text = (c) =>
    [c.title, c.body]
      .concat(...c.groups.map((g) => g.items.map((x) => x.join(' '))))
      .join(' ')
      .toLowerCase();
  const shown = CHANGES.filter((c) => (tab === 'all' || c.product === tab) && (!query || text(c).includes(query)));
  return h(
    Shell,
    null,
    h(ContentHero, {
      title: 'Changelog',
      tabs: CHANGE_TABS,
      tab,
      onTab: setTab,
      name: 'log-tab',
      tabsLabel: 'Product',
      query: q,
      onQuery: setQ,
      searchHint: 'Search changes',
    }),
    h(
      'section',
      { className: 'pg-section pg-section--first' },
      wrap(
        shown.length
          ? h(
              'ol',
              { className: 'pg-log' },
              shown.map((c) =>
                h(
                  'li',
                  { key: c.id, id: c.id, className: 'pg-log__entry' },
                  h(
                    'div',
                    { className: 'pg-log__date' },
                    h('span', { className: 'pg-log__dot', 'aria-hidden': 'true' }),
                    h('time', { dateTime: c.date }, c.dateLabel),
                  ),
                  h(
                    'article',
                    { className: 'pg-log__body' },
                    h('h2', { className: 'pg-log__title' }, c.title),
                    c.image
                      ? h(
                          'div',
                          { className: 'pg-log__pic' },
                          h('img', {
                            className: 'pg-log__img',
                            src: c.image.url,
                            alt: c.image.alt,
                            loading: 'lazy',
                            decoding: 'async',
                          }),
                        )
                      : CHANGE_ART[c.id]
                        ? h('div', { className: 'pg-log__pic' }, CHANGE_ART[c.id]())
                        : null,
                    c.body ? h('p', null, c.body) : null,
                    c.groups.map((g) =>
                      h(
                        'div',
                        { key: g.title, className: 'pg-log__group' },
                        h('h3', null, g.title),
                        h(
                          'ul',
                          null,
                          g.items.map(([area, line]) =>
                            h(
                              'li',
                              { key: line },
                              h('span', { className: 'pg-log__tag' }, area),
                              h('span', null, line),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            )
          : h(S.EmptyState, { icon: 'search', title: 'No changes match' }, 'Try another word, or show all products.'),
      ),
    ),
    closing(),
  );
}

/* Launches: the letter hero, then one card for each launch */
export function Launches() {
  const { launches } = useSite();
  return h(
    Shell,
    null,
    h(
      'section',
      { className: 'pg-letter' },
      wrap(
        h(
          'div',
          { className: 'pg-letter__in' },
          h(MarkLine, { size: 64 }),
          h('h1', { className: 'pg-letter__title' }, 'Launches'),
          h(
            'div',
            { className: 'pg-letter__text' },
            h(
              'p',
              null,
              'This is where SaveBytes announces new products and major releases. Each launch has its own page, with what it does and who it is for.',
            ),
            h('p', null, 'Smaller improvements are recorded, with their dates, in the changelog.'),
            h('p', { className: 'pg-letter__sign' }, 'SaveBytes'),
          ),
        ),
      ),
    ),
    chapter(
      'Releases to date.',
      'Each launch has its own page, newest first.',
      h(
        S.CardGrid,
        null,
        launches.map((l) =>
          h(S.ProductCard, {
            key: l.slug,
            name: l.title.replace(/\.$/, '').replace(/\s+is ready$/i, ''),
            group: l.data.group,
            icon: l.data.icon,
            line: l.data.line,
            href: '/launches/' + l.slug,
            action: 'Read the launch',
          }),
        ),
      ),
    ),
    closing(),
  );
}

/* One launch: the design system's launch page. Its button goes where the admin says (the action's link). */
export function LaunchView(p) {
  const l = p.launch,
    to = l.data.actionHref;
  return h(
    'div',
    { 'data-action': to, style: { display: 'contents' } },
    h(S.LaunchPage, {
      product: l.data.product,
      title: l.title,
      lead: l.data.lead,
      dateLabel: dateLabel(l.date),
      set: l.data.set,
      action: l.data.action,
      actionIcon: to.startsWith('https://wa.me/') ? 'message' : to.startsWith('mailto:') ? 'mail' : 'arrowRight',
      url: LIVE + '/launches/' + l.slug,
      hubHref: '/launches',
      hubLabel: 'All launches',
    }),
  );
}
/* ---------- writing ---------- */
const slugify = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function Writing() {
  const POSTS = usePosts();
  const { changes } = useSite();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const shown = POSTS.filter(
    (x) => (tab === 'all' || x.kind === tab) && (!query || (x.title + ' ' + x.summary).toLowerCase().includes(query)),
  );
  const older = shown.slice(6);
  return h(
    Shell,
    null,
    h(ContentHero, {
      title: 'Writing',
      tabs: TABS,
      tab,
      onTab: setTab,
      name: 'writing-tab',
      tabsLabel: 'Show',
      query: q,
      onQuery: setQ,
      searchHint: 'Search writing',
    }),
    h(
      'section',
      { className: 'pg-section pg-section--first' },
      wrap(
        shown.length
          ? posts(shown.slice(0, 6))
          : h(S.EmptyState, { icon: 'search', title: 'Nothing matches' }, 'Try another word, or show all writing.'),
      ),
    ),
    chapter(
      'The latest from the changelog.',
      'Every change to SaveBytes Health, dated.',
      h(
        'ol',
        { className: 'sb-news__list' },
        changes
          .slice(0, 3)
          .map((c) => ({ title: c.title, dateLabel: dateLabel(c.date), href: '/changelog#' + c.slug }))
          .map((it) =>
            h(
              'li',
              { key: it.href },
              h(
                'a',
                { className: 'sb-news__item', href: it.href },
                h(
                  'span',
                  { className: 'sb-news__meta' },
                  h('span', null, it.dateLabel),
                  h('span', { className: 'sb-news__kind' }, 'Changelog'),
                ),
                h('span', { className: 'sb-news__title' }, it.title),
              ),
            ),
          ),
      ),
      more('Open the changelog', '/changelog'),
    ),
    older.length
      ? listSection(
          'Archive',
          {},
          h(
            'ol',
            { className: 'sb-news__list' },
            older.map((it) =>
              h(
                'li',
                { key: it.key },
                h(
                  'a',
                  { className: 'sb-news__item', href: it.href },
                  h(
                    'span',
                    { className: 'sb-news__meta' },
                    h('span', null, it.dateLabel),
                    h('span', { className: 'sb-news__kind' }, TAB_LABEL[it.kind]),
                  ),
                  h('span', { className: 'sb-news__title' }, it.title),
                ),
              ),
            ),
          ),
        )
      : null,
    closing(),
  );
}

/* On this page: the page's section headings down the right side. It stays in view while you read,
   and a thin line marks the section you are in. Hidden on narrow screens, where the page reads top to bottom. */
function OnThisPage(p) {
  const items = p.items || [];
  const key = items.map((it) => it.id).join('|');
  const [here, setHere] = useState(items.length ? items[0].id : '');
  useEffect(() => {
    if (!items.length) return undefined;
    const frame = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : (f) => setTimeout(f, 16);
    let queued = false;
    const pick = () => {
      queued = false;
      const doc = document.documentElement;
      const line = (parseFloat(getComputedStyle(doc).scrollPaddingTop) || 64) + 32;
      let cur = items[0].id;
      items.forEach((it) => {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= line) cur = it.id;
      });
      setHere(cur);
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        frame(pick);
      }
    };
    pick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [key]);
  if (!items.length) return null;
  return h(
    'nav',
    { className: 'pg-art__toc pg-toc', 'aria-label': 'On this page' },
    h('span', { className: 'pg-art__tocname' }, 'On this page'),
    h(
      'ol',
      null,
      items.map((it) =>
        h(
          'li',
          { key: it.id },
          h(
            'a',
            {
              href: '#' + it.id,
              'data-in-page': '',
              className: here === it.id ? 'is-here' : undefined,
              'aria-current': here === it.id ? 'location' : undefined,
              onClick: () => setHere(it.id),
            },
            it.label,
          ),
        ),
      ),
    ),
    p.children,
  );
}
const tocLabel = (t) => t.replace(/[.:]$/, '');

/* Article text from the admin: [words](https://...) becomes a link. Links that leave the site end in an arrow. */
const LINK = /\[([^\]\n]+)\]\(((?:https:\/\/|mailto:|\/)[^)\s]*)\)/g;
function inline(text) {
  const parts = [];
  let at = 0,
    m,
    k = 0;
  LINK.lastIndex = 0;
  while ((m = LINK.exec(text))) {
    if (m.index > at) parts.push(text.slice(at, m.index));
    parts.push(h('a', { key: k++, className: 'sb-link', href: m[2] }, m[2].startsWith('https:') ? out(m[1]) : m[1]));
    at = m.index + m[0].length;
  }
  if (at < text.length) parts.push(text.slice(at));
  return parts.length === 1 ? parts[0] : parts;
}
/* A YouTube video loads only when the reader presses play, from youtube-nocookie.com, so the page itself makes
   no request to YouTube and sets no cookie. */
function YouTube(p) {
  const [on, setOn] = useState(false);
  return h(
    'div',
    { className: 'pg-yt' },
    on
      ? h('iframe', {
          src: 'https://www.youtube-nocookie.com/embed/' + p.id + '?autoplay=1&rel=0',
          title: p.title,
          allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
          allowFullScreen: true,
          referrerPolicy: 'strict-origin-when-cross-origin',
        })
      : h(
          'button',
          { type: 'button', className: 'pg-yt__play', onClick: () => setOn(true) },
          h(
            'svg',
            { viewBox: '0 0 48 48', width: 48, height: 48, 'aria-hidden': 'true', focusable: 'false' },
            h('circle', { cx: 24, cy: 24, r: 23 }),
            h('path', { d: 'M20 16v16l13-8z' }),
          ),
          h('span', null, 'Play the video'),
          h('small', null, 'Plays from YouTube'),
        ),
  );
}
/* One block of an article, as the admin's editor makes them. */
function artBlock(b, k) {
  const cap = b.caption ? h('figcaption', null, b.caption) : null;
  if (b.type === 'h') return h('h2', { key: k, id: slugify(b.text) }, b.text);
  if (b.type === 'ol' || b.type === 'ul')
    return h(
      b.type,
      { key: k },
      b.items.map((it, j) =>
        h('li', { key: j }, it.lead ? h('strong', null, it.lead) : null, it.lead ? ' ' : null, inline(it.text)),
      ),
    );
  if (b.type === 'image')
    return h(
      'figure',
      { key: k, className: 'pg-art__fig' },
      h('img', { src: b.url, alt: b.alt, loading: 'lazy', decoding: 'async' }),
      cap,
    );
  if (b.type === 'video')
    return h(
      'figure',
      { key: k, className: 'pg-art__fig' },
      h('video', { src: b.url, poster: b.poster, controls: true, preload: 'none', playsInline: true }),
      cap,
    );
  if (b.type === 'youtube')
    return h(
      'figure',
      { key: k, className: 'pg-art__fig' },
      h(YouTube, { id: b.id, title: b.caption || 'Video' }),
      cap,
    );
  return h('p', { key: k }, inline(b.text));
}

/* One essay: breadcrumb and title in the middle, a wide cover, then one reading column. */
export function Article(p) {
  const a = p.article;
  const { posts } = useSite();
  const i = posts.findIndex((x) => x.slug === a.slug);
  const next = posts[i + 1] || posts[0];
  const [copied, setCopied] = useState('');
  const url = LIVE + '/writing/' + a.slug;
  const copy = () => {
    const done = () => setCopied('Link copied');
    try {
      navigator.clipboard.writeText(url).then(done, () => setCopied('Copy blocked here'));
    } catch (err) {
      setCopied('Copy blocked here');
    }
  };
  const body = a.data.body || [];
  return h(
    Shell,
    null,
    h(
      'article',
      { className: 'pg-art' },
      h(
        'header',
        { className: 'pg-art__head' },
        wrap(
          h(
            'nav',
            { className: 'pg-crumb', 'aria-label': 'Breadcrumb' },
            h('a', { href: '/writing' }, 'Writing'),
            h('span', { 'aria-hidden': 'true' }, '/'),
            h('span', null, TAB_LABEL[a.data.section || 'team']),
          ),
          h('h1', { className: 'pg-art__title' }, a.title),
          h(
            'p',
            { className: 'pg-art__meta' },
            h('span', null, AUTHOR),
            h('time', { dateTime: a.date }, dateLabel(a.date)),
            h('span', null, (a.readMinutes || 1) + ' min read'),
          ),
        ),
      ),
      wrap(
        h(
          'div',
          { className: 'pg-art__cover' },
          h(Cover, { name: a.slug, image: a.data.cover, alt: true, eager: true }),
        ),
      ),
      h(
        'div',
        { className: 'sb-container pg-art__read' },
        h(OnThisPage, {
          items: body.filter((b) => b.type === 'h').map((b) => ({ id: slugify(b.text), label: tocLabel(b.text) })),
        }),
        h(
          'div',
          { className: 'pg-art__col' },
          h('p', { className: 'pg-art__lead' }, a.data.summary),
          h('div', { className: 'pg-art__body' }, body.map(artBlock)),
          h(
            'p',
            { className: 'pg-art__sign' },
            'Thanks for reading. If you run a clinic, we would like to hear from you on ',
            h('a', { className: 'sb-link', href: WHATSAPP }, out('WhatsApp')),
            '.',
          ),
          h(
            'div',
            { className: 'pg-art__share' },
            h(
              S.TextButton,
              { icon: copied === 'Link copied' ? 'check' : 'link', onClick: copy },
              copied || 'Copy link',
            ),
          ),
          next && next.slug !== a.slug
            ? h(
                'a',
                { className: 'pg-art__next', href: '/writing/' + next.slug },
                h('span', { className: 'pg-art__nextlabel' }, 'Read next \u2192'),
                h('span', { className: 'pg-art__nexttitle' }, next.title),
                h('span', { className: 'pg-art__nextsum' }, next.summary),
              )
            : null,
        ),
      ),
    ),
    closing(),
  );
}

/* Privacy and Terms: the live wording, laid out as labelled rows under each heading. */
export function Legal(p) {
  const doc = p.doc;
  if (!doc) return h(NotFound);
  const d = {
    title: doc.title,
    lead: doc.data.lead,
    updated: dateLabel(doc.date),
    sections: doc.data.sections.map((s) => [s.title, s.items.map((it) => [it.term, it.text])]),
  };
  const LINKS = {
    email: h('a', { className: 'sb-link', href: 'mailto:' + EMAIL }, EMAIL),
    whatsapp: h('a', { className: 'sb-link', href: WHATSAPP }, '+91 87892 86009'),
    privacy: h('a', { className: 'sb-link', href: '/privacy' }, 'Privacy Policy'),
    pricing: h('a', { className: 'sb-link', href: '/health/pricing' }, 'pricing page'),
  };
  const fill = (text) =>
    text.split(/(\{\w+\})/).map((part, k) => {
      const m = part.match(/^\{(\w+)\}$/);
      return m && LINKS[m[1]] ? h(React.Fragment, { key: k }, LINKS[m[1]]) : part;
    });
  const other = p.which === 'privacy' ? ['Terms', '/terms'] : ['Privacy Policy', '/privacy'];
  return h(
    Shell,
    null,
    h(ContentHero, {
      title: p.which === 'privacy' ? 'Privacy' : 'Terms',
      sub: d.title,
      lead: d.lead,
      meta: 'Last updated ' + d.updated,
    }),
    h(
      'div',
      { className: 'sb-container pg-legal' },
      h(
        OnThisPage,
        { items: d.sections.map(([t]) => ({ id: slugify(t), label: tocLabel(t) })) },
        h('a', { className: 'pg-legal__other', href: other[1] }, other[0] + ' \u2192'),
      ),
      h(
        'div',
        { className: 'pg-legal__body' },
        d.sections.map(([t, rows]) =>
          h(
            'section',
            { key: t, className: 'pg-legal__sec' },
            h('h2', { id: slugify(t) }, t),
            h(
              'dl',
              null,
              rows.map(([term, def]) => h('div', { key: term }, h('dt', null, term), h('dd', null, fill(def)))),
            ),
          ),
        ),
      ),
    ),
    closing(),
  );
}

export function About() {
  const ABOUT = ABOUT_PARTS();
  return h(
    Shell,
    null,
    h(ContentHero, {
      title: 'About',
      sub: 'How SaveBytes works.',
      lead: 'SaveBytes is a software company in Navi Mumbai. We build focused systems for the everyday work that businesses run on, starting with clinics.',
    }),
    h(
      'div',
      { className: 'sb-container pg-withtoc' },
      h(OnThisPage, { items: ABOUT.map(([t]) => ({ id: slugify(t), label: tocLabel(t) })) }),
      h(
        'div',
        { className: 'pg-withtoc__main' },
        ABOUT.map(([t, soft, body]) =>
          h(
            'section',
            { key: t, id: slugify(t), className: 'pg-tocsec' },
            h(S.ChapterHeading, { title: t, soft }, body),
          ),
        ),
      ),
    ),
    closing(),
  );
}
const ABOUT_PARTS = () => [
  [
    'Where the name comes from.',
    'A college project that became a company.',
    prose(
      "SaveBytes began as the name of a GitHub repository in the founder's first year of engineering college. The name remained when the work became a company.",
    ),
  ],
  [
    'Why clinics come first.',
    'Each step of a visit keeps its own records.',
    prose(
      'A clinic visit moves from the front desk to the nurse, the doctor and the bill, and each step keeps its own records. SaveBytes Health brings the whole visit onto one record. That is why clinics are where we begin.',
    ),
  ],
  [
    'Our principles.',
    'Five commitments behind every product.',
    h(S.SpecGrid, {
      items: [
        {
          icon: 'sparkles',
          title: 'Nothing without purpose',
          body: 'Every screen and every step must earn its place.',
        },
        {
          icon: 'lock',
          title: 'Your data stays yours',
          body: "Each clinic's records are kept apart, and only the people you allow can see them.",
        },
        {
          icon: 'file',
          title: 'No lock-in',
          body: 'Records are kept in FHIR, the open health record standard, and you can export all of them.',
        },
        { icon: 'info', title: 'Honest about readiness', body: 'We state plainly what is ready and what is not.' },
        {
          icon: 'stethoscope',
          title: 'Doctors decide',
          body: 'The software suggests and keeps track. Every clinical decision stays with the doctor.',
        },
      ],
    }),
  ],
  [
    'Small by design.',
    'You deal directly with the person who builds it.',
    prose('SaveBytes is run by its founder. Every message is read and answered by the person who builds the software.'),
  ],
];

const ROLES = ['Doctor', 'Clinic owner', 'Clinic manager', 'Partner', 'Other'];
export function Contact() {
  const [f, setF] = useState({ name: '', org: '', role: 'Doctor', city: '', reach: '', msg: '' });
  const [opened, setOpened] = useState(false);
  const set = (k) => (v) => {
    setOpened(false);
    setF(Object.assign({}, f, { [k]: v }));
  };
  const ready = f.name.trim() && f.reach.trim();
  const send = (e) => {
    e.preventDefault();
    if (!ready) return;
    const lines = [
      "Hi, I'm " +
        f.name.trim() +
        (f.org.trim() ? ' from ' + f.org.trim() : '') +
        ' (' +
        f.role +
        (f.city.trim() ? ', ' + f.city.trim() : '') +
        ').',
      f.msg.trim(),
      'You can reach me at ' + f.reach.trim() + '.',
    ].filter(Boolean);
    openOutside(WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n')));
    setOpened(true);
    saveEnquiry(f);
  };
  return h(
    Shell,
    null,
    h(ContentHero, {
      title: 'Contact',
      sub: 'Get in touch.',
      lead: 'We reply within one working day. WhatsApp is the quickest way to reach us.',
    }),
    h(
      'section',
      { className: 'pg-section pg-section--first' },
      wrap(
        h(
          'div',
          { className: 'pg-contact' },
          h(S.SpecGrid, {
            items: [
              { icon: 'message', title: 'WhatsApp', body: '+91 87892 86009' },
              { icon: 'mail', title: 'Email', body: EMAIL },
              { icon: 'home', title: 'Where we are', body: 'Navi Mumbai, Maharashtra' },
              {
                icon: 'user',
                title: 'Elsewhere',
                body: 'LinkedIn: Ankit Singh. Instagram: @advaiticc. X: @singhankitt_. Portfolio: ankit.savebytes.in',
              },
            ],
          }),
          h(
            'form',
            { className: 'pg-form', onSubmit: send, noValidate: true },
            h(
              'div',
              { className: 'pg-form__row' },
              h(S.Field, { id: 'c-name', label: 'Name', value: f.name, onChange: set('name') }),
              h(S.Field, { id: 'c-org', label: 'Clinic or company (optional)', value: f.org, onChange: set('org') }),
            ),
            h(
              'div',
              { className: 'pg-form__group' },
              h('span', { className: 'sb-label' }, 'Role'),
              h(S.Segmented, {
                label: 'Role',
                name: 'c-role',
                value: f.role,
                onChange: set('role'),
                options: ROLES.map((r) => ({ value: r, label: r })),
              }),
            ),
            h(
              'div',
              { className: 'pg-form__row' },
              h(S.Field, { id: 'c-city', label: 'City (optional)', value: f.city, onChange: set('city') }),
              h(S.Field, {
                id: 'c-reach',
                label: 'Phone or email',
                value: f.reach,
                onChange: set('reach'),
                inputMode: 'email',
              }),
            ),
            h(S.Field, {
              id: 'c-msg',
              label: 'Message (optional)',
              value: f.msg,
              onChange: set('msg'),
              multiline: true,
            }),
            h(
              'div',
              { className: 'pg-form__end' },
              h(
                S.Button,
                { variant: 'secondary', type: 'submit', icon: 'message', disabled: !ready },
                'Write it on WhatsApp',
              ),
              h(
                'p',
                { className: 'pg-note', role: 'status' },
                opened
                  ? 'WhatsApp should have opened with your message. Press send there to reach us.'
                  : ready
                    ? 'Your message opens in WhatsApp, ready for you to send.'
                    : 'Add your name and a phone number or email to continue.',
              ),
            ),
            h('p', { className: 'pg-note' }, 'We use your details only to reply. No newsletters.'),
          ),
        ),
      ),
    ),
    closing(),
  );
}

export function NotFound() {
  return h(
    Shell,
    null,
    section(
      h('h1', { className: 'sb-sr' }, 'Page not found'),
      h(
        'div',
        { style: { paddingBlock: 'calc(var(--space-24) * var(--ui-scale, 1))' } },
        h(
          S.EmptyState,
          {
            icon: 'search',
            title: "This page isn't here",
            action: h(S.Button, { variant: 'secondary', 'data-go': '/' }, 'Go to the home page'),
          },
          'It may have moved. The home page links to everything on the site.',
        ),
      ),
    ),
  );
}
