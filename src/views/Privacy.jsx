import React from 'react';
import { site } from '../config/site';
import { analyticsConfig } from '../lib/analytics';

const PROVIDERS = { plausible: 'Plausible', umami: 'Umami' };

function analyticsText() {
  const name = PROVIDERS[analyticsConfig.provider];
  if (!name) return 'This site runs no analytics and sets no cookies. That is why there is no cookie banner.';
  return `We count page visits with ${name}, which does not use cookies, does not collect personal details and does not follow you across other sites. That is why there is no cookie banner.`;
}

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

export default function Privacy() {
  const website = [
    ['What we collect', 'Only what you type into the contact form: your name, clinic or company, role, phone or email, city and an optional message.'],
    ['Where it goes', 'The form is sent to the SaveBytes Platform API, which is our own server. Your enquiry is stored in our admin panel and a copy is emailed to the founder. No outside form service sees it.'],
    ['Why', 'Only to reply to you, and if you join early access, to set up your clinic with you. We do not add you to a newsletter unless you ask.'],
    ['How long we keep it', 'Enquiries are kept for 24 months and then deleted. If you ask us to delete yours sooner, we will.'],
    ['Analytics', analyticsText()],
    ['Patient data', 'This website never sees patient records. They live only inside SaveBytes Health.'],
  ];

  const health = [
    ['Who decides', 'The clinic owns its records and decides what is recorded about its patients. SaveBytes stores and processes those records on the clinic’s behalf, only to run the software for that clinic.'],
    ['Kept apart', 'Each clinic has its own separate record store on our hosted servers. One clinic can never see another clinic’s records.'],
    ['Who can see what', 'Clinic staff see only what their role allows. The clinic decides who has which role.'],
    ['Changes are recorded', 'Every change to a record is recorded: who made it and when.'],
    ['Backups', 'Backups are encrypted and kept away from the main server, so one failure cannot lose your records.'],
    ['What we never do', 'We never sell clinic or patient data. We never use it for advertising, and we never use it to train AI models.'],
    ['How long records stay', 'Records are kept for at least 3 years from a patient’s last visit. Nothing is ever deleted automatically.'],
    ['Taking it with you', 'A clinic can export all of its records at any time, in an open format.'],
    ['If something goes wrong', 'If we find that a clinic’s records have been exposed or accessed without permission, we tell the clinic without delay, say what happened and what we are doing about it.'],
    ['Messages to patients', 'WhatsApp and SMS messages go to a patient only when clinic staff press send. The software does not message patients on its own.'],
  ];

  const rights = [
    ['See, fix or delete', <>You can ask what personal details we hold about you, ask us to correct them, or ask us to delete them. Write to <Email /> and we will reply and confirm when it is done.</>],
    ['Grievances', <>If you are unhappy with how we have handled your details, write to our founder, {site.founder.name}, at <Email />. The founder is our contact for grievances and will reply personally.</>],
    ['If you are a patient', 'Your records belong to your clinic, so please ask your clinic first. They can see, correct or export your records directly, and we will help them do it.'],
  ];

  const changes = [
    ['Updates', 'If we change this policy, we will update this page and the date below. If a change affects clinics using SaveBytes Health, we will tell them before it takes effect.'],
    ['Under review', 'This policy is being reviewed by a lawyer under India’s Digital Personal Data Protection Act, and we will update it after that review.'],
  ];

  return (
    <div className="frame read">
      <section className="lede" aria-labelledby="privacy-title">
        <h1 id="privacy-title" className="t-display">What we do with your details.</h1>
        <p className="t-lead">Short version: very little, and nothing you would not expect. Here is all of it, in plain words.</p>
      </section>
      <Section id="website" title="This website." rows={website} />
      <Section id="health" title="SaveBytes Health." rows={health} />
      <Section id="rights" title="Your rights." rows={rights} />
      <Section id="changes" title="Changes." rows={changes}>
        <p className="small">Last updated 30 November 2026</p>
      </Section>
    </div>
  );
}
