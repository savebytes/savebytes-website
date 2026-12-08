'use client';
import React from 'react';
import Link from 'next/link';

const inr = (n) => '₹' + n.toLocaleString('en-IN');
const count = (n) => n.toLocaleString('en-IN');
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (all, k) => (k in values ? values[k] : all));

/**
 * A product's pricing page. The wording comes from its registry entry (product.pricing); the plans, prices and
 * allowances come from the platform when the site is built (plans, see src/products/plans.js). Nothing is typed here.
 * The term switch is a radio group; plans sit on the ground as columns (they are not links, so not panels).
 */
export default function Pricing({ product: p, plans }) {
  const pr = p.pricing;
  const [termId, setTermId] = React.useState(pr.defaultTerm);
  const term = pr.terms.find((t) => t.id === termId);
  const shown = pr.shown.map((id) => plans.find((pl) => pl.id === id)).filter(Boolean);
  const founding = plans.find((pl) => pl.id === 'founding');

  const billed = (prices) => {
    if (term.months === 1) return `${pr.perLocation}, billed monthly`;
    const total = term.months === 12 ? prices.year : prices[term.id] * term.months;
    return `${pr.perLocation}, ${inr(total)} billed every ${term.months} months`;
  };

  // The plans and the questions, for search engines. Monthly prices; no GST is added.
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: p.name,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web, Android, iOS',
      offers: shown.map((pl) => ({ '@type': 'Offer', name: pl.name, description: pl.tagline || pl.name, price: pl.prices.m1, priceCurrency: 'INR' })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: pr.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];

  return (
    <div className="frame pricing">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <section className="lede" aria-labelledby="pricing-title">
        <h1 id="pricing-title" className="t-display">{pr.title}</h1>
        <p className="t-lead">{pr.line}</p>
      </section>

      <section aria-label="Plans">
        <fieldset className="terms">
          <legend className="sr">Pay for</legend>
          {pr.terms.map((t) => (
            <label key={t.id} className="term">
              <input type="radio" name="term" value={t.id} checked={t.id === termId} onChange={() => setTermId(t.id)} />
              <span>{t.label}{t.note && <i>{t.note}</i>}</span>
            </label>
          ))}
        </fieldset>
        {/* On phones the pills are too narrow for the note, so it sits under the switch instead. */}
        {pr.terms.filter((t) => t.note).map((t) => (
          <p key={t.id} className="term-note">Pay for {t.label} and get {t.note}.</p>
        ))}

        <ul className="plans" aria-live="polite">
          {shown.map((pl) => (
            <li key={pl.id} className="plan">
              <h2 className="plan-name">{pl.name}</h2>
              {pl.tagline && <p className="plan-for">{pl.tagline}</p>}
              <p className="plan-price"><b>{inr(pl.prices[term.id])}</b><span>{billed(pl.prices)}</span></p>
              <dl className="plan-limits">
                <div><dt>{pr.rows.messages}</dt><dd>{count(pl.messagesPerMonth)} a month</dd></div>
                <div><dt>{pr.rows.storage}</dt><dd>{pl.storageGb} GB</dd></div>
                {pl.extraLocation && <div><dt>{pr.rows.extra}</dt><dd>{inr(pl.extraLocation[term.id])} a month</dd></div>}
              </dl>
            </li>
          ))}
        </ul>
        <p className="plans-extra">{pr.extra}</p>
        <p className="plans-extra">{pr.gst}</p>
      </section>

      <section className="block" aria-labelledby="includes">
        <h2 id="includes" className="t-head">{pr.includes.title}</h2>
        <ul className="soon also">{pr.includes.items.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>

      {founding && (
        <section className="block" aria-labelledby="founding">
          <h2 id="founding" className="t-head">{pr.founding.title}</h2>
          <div className="stack">
            <ul className="plain">
              {pr.founding.lines.map((s) => (
                <li key={s}>{fill(s, { price: inr(founding.prices.m1), messages: count(founding.messagesPerMonth), storage: `${founding.storageGb} GB` })}</li>
              ))}
              {founding.placesLeft != null && <li>{fill(pr.founding.places, { places: founding.placesLeft })}</li>}
            </ul>
            <Link href="/contact?topic=founding" className="act">{pr.founding.action}</Link>
          </div>
        </section>
      )}

      <section className="block" aria-labelledby="faq">
        <h2 id="faq" className="t-head">{pr.faq.title}</h2>
        <dl className="facts">
          {pr.faq.items.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
        </dl>
      </section>

      <p className="small pricing-fine">{pr.fine}</p>
    </div>
  );
}
