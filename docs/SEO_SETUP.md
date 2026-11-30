# Getting savebytes.in onto Google: step by step

Written 1 Dec 2026. About 30 minutes of work, then Google takes a few days to a few weeks to show the pages.

**The one file you submit is `sitemap.xml`.** The site builds it for you on every `npm run build`
(`out/sitemap.xml`). It lists every page and article, so Google finds new articles on its own after this setup.
You never edit it by hand.

---

## What is already done in the code

| What | Where |
|---|---|
| A title and description written for search on every page | `src/config/routes.ts`, `src/products/index.js`, `src/writing/index.js` |
| One canonical address per page (no duplicate pages) | `metadataFor()` in `src/config/routes.ts` |
| Sitemap with every page and article, articles dated | `app/sitemap.js` → `/sitemap.xml` |
| `robots.txt` that allows everything and points to the sitemap | `app/robots.js` → `/robots.txt` |
| Share card for WhatsApp, LinkedIn and X (1200 x 630) | `public/og.png`, redrawn with `npm run og` |
| Home-screen and logo icon | `public/apple-touch-icon.png` |
| Structured data: company (every page), product with price range (`/health`), plans and FAQ (`/health/pricing`), article (each post) | `app/layout.jsx`, `src/views/Product.jsx`, `src/views/Pricing.jsx`, `src/views/Writing.jsx` |
| Slots for the Google and Bing ownership codes | `verification` in `app/layout.jsx` |

---

## Step 1. Put this version live

1. In the project folder run `npm run build`.
2. Upload the `out/` folder to your host the way you do today.
3. Open these three addresses in a browser. Each one must load:
   - https://savebytes.in/robots.txt
   - https://savebytes.in/sitemap.xml (a list of addresses)
   - https://savebytes.in/og.png (the share card)

If any of them shows "not found", the upload missed it. Fix that before going on.

## Step 2. Prove to Google that you own savebytes.in

1. Go to https://search.google.com/search-console and sign in with the Google account you want to own the site.
2. Click **Add property**. Choose **Domain** (the left box) and type `savebytes.in`. Click **Continue**.
3. Google shows a line that starts with `google-site-verification=`. Click **Copy**.
4. In a new tab, sign in where you bought the domain (GoDaddy, Hostinger, Namecheap, Cloudflare or similar).
   Open **DNS settings** for savebytes.in and **add a record**:
   - Type: `TXT`
   - Name / Host: `@` (some providers want it left empty)
   - Value: paste the line you copied
   - TTL: leave the default
5. Save. Go back to Search Console and click **Verify**. If it fails, wait 30 minutes and click **Verify** again
   (DNS can take a while to spread).

This way needs no file on the website and covers `www` and every subdomain too.

**If you cannot change DNS**, use the tag method instead:

1. **Add property** → **URL prefix** → `https://savebytes.in` → **HTML tag**.
2. Copy only the code inside `content="..."` (a long string of letters and numbers).
3. Add this line to `.env.production`: `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=paste-the-code-here`
4. Run `npm run build`, upload `out/` again, then click **Verify**.

## Step 3. Submit the sitemap

1. In Search Console, open **Sitemaps** in the left menu.
2. Under **Add a new sitemap**, type `sitemap.xml` (Google fills in the rest of the address). Click **Submit**.
3. Refresh after a minute. Status should say **Success** with 13 pages found (more as you add articles).

## Step 4. Ask Google to look at the main pages now

Google will find everything from the sitemap, but these five are worth a push. For each one:
paste the address in the search bar at the top of Search Console, press Enter, then click **Request indexing**.

- https://savebytes.in/
- https://savebytes.in/health
- https://savebytes.in/health/pricing
- https://savebytes.in/writing/the-detail-inside-the-line
- https://savebytes.in/writing/one-record-three-specialties

Google allows about ten requests a day, so this is enough.

## Step 5. Bing (also covers ChatGPT search and DuckDuckGo)

1. Go to https://www.bing.com/webmasters and sign in.
2. Choose **Import from Google Search Console** and allow it. Your site and its sitemap come across in one go.
3. If you skip the import: add `https://savebytes.in`, choose **HTML meta tag**, put the code in `.env.production` as
   `NEXT_PUBLIC_BING_SITE_VERIFICATION=...`, rebuild, upload, verify, then submit `sitemap.xml` under **Sitemaps**.

## Step 6. Google Business Profile (for "clinic software Navi Mumbai")

Local searches lean on this more than on the website.

1. Go to https://business.google.com and create a profile named **SaveBytes**.
2. Category: **Software company**. Website: `https://savebytes.in`. Phone: your WhatsApp number.
3. Area: Navi Mumbai. If you work from home, choose to **hide the address** and list the areas you serve
   (Navi Mumbai, Mumbai, Thane).
4. Google sends a code to confirm it (postcard, phone or video). Enter it when it comes.
5. Add the logo and one line from the home page: "SaveBytes builds focused software from Navi Mumbai, starting with
   patient records for clinics."

## Step 7. Check that it worked

- **Rich results:** paste https://savebytes.in/health/pricing into https://search.google.com/test/rich-results. It
  should list *FAQ* and *Software App* with no errors. Try one article too (it should list *Article*).
- **Share card:** paste https://savebytes.in into https://www.opengraph.xyz. You should see the white card with
  "Quiet software for busy places." WhatsApp keeps old previews for a few days, so a fresh chat may show it first.
- **After 1 to 2 weeks:** in Search Console, **Pages** shows what is indexed, and **Performance** shows which searches
  bring people in.

---

## Keeping it going

- **Write regularly.** One article every two or three weeks does more than any setting. Publishing is one entry in
  `src/writing/index.js`; the sitemap, the article data and the "Next article" link update themselves.
- **Ask for links.** A link from a doctor's association page, a clinic you work with, your LinkedIn and GitHub
  profiles, and local startup lists all help Google trust the site.
- **Change the share card** with `npm run og` after editing `scripts/og-image.mjs`.
- **When hello@savebytes.in exists**, change it in `src/config/site.ts` only. Everything, including the structured
  data, follows.
