import React from 'react';

/* The splash: only the byte mark, once per visit. The block fades up,
   the cut is drawn slowly through it, the mark rests, and the page shows
   through as the mark eases a touch larger. Nothing else on screen.
   Pure CSS. A tiny script in <head> (splashScript) adds `no-splash` to <html>
   when it has already been seen this session or motion is not wanted, so it
   never flashes. Without JS it plays once and fades by itself. It never
   takes clicks. */
export const splashScript = `try{var d=document.documentElement;if(sessionStorage.getItem('sb-splash')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('no-splash')}else{sessionStorage.setItem('sb-splash','1')}}catch(e){document.documentElement.classList.add('no-splash')}`;

export default function Splash() {
  return (
    <div className="splash" aria-hidden="true">
      <div className="splash-in">
        <svg viewBox="0 0 48 48" width="72" height="72" focusable="false" style={{ overflow: 'visible' }}>
          <defs>
            <clipPath id="spc"><rect width="48" height="48" rx="16" /></clipPath>
            <mask id="spm" maskUnits="userSpaceOnUse" x="-8" y="-8" width="64" height="64">
              <rect x="-8" y="-8" width="64" height="64" fill="#fff" />
              <path className="sp-cut" pathLength="1" d="M34 -8C34 24 14 24 14 56" fill="none" stroke="#000" strokeWidth="5" />
            </mask>
          </defs>
          <g className="sp-block">
            <g clipPath="url(#spc)" mask="url(#spm)">
              <path d="M-8 -8H34C34 24 14 24 14 56H-8Z" fill="#2F5BFF" />
              <path d="M56 -8H34C34 24 14 24 14 56H56Z" fill="#2F5BFF" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
