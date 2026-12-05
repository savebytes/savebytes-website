import React from 'react';

/* What we take out of the day.
   Each item names a real piece of friction, strikes it out, and puts the
   replacement under it. Pure CSS: the list is static and fully readable,
   and only becomes a rotating board when motion is allowed. */
const ITEMS = [
  { was: 'Writing the same patient’s history, again.', now: 'One record. It opens where you left it.' },
  { was: 'The pad, the stamp, the photocopy.', now: 'A signed prescription, before they stand up.' },
  { was: 'Only the front desk knows who is next.', now: 'One queue, on every screen in the clinic.' },
  { was: 'Adding up the day’s bills at closing time.', now: 'Bills and receipts, already totalled.' },
];

export default function Friction() {
  return (
    <div className="fric" aria-label="What we take out of the day">
      <p className="fric-label small">What we take out of the day</p>
      <ul className="fric-list">
        {ITEMS.map((it, i) => (
          <li className="fric-slot" style={{ '--n': i }} key={it.was}>
            <span className="fric-was">{it.was}</span>
            <span className="fric-now">{it.now}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
