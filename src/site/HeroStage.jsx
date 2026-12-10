'use client';
import React from 'react';
import Friction from './Friction';

/* The home picture: SaveBytes Health's day screen rising out of the band,
   with a few notes floating over its edges. Fictional clinic and patients.
   The figures are written in full in the HTML; with motion allowed they count
   up from zero while the window rises, so nothing is lost without JS. */
const COUNTS = [
  { k: 'Seen today', v: 18 },
  { k: 'Waiting', v: 4 },
  { k: 'Prescriptions signed', v: 18 },
  { k: 'Collected', v: 9450, money: true },
];

const ROWS = [
  ['06', 'Myra Joshi', '7 y · F · Stomach pain', 'With the doctor', 'on'],
  ['07', 'Reyansh Gupta', '4 y · M · Ear pain', 'Vitals taken', ''],
  ['08', 'Saanvi Iyer', '8 y · F · Allergy follow-up', 'Checked in', ''],
  ['05', 'Kabir Khan', '5 y · M · Rash on both arms', 'Signed', 'done'],
];

const WEEK = [['Fri', 21], ['Sat', 26], ['Mon', 17], ['Tue', 19], ['Wed', 23], ['Thu', 15], ['Today', 18]];
const SIDE = ['Today', 'Patients', 'Bills', 'Reports', 'Team'];

const fmt = (n, money) => (money ? '₹' : '') + Math.round(n).toLocaleString('en-IN');

export default function HeroStage() {
  const nums = React.useRef([]);

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const intro = document.documentElement.classList.contains('no-splash') ? 0 : 1450;
    const start = performance.now() + intro + 1250;
    const dur = 1400;
    let raf = 0;
    nums.current.forEach((el, i) => { if (el) el.textContent = fmt(0, COUNTS[i].money); });
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / dur));
      const e = 1 - Math.pow(1 - t, 3);
      nums.current.forEach((el, i) => { if (el) el.textContent = fmt(COUNTS[i].v * e, COUNTS[i].money); });
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const max = Math.max(...WEEK.map(([, n]) => n));

  return (
    <div className="hstage">
      <div className="hstage-rise">
        <div data-ui className="hw" role="img" aria-label="SaveBytes Health on a clinic's screen: today's counts, the queue with who is with the doctor, and visits this week. The clinic and names are fictional.">
          <div className="hw-bar" aria-hidden="true">
            <span className="hw-clinic">Sunrise Kids Clinic</span>
            <span className="hw-find">Find a patient</span>
            <span className="hw-day">Thu, 10 Dec · 10:40 am</span>
          </div>
          <div className="hw-body" aria-hidden="true">
            <ul className="hw-side">
              {SIDE.map((s, i) => <li key={s} className={i === 0 ? 'is-on' : undefined}>{s}</li>)}
            </ul>
            <div className="hw-main">
              <p className="hw-hello"><b>Good morning, Dr Mehta</b><i>Here is today’s OPD.</i></p>
              <dl className="hw-counts">
                {COUNTS.map((c, i) => (
                  <div key={c.k}><dt>{c.k}</dt><dd ref={(el) => { nums.current[i] = el; }}>{fmt(c.v, c.money)}</dd></div>
                ))}
              </dl>
              <div className="hw-cols">
                <ul className="hw-rows">
                  {ROWS.map(([tok, name, detail, state, kind]) => (
                    <li key={tok} className={kind ? 'is-' + kind : undefined}>
                      <span className="hw-tok">{tok}</span>
                      <span className="hw-who"><b>{name}</b><i>{detail}</i></span>
                      <span className="hw-state">{state}</span>
                    </li>
                  ))}
                </ul>
                <div className="hw-week">
                  <b>Visits this week</b>
                  <div className="hw-bars">
                    {WEEK.map(([d, n], i) => (
                      <span key={d} className={d === 'Today' ? 'is-today' : undefined} style={{ '--h': n / max, '--n': i }}>
                        <i />
                        <em>{d}</em>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="note note--rx" aria-hidden="true">
          <div className="note-in">
            <span className="note-tick">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
            </span>
            <span><b>Prescription signed</b><i>Shared on WhatsApp, 10:41 am</i></span>
          </div>
        </div>

        <div className="note note--next" aria-hidden="true">
          <div className="note-in"><i>Next</i><b>Token 07</b></div>
        </div>

        <div className="note note--fric">
          <div className="note-in"><Friction /></div>
        </div>
      </div>
    </div>
  );
}
