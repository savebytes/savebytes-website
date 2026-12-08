import React from 'react';
import Link from 'next/link';
import { site } from '../config/site';

const Email = () => <a href={site.email.href}>{site.email.label}</a>;

function Section({ id, title, rows, children }) {
  return (
    <section className="block" aria-labelledby={id}>
      <h2 id={id} className="t-head">{title}</h2>
      <dl className="facts facts--wide">
        {rows.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
      </dl>
      {children}
    </section>
  );
}

export default function Terms() {
  const basics = [
    ['Who we are', `${site.name} is a software company in ${site.location}, run by its founder, ${site.founder.name}. We build SaveBytes Health, clinic management and patient records software. In these terms, “we” means ${site.name} and “you” means you, or the clinic you sign up for.`],
    ['Using the website', <>You can read savebytes.in freely. Please do not try to break it, overload it or copy it wholesale. What we do with the details you send us is in our <Link href="/privacy">Privacy Policy</Link>.</>],
  ];

  const paying = [
    ['Plans', <>SaveBytes Health comes in three plans: Solo, Clinic and Centre. The current prices and what each plan includes are on the <Link href="/health/pricing">pricing page</Link>. Each plan is priced per clinic location, with unlimited doctors and staff and every specialty. SaveBytes is not registered under GST, so no GST is added; if that changes, we will tell you before your next term, and a term you have already paid for never changes.</>],
    ['Billing', 'You can pay monthly, or for 3, 6 or 12 months at a time. Every plan is billed in advance, at the start of each month or term. Longer terms cost less per month, as shown on the pricing page. You pay by UPI or bank transfer against our invoice.'],
    ['Extra locations', 'Another location of the same clinic costs half its plan’s price and adds half the plan’s WhatsApp messages and storage, as shown on the pricing page. It is billed for the months left in your term.'],
    ['Messages and storage', 'Each plan includes a number of automatic WhatsApp messages a month and an amount of storage. When the messages run out, automatic messages pause until your next billing date unless you buy a pack; sending by hand is never limited. If your files go over the storage, you have 30 days to add storage before new uploads stop. Nothing is ever deleted.'],
    ['Your price', 'Prices may change before general release, but the price you paid holds for the term you paid for. We will tell you before a new price applies to your next term.'],
    ['Founding clinics', 'The first 10 clinics get the first month free, then the Founding price shown on the pricing page for 12 months. After that year, you move to the plan you need at its 12-month price, even if you pay monthly. In return, we ask for a short call once a month to tell us what to fix.'],
    ['Free first month', 'The founding free month needs no card. You will not be charged unless you decide to continue after it.'],
  ];

  const leaving = [
    ['Monthly plans', 'You can cancel at any time. Your plan stops at the end of the month you have paid for, and you are not charged again.'],
    ['3, 6 and 12 month terms', 'If you cancel within 14 days of paying for a term, we refund the full amount. After 14 days the payment is not refundable, and your plan keeps running until the term ends.'],
    ['Your records after you leave', 'Your records stay ready to export for 60 days after your plan ends, so you can take everything with you.'],
  ];

  const using = [
    ['Your data stays yours', 'Your clinic owns its records. We only store and process them to run the software for you, and you can export all of them at any time, in an open format. We never sell them, use them for advertising or use them to train AI.'],
    ['Clinical responsibility', 'SaveBytes Health helps you keep records, write prescriptions and run the clinic. It does not give medical advice. The doctor decides every diagnosis, prescription and treatment, and is responsible for it.'],
    ['Fair use', 'Use SaveBytes Health for running your clinic. Please do not share logins between people, try to get into other clinics’ records, resell the software, or send patients messages they have not agreed to. If an account is misused, we may pause it, and we will talk to you first wherever we can.'],
    ['Availability', 'We work hard to keep SaveBytes Health running, and we announce planned maintenance ahead of time. We do not yet promise a fixed uptime figure.'],
    ['Limits on our liability', 'If something goes wrong because of us, our total liability to you is limited to the fees you paid us in the 12 months before it happened.'],
  ];

  const rest = [
    ['Changes to these terms', 'If we change these terms, we will update this page and the date below. If a change affects clinics using SaveBytes Health, we will tell you before it takes effect. These terms are also being reviewed by a lawyer, and we will update them after that review.'],
    ['Governing law', 'These terms are governed by the laws of India. Any dispute goes to the courts at Navi Mumbai, Maharashtra.'],
    ['Contact', <>Questions about these terms? Write to <Email /> or message us on WhatsApp at <a href={site.whatsapp.href}>{site.whatsapp.label}</a>.</>],
  ];

  return (
    <div className="frame read">
      <section className="lede" aria-labelledby="terms-title">
        <h1 id="terms-title" className="t-display">The terms, in plain words.</h1>
        <p className="t-lead">What you can expect from us, and what we ask of you, when you use savebytes.in or SaveBytes Health.</p>
      </section>
      <Section id="basics" title="The basics." rows={basics} />
      <Section id="paying" title="Plans and paying." rows={paying} />
      <Section id="leaving" title="Cancelling." rows={leaving} />
      <Section id="using" title="Using SaveBytes Health." rows={using} />
      <Section id="rest" title="Everything else." rows={rest}>
        <p className="small">Last updated 30 November 2026</p>
      </Section>
    </div>
  );
}
