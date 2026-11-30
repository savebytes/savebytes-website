import React from 'react';
import Link from 'next/link';
import { published } from '../writing/index.js';
import { site } from '../config/site';

const date = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/** The list of articles, newest first. */
export function WritingIndex({ posts }) {
  return (
    <div className="frame read">
      <section className="lede" aria-labelledby="writing-title">
        <h1 id="writing-title" className="t-display">Writing.</h1>
        <p className="t-lead">Notes on technology, strategy and how we build.</p>
      </section>
      <ul className="posts">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={'/writing/' + p.slug}>
              <span className="post-title">{p.title}</span>
              <span className="post-sum">{p.summary}</span>
              <time dateTime={p.date}>{date(p.date)}</time>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Minutes to read the body at about 200 words a minute, never less than one. */
const readingMinutes = (body) => Math.max(1, Math.round(body.join(' ').split(/\s+/).filter(Boolean).length / 200));

/** Article structured data for search engines. "<" is escaped so the JSON cannot close the script tag. */
const articleLd = (post) => JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: post.title,
  description: post.summary,
  datePublished: post.date,
  dateModified: post.date,
  image: site.url + '/og.png',
  inLanguage: 'en-IN',
  mainEntityOfPage: site.url + '/writing/' + post.slug,
  author: { '@type': 'Person', name: site.founder.name, url: site.url + '/about' },
  publisher: { '@type': 'Organization', name: site.name, url: site.url, logo: { '@type': 'ImageObject', url: site.url + '/apple-touch-icon.png' } },
}).replace(/</g, '\\u003c');

/** One article: title, date and reading time, then paragraphs; a paragraph starting with "## " is a heading. */
export function Post({ post }) {
  const all = published();
  const next = all[all.findIndex((p) => p.slug === post.slug) + 1];
  return (
    <article className="frame read article">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleLd(post) }} />
      <header className="lede">
        <h1 className="t-display">{post.title}</h1>
        <p className="small"><time dateTime={post.date}>{date(post.date)}</time> · {readingMinutes(post.body)} min read</p>
      </header>
      <div className="prose">
        {post.body.map((b, i) => (b.startsWith('## ') ? <h2 key={i} className="t-head">{b.slice(3)}</h2> : <p key={i}>{b}</p>))}
      </div>
      {next && <p className="small">Next article: <Link href={'/writing/' + next.slug}>{next.title}</Link></p>}
      <p className="back"><Link href="/writing">All writing</Link></p>
    </article>
  );
}
