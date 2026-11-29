'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { site, socialLinks } from '../config/site';
import { footerLinks, legalLinks } from '../config/routes';

/** The page's real weight, worked out at build time (scripts/page-weights.mjs). */
function usePageWeight() {
  const path = usePathname() || '/';
  const [weights, setWeights] = React.useState(null);
  React.useEffect(() => {
    fetch('/page-weights.json').then((r) => (r.ok ? r.json() : null)).then(setWeights).catch(() => setWeights(null));
  }, []);
  return weights ? weights[path.replace(/\/$/, '') || '/'] ?? null : null;
}

const ext = { target: '_blank', rel: 'noopener noreferrer' };

/**
 * The footer: the about line, three short columns (places, contact, social), the bottom bar with the
 * legal links, and the "SaveBytes" name filling the frame at any width, fading down and cut off at the edge.
 */
export default function Footer() {
  const kb = usePageWeight();
  const social = socialLinks.filter((s) => s.id !== 'portfolio');
  return (
    <footer className="foot">
      <div className="foot-top frame">
        <div className="foot-about">
          <Logo tone="white" id="ft" />
          <p>SaveBytes builds fast, focused software. Made in {site.location}.</p>
        </div>
        <nav aria-label="Quick links" className="foot-col">
          <h2>Quick links</h2>
          {footerLinks.map((l) => <Link key={l.id} href={l.href}>{l.label}</Link>)}
        </nav>
        <div className="foot-col">
          <h2>Contact</h2>
          <a href={site.whatsapp.href} {...ext}>{site.whatsapp.label}</a>
          {/* Break a long address after the @ only, never mid-word. */}
          <a href={site.email.href}>{site.email.label.split('@')[0]}@<wbr />{site.email.label.split('@')[1]}</a>
        </div>
        <nav aria-label="Social" className="foot-col">
          <h2>Social</h2>
          {social.map((s) => <a key={s.id} href={s.href} {...ext} aria-label={s.label + ' (opens in a new tab)'}>{s.label}</a>)}
        </nav>
      </div>
      <div className="foot-end frame">
        <span>© 2026 SaveBytes. All rights reserved.</span>
        <span className="foot-end-right">
          {kb != null && <span title="This page and every file it needs, compressed">This page weighs {kb.toLocaleString('en-IN')} KB.</span>}
          <nav aria-label="Legal" className="foot-legal">
            {legalLinks.map((l) => <Link key={l.id} href={l.href}>{l.label}</Link>)}
          </nav>
        </span>
      </div>
      <div className="foot-mark frame" aria-hidden="true">
        <p className="foot-name">SaveBytes</p>
      </div>
    </footer>
  );
}
