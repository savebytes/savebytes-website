'use client';
import React from 'react';
import Link from 'next/link';

const inr = (n) => '₹' + n.toLocaleString('en-IN');

/**
 * A product's pricing page, drawn entirely from its registry entry (product.pricing).
 * The term switch is a radio group; plans sit on the ground as columns (they are not links, so not panels).
 */
export default function Pricing({ product: p }) {
  const pr = p.pricing;
  const [termId, setTermId] = React.useState(pr.defaultTerm);
  const term = pr.terms.find((t) => t.id === termId);

  const billed = (plan) => {
    if (term.months === 1) return 'a month, billed monthly';
    const total = term.months === 12 && plan.year ? plan.year : plan.price[term.id] * term.months;
    return `a month, ${inr(total)} billed every ${term.months} months`;
  };

  // The plans and the questions, for search engines. Monthly prices; GST is not included.
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: p.name,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web, Android, iOS',
      offers: pr.plans.map((pl) => ({ '@type': 'Offer', name: pl.name, description: pl.for, price: pl.price.m1, priceCurrency: 'INR' })),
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
          {pr.plans.map((pl) => (
            <li key={pl.id} className="plan">
              <h2 className="plan-name">{pl.name}</h2>
              <p className="plan-for">{pl.for}</p>
              <p className="plan-price"><b>{inr(pl.price[term.id])}</b><span>{billed(pl)}</span></p>
              <dl className="plan-limits">
                {pl.limits.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </li>
          ))}
        </ul>
        <p className="plans-extra">{pr.extra}</p>
      </section>

      <section className="block" aria-labelledby="includes">
        <h2 id="includes" className="t-head">{pr.includes.title}</h2>
        <ul className="soon also">{pr.includes.items.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>

      <section className="block" aria-labelledby="founding">
        <h2 id="founding" className="t-head">{pr.founding.title}</h2>
        <div className="stack">
          <ul className="plain">{pr.founding.lines.map((s) => <li key={s}>{s}</li>)}</ul>
          <Link href="/contact?topic=founding" className="act">{pr.founding.action}</Link>
        </div>
      </section>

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
