/**
 * Every SaveBytes product, in the order they appear. A new product is one new entry here (its home-page row,
 * nav link and sitemap entry) plus a page file: copy app/(marketing)/health/page.jsx to app/(marketing)/<slug>/
 * and change the slug.
 *
 * Page blocks render top to bottom; leave out any block a product has nothing for.
 *   picture: the one rebuilt screen (a component name from src/products/screens)
 *   now:     what the product does today (short lines)
 *   soon:    what is coming, with no dates
 *   data:    how the product treats your data (short lines)
 *   close:   the closing invitation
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
      title: 'SaveBytes Health · Patient records for clinics',
      description: 'Patient records, prescriptions and bills for clinics, in one place. Dental, child care and general medicine.',
    },
    picture: 'HealthToday',
    now: {
      title: 'What it does',
      items: [
        ['Registration and the queue', 'Find or register a patient in seconds. Appointments, walk-ins and tokens, the same on every screen.'],
        ['Consultation', 'The nurse records vitals; the doctor sees them beside the note, then signs a prescription printed with the clinic’s name.'],
        ['Bills and receipts', 'The bill builds itself from the visit. Cash, UPI, card or a split. GST documents when you need them.'],
        ['Dental', 'Tooth chart, findings, treatment plans with estimates, and recalls.'],
        ['Child care', 'Growth charts on the WHO curves, vaccinations and well-baby visits. Early: a pediatrician is reviewing it with us.'],
        ['Your team', 'Each person sees only what their role needs. Two-step sign-in for doctors and admins. More than one branch.'],
      ],
    },
    // The quiet "this is here too" line under What it does.
    also: {
      title: 'Also there',
      items: [
        'Prescription favourites',
        'Repeat last prescription',
        'Allergies on every screen',
        'Prescriptions on WhatsApp',
        'Consent with signature',
        'Lab work tracking',
        'Advances and refunds',
        'Day’s collections',
        'Patient documents',
        'Export everything',
      ],
    },
    soon: {
      title: 'Coming soon',
      items: ['Automatic reminders', 'Patient app', 'ABDM', 'Laboratory', 'Pharmacy'],
    },
    data: {
      title: 'Your records stay yours',
      items: [
        'Each clinic’s records are kept separate from every other clinic.',
        'Staff see only what their role allows.',
        'Every change is recorded, and your records can be exported.',
      ],
    },
    close: { title: 'Run a clinic and want to try it?', action: 'Get in touch' },

    /**
     * Pricing, decided 30 Nov 2026. Prices are per month in rupees for each term; a term is billed upfront.
     * The page at /<slug>/pricing renders everything from here; nothing is typed in the view.
     */
    pricing: {
      meta: {
        title: 'Pricing · SaveBytes Health',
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
        items: ['Dental', 'Child care', 'General medicine', 'Prescriptions on WhatsApp', 'Bills and receipts', 'Staff roles', 'Two-step sign-in', 'Export everything', 'Help to get started'],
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
