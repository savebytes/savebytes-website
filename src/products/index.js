/**
 * Every SaveBytes product, in the order they appear. A new product is one new entry here (its home-page row,
 * nav link and sitemap entry) plus a page file: copy app/(marketing)/health/page.jsx to app/(marketing)/<slug>/
 * and change the slug.
 *
 * Page blocks render top to bottom; leave out any block a product has nothing for.
 *   picture:  the one rebuilt screen (a component name from src/products/screens)
 *   sections: the body, each a list of facts, plain lines or the quiet dot line (see the Health entry)
 *   soon:     what is coming, with no dates
 *   close:    the closing invitation
 *   pricing:  plans for /<slug>/pricing
 */
export const PRODUCTS = [
  {
    slug: 'health',
    name: 'SaveBytes Health',
    nav: 'Health',
    line: 'Patient records for clinics, in one place.',
    status: 'Version 1 is ready. Dental, child care and general medicine.',
    tone: 'health',
    meta: {
      title: 'SaveBytes Health · Clinic management software and EMR for India',
      description: 'Clinic software for India: one live queue, prescriptions on WhatsApp, GST-ready bills, a phone app and handwriting on a tablet. Dental, child care and general medicine.',
    },
    picture: 'HealthToday',
    /**
     * The page body, top to bottom, in the order a clinic owner cares about (ranked 1 Dec 2026 from
     * savebytes-health docs/marketing/MARKETABLE_FEATURES.md). Each section is one of:
     *   facts: [term, line, stage?] rows      plain: short sentences      dots: the quiet "this is here too" line
     * A stage ('Pilot', 'Draft') is shown beside the term, as honestly as the product labels it.
     */
    sections: [
      {
        id: 'does', title: 'What it does', kind: 'facts',
        items: [
          ['The clinic day', 'Bookings, walk-ins and tokens in one live queue that the desk, the nurse and the doctor all see. The doctor writes the visit on one screen and signs it when done.'],
          ['Prescriptions', 'Favourites, saved sets, or repeat the last one in a tap. A known allergy shows beside the medicine. A PDF on your letterhead, sent on WhatsApp or SMS.'],
          ['Bills', 'The fee is added at check-in, and a free follow-up is not charged twice. Cash, UPI, card or a mix, A4 or 80 mm receipts, GST documents, and one file for your CA.'],
        ],
      },
      {
        id: 'way', title: 'Made for how you work', kind: 'facts',
        items: [
          ['On your phone', 'The SaveBytes Health app opens your clinic full screen, with your name and logo. Print, save or share bills and prescriptions, and switch between clinics. For Android and iPhone, reaching the app stores soon.'],
          ['Write by hand', 'Prefer a pen? Write on a tablet, on your own letterhead. It is saved on the visit as a PDF and sent like any prescription.'],
        ],
      },
      {
        id: 'specialty', title: 'For your specialty', kind: 'facts',
        items: [
          ['Dental', 'A tooth chart by surface, treatment plans and estimates, root canals over several sittings, lab work, and consent in English, Hindi or Marathi.', 'Pilot'],
          ['Child care', 'Growth on the WHO curves, vaccines given, due and overdue, and one list of doses due for the desk.', 'Draft'],
          ['General medicine', 'Quick and full consultations, with forms for fever, cough, check-ups and follow-ups.', 'Draft'],
        ],
        note: 'Every specialty is in every plan. Pilot: ready to use with us beside you. Draft: built, and being checked by a practising doctor.',
      },
      {
        id: 'data', title: 'Your records stay yours', kind: 'plain',
        items: [
          'The desk, the nurse and the doctor each see only their part. The server enforces it, not just the screen.',
          'Doctors see no money unless you allow it.',
          'A signed visit is locked. A correction is added under it as a dated note.',
          'Each clinic’s records are kept apart. Download every record and file, any time, in the open FHIR format.',
        ],
      },
      {
        id: 'also', title: 'Also there', kind: 'dots',
        items: [
          'Search names typed in Hindi',
          'Duplicate check at registration',
          'Family links',
          'Online booking from your website',
          'Reports that show how they were counted',
          'Your logo on every print',
          'More than one branch',
          'Two-step sign-in',
          'Activity log',
          'Advances and refunds',
          'Day-end cash count',
          'Referral letters',
          'Setup checklist',
        ],
      },
    ],
    soon: {
      title: 'Coming soon',
      items: ['Automatic reminders', 'Patient app', 'ABDM', 'Laboratory', 'Pharmacy'],
    },
    close: { title: 'Run a clinic and want to try it?', action: 'Get in touch' },

    /**
     * Pricing, decided 30 Nov 2026. Prices are per month in rupees for each term; a term is billed upfront.
     * The page at /<slug>/pricing renders everything from here; nothing is typed in the view.
     */
    pricing: {
      meta: {
        title: 'Pricing · SaveBytes Health clinic software',
        description: 'Simple pricing for SaveBytes Health. Every specialty in every plan, from ₹1,249 a month.',
      },
      title: 'Simple pricing.',
      line: 'Every specialty in every plan. Pay monthly, or for 3, 6 or 12 months and pay less.',
      terms: [
        { id: 'm1', label: 'Monthly', months: 1 },
        { id: 'm3', label: '3 months', months: 3 },
        { id: 'm6', label: '6 months', months: 6 },
        { id: 'm12', label: '12 months', months: 12, note: '2 months free' },
      ],
      defaultTerm: 'm12',
      plans: [
        {
          id: 'solo', name: 'Solo', for: 'One doctor and a front desk.',
          price: { m1: 1499, m3: 1399, m6: 1299, m12: 1249 }, year: 14990,
          limits: [['Doctors', '1'], ['Staff', '2'], ['Branches', '1'], ['Storage', '10 GB']],
        },
        {
          id: 'clinic', name: 'Clinic', for: 'A clinic with a few doctors.',
          price: { m1: 3499, m3: 3299, m6: 3099, m12: 2916 }, year: 34990,
          limits: [['Doctors', 'Up to 3'], ['Staff', '8'], ['Branches', '1'], ['Storage', '50 GB']],
        },
        {
          id: 'centre', name: 'Centre', for: 'A multispecialty centre.',
          price: { m1: 6499, m3: 6099, m6: 5799, m12: 5416 }, year: 64990,
          limits: [['Doctors', 'Up to 8'], ['Staff', '20'], ['Branches', '2'], ['Storage', '200 GB']],
        },
      ],
      extra: 'Need one more doctor? ₹599 a month on any plan.',
      includes: {
        title: 'Every plan includes',
        items: ['Dental', 'Child care', 'General medicine', 'Phone app', 'Write by hand', 'Prescriptions on WhatsApp', 'Bills and GST', 'Online booking', 'Staff roles', 'Export everything', 'Help to get started'],
      },
      founding: {
        title: 'Founding clinics',
        lines: [
          'For the first 10 clinics: the first month is free, then ₹999 a month for a year, with room for up to 3 doctors.',
          'After that year you move to the plan you need, at the 12-month price even if you pay monthly.',
          'In return, a short call once a month to tell us what to fix.',
        ],
        action: 'Ask for a founding place',
      },
      faq: {
        title: 'Questions clinics ask',
        items: [
          ['Who owns our records?', 'You do. You can export every record and file at any time, in an open format, and take it with you.'],
          ['We work on paper today. Is it hard to start?', 'No. We set up your clinic, your fees and your staff with you, and stay close for the first weeks.'],
          ['Do we need new computers?', 'No. It runs in the browser on the computers, tablets and phones you already have.'],
          ['Can we change plans?', 'Yes. Move up any time. Moving down takes effect when your current term ends.'],
          ['What if we stop?', 'Monthly plans stop at the end of the month. Your records stay ready to export for 60 days after you leave.'],
          ['Is GST included?', 'Prices are before GST. If GST applies, it is shown on your bill.'],
        ],
      },
      fine: 'Prices may change before general release. Your price holds for the term you paid for.',
    },
  },
];

export const getProduct = (slug) => PRODUCTS.find((p) => p.slug === slug);
