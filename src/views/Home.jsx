import React from 'react';
import Directory from '../site/Directory';
import Link from 'next/link';
import HeroStage from '../site/HeroStage';
import Field from '../site/Field';
import { PRODUCTS } from '../products/index.js';
import { hasWriting } from '../writing/index.js';

/* The statement arrives like a departure board: every character hinges down
   into place, left to right, and the sign settles. */
function Board({ lines }) {
  let i = 0;
  return lines.map((line, l) => (
    <span className="board-line" key={l}>
      {line.split(' ').map((word, w, all) => (
        <React.Fragment key={w}>
          <span className="board-word">
            {[...word].map((ch, c) => (
              <span className="board-ch" style={{ '--i': i++ }} key={c}>{ch}</span>
            ))}
          </span>
          {w < all.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
      {l < lines.length - 1 ? ' ' : null}
    </span>
  ));
}

export default function Home() {
  const items = [
    ...PRODUCTS.map((p) => ({ href: '/' + p.slug, title: p.name, line: p.line })),
    ...(hasWriting() ? [{ href: '/writing', title: 'Writing', line: 'Technology, strategy and how we build.' }] : []),
    { href: '/about', title: 'About SaveBytes', line: 'Why we build this way.' },
    { href: '/contact', title: 'Get in touch', line: 'Email, WhatsApp or a form.' },
  ];
  return (
    <>
      <section className="opening" aria-labelledby="home-title">
        <div className="opening-band" aria-hidden="true"><Field /></div>
        <div className="frame opening-in">
          <p className="eyebrow small">A software company in Navi Mumbai</p>
          <h1 id="home-title" className="t-display board">
            <Board lines={['We find the slow', 'part of the day.']} />
          </h1>
          <p className="t-lead">Then we build it away. SaveBytes makes focused software for problems we have watched happen, starting with patient records for clinics.</p>
          <div className="opening-act">
            <Link href="/health" className="act">See SaveBytes Health</Link>
            <Link href="/contact" className="close-link">Get in touch</Link>
          </div>
        </div>
        <div className="frame">
          <HeroStage />
        </div>
      </section>
      <div className="frame home">
        <Directory items={items} label="Where to go" />
      </div>
    </>
  );
}
