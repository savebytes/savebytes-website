# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- People who run or work in small clinics in Navi Mumbai and Mumbai (doctors, clinic owners and managers) who hear about SaveBytes and visit to find out what it is and whether to get in touch.
- Partners and curious visitors who want to know what SaveBytes is building.

Their job on the site: understand in seconds that SaveBytes builds software, that its first product keeps patient records for clinics, and how to contact the founder.

## Product Purpose

savebytes.in is the company website of SaveBytes, a software company in Navi Mumbai. It presents the company and its products. SaveBytes Health is the first product; more products will follow, each with its own product page built from one standard template.

Success: a visitor knows what SaveBytes is and contacts us if interested. The site says only what is needed.

## Positioning

SaveBytes builds focused software that wastes nothing: fewer steps, less waiting. SaveBytes Health keeps a clinic's patient records in one place.

## Operating Context

- Visitors arrive from a link, WhatsApp or a search, often on a phone.
- Contact happens by the form, email (ankit.singh4x@gmail.com) or WhatsApp (+91 87892 86009).

## Capabilities and Constraints

- Stack: Next.js 14 App Router, static export, React 18. Deployed as static files.
- Pages: Home, product pages (`/health` first) with their pricing (`/health/pricing`), Writing, About, Contact, Privacy Policy, Terms.
- SaveBytes Health: version 1 is ready (registration, appointments and queue, vitals, consultation, signed prescription PDF, bills and receipts, dental pack, early child-care pack, staff roles and two-step sign-in, branches, export). Coming soon: automatic reminders, patient app, ABDM, laboratory, pharmacy. No dates. What may be claimed follows the Product Truth tab of the Master Plan sheet (section 4).
- The platform behind the products, the roadmap, triggers for future work and internal plans are not public.
- Light theme only for now.

## Brand Commitments

- The SaveBytes logo (split byte mark and wordmark) is used exactly as it is and is never animated, except in the once-per-visit splash, which builds the mark and ends on the exact logo.
- Footer wording and the full-width "SaveBytes" name in the footer are kept.
- About, Contact and Privacy wording are kept.
- Home headline: "We find the slow part of the day." The home opening is a full-height stage: the statement, one plain line, and the "what we take out of the day" board, over an ink line field drawn on a canvas (not shown on phones).
- Colour: white ground, near-black ink, SaveBytes blue (#2F5BFF) only on the logo and the single action per page.
- A new typeface for the website; IBM Plex stays in the product only.
- At most one picture per page. The Health page shows one rebuilt product screen with fictional data.
- Voice: plain, calm Indian English, sentence case, no exclamation marks, no hype.

## Evidence on Hand

- Logo: `src/components/ds/index.js` Logo component (to be copied out unchanged).
- Founder portrait: `public/img/founder-sm.jpg` (112px).
- Prices are published on `/health/pricing` (decided 30 Nov 2026 from a competitor scan: Solo, Clinic, Centre; monthly, 3, 6 or 12 months; founding offer for the first 10 clinics). They live only in `src/products/index.js`.
- No customers, testimonials, certifications or metrics exist. None may be invented.

## Product Principles

1. Say less. Every line must help the visitor understand or act.
2. One action per page: get in touch.
3. The company first, products second, each product one standard page.
4. Never reveal dates, conditions or internal plans.

## Accessibility & Inclusion

WCAG 2.2 AA: 4.5:1 text contrast, visible focus, keyboard reachable, 44px touch targets, readable without script, reduced motion respected.
