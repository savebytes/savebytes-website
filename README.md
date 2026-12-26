# SaveBytes website

Marketing site for [savebytes.in](https://savebytes.in). Next.js 14 (App Router), static export, built on the SaveBytes design system exported from Claude Design (`design-ref/`).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
npm run content:save # saves the copy used when the Platform API is down; run after publishing, then commit
npm run typecheck && npm run lint
npm run test:e2e   # needs a build first; set CHROMIUM_PATH if Playwright's browser isn't installed
``` 

Deploy the `out/` folder to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages).

## Configuration

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL, sitemap, Open Graph |
| `NEXT_PUBLIC_FORM_ENDPOINT` | Contact form POST target (Formspree etc.). Unset = opens the visitor's email app |
| `NEXT_PUBLIC_ANALYTICS`, `_SRC`, `_SITE_ID` | `plausible` or `umami`, cookie-free. Unset = off |

Placeholders from the brief (email, phone, privacy retention and analytics wording) are shown in `[brackets]` until filled in `src/config/site.ts` and `src/features/privacy/`.

## Structure

```
app/(marketing)/     routes only: each page.jsx is a few lines
src/config/          site.ts (company facts), routes.ts (THE route registry), features.ts (flags)
src/content/         copy as data (principles, roadmap, health steps, FAQ, queue)
src/features/<page>/ one folder per page view
src/components/      ds/ (design system + inlined icons), layout/, sections/
src/lib/             navigation, forms (provider adapters), analytics (adapter)
src/styles/ds/       design tokens and self-hosted IBM Plex
tests/e2e/           Playwright smoke tests (desktop + mobile)
```

## Adding to the site

- **New page:** add an entry to `src/config/routes.ts`, a view in `src/features/<name>/`, and `app/(marketing)/<name>/page.jsx` with `pageMetadata('<id>')`. Header, footer, sitemap and metadata follow from the registry. Gate unfinished pages with a flag in `src/config/features.ts`.
- **Change copy:** edit `src/content/*.ts` (shared data) or the page view.
- **Blog or docs:** add Markdown/MDX under `src/content/`, a `[slug]` route with `generateStaticParams`, and turn on the `blog` flag.
- **Different form backend or analytics:** add one adapter in `src/lib/forms` or `src/lib/analytics`; no component changes.
- **Server features (API routes, auth, a product app):** remove `output: 'export'` in `next.config.mjs` and add an `(app)` route group.
- **Icons:** `src/components/ds/icons.js` is generated from `lucide-static`; add a name there to use a new icon.

## Design 

Tokens and components come from the Claude Design export; the design guidance in `.claude/skills/impeccable` was applied for the polish pass. Keep colours and spacing on the tokens in `src/styles/ds/tokens`.
