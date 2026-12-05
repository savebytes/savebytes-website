import React from 'react';
import Directory from '../site/Directory';
import Friction from '../site/Friction';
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
        <Field />
        <div className="frame opening-in">
          <p className="eyebrow small">A software company in Navi Mumbai</p>
          <h1 id="home-title" className="t-display board">
            <Board lines={['We find the slow', 'part of the day.']} />
          </h1>
          <p className="t-lead">Then we build it away. SaveBytes makes focused software for problems we have watched happen, starting with patient records for clinics.</p>
          <Friction />
        </div>
      </section>
      <div className="frame home">
        <Directory items={items} label="Where to go" />
      </div>
    </>
  );
}
