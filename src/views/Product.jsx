import React from 'react';
import Link from 'next/link';
import Icon from '../site/Icon';
import { SCREENS } from '../products/screens';
import { site } from '../config/site';

/** The product for search engines: what it is, where it runs, and its price range when it has one. */
const productLd = (p, plans) => {
  const ld = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: p.name, description: p.meta.description,
    url: site.url + '/' + p.slug, applicationCategory: 'BusinessApplication', applicationSubCategory: 'Clinic management and EMR',
    operatingSystem: 'Web, Android, iOS', inLanguage: 'en-IN', publisher: { '@type': 'Organization', name: site.name, url: site.url },
  };
  // the main plans' monthly prices on every term (the 12-month total is not a monthly price)
  const main = p.pricing ? plans.filter((pl) => p.pricing.shown.includes(pl.id)) : [];
  if (main.length) {
    const all = main.flatMap((pl) => [pl.prices.m1, pl.prices.m3, pl.prices.m6, pl.prices.m12]);
    ld.offers = { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: Math.min(...all), highPrice: Math.max(...all), offerCount: main.length, url: site.url + '/' + p.slug + '/pricing' };
  }
  return JSON.stringify(ld).replace(/</g, '\\u003c');
};

/** The standard product page. Every product uses it; a product leaves out blocks it has nothing for. */
export default function Product({ product: p, plans = [] }) {
  const Picture = p.picture ? SCREENS[p.picture] : null;
  return (
    <div className="frame product">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productLd(p, plans) }} />
      <section className="lede" aria-labelledby="product-title">
        <h1 id="product-title" className="t-display">{p.name}</h1>
        <p className="t-lead">{p.line}</p>
        <p className="status"><Icon name="check" size={18} />{p.status}</p>
        <div className="lede-act"><Link href="/contact" className="act">Get in touch</Link></div>
      </section>

      {Picture && <figure className="picture"><Picture /></figure>}

      {(p.sections || []).map((sec) => (
        <section key={sec.id} className="block" aria-labelledby={sec.id}>
          <h2 id={sec.id} className="t-head">{sec.title}</h2>
          <div className="stack">
            {sec.kind === 'facts' && (
              <dl className="facts">
                {sec.items.map(([t, d, stage]) => (
                  <div key={t}><dt>{t}{stage && <span className="stage">{stage}</span>}</dt><dd>{d}</dd></div>
                ))}
              </dl>
            )}
            {sec.kind === 'plain' && <ul className="plain">{sec.items.map((s) => <li key={s}>{s}</li>)}</ul>}
            {sec.kind === 'dots' && <ul className="soon also">{sec.items.map((s) => <li key={s}>{s}</li>)}</ul>}
            {sec.note && <p className="small">{sec.note}</p>}
          </div>
        </section>
      ))}

      {p.soon && (
        <section className="block" aria-labelledby="soon">
          <h2 id="soon" className="t-head">{p.soon.title}</h2>
          <ul className="soon">{p.soon.items.map((s) => <li key={s}>{s}</li>)}</ul>
        </section>
      )}

      {p.close && (
        <section className="close" aria-labelledby="close">
          <h2 id="close" className="t-head">{p.close.title}</h2>
          <div className="close-act">
            <Link href="/contact" className="act">{p.close.action}</Link>
            {p.pricing && <Link href={'/' + p.slug + '/pricing'} className="close-link">See pricing</Link>}
          </div>
        </section>
      )}
    </div>
  );
}
