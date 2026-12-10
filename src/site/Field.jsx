'use client';
import React from 'react';

/* The field behind the statement: a working day drawn as lines.
   Every line has its own swing, wavelength, drift and weight: tangled on
   the left, calmer on the right, never quite alike. Ink only.
   ~2 KB, no dependencies. Draws one still frame when motion is not wanted,
   and stops entirely when the hero is scrolled away. */
export default function Field() {
  const ref = React.useRef(null);

  React.useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d', { alpha: true });
    if (!ctx) return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0, h = 0, raf = 0, visible = true, t = 0;

    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Each line gets its own character, fixed per row so it never jumps:
    // how far it swings, how long its waves are, how fast it drifts, how dark it is.
    const rand = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const lineOf = (i) => ({
      amp: 0.35 + rand(i) * 1.45,             // 0.35 to 1.8 gaps
      f1: 0.006 + rand(i + 0.3) * 0.016,       // long swells to short ripples
      f2: 0.018 + rand(i + 0.6) * 0.03,
      v1: 0.25 + rand(i + 0.9) * 0.7,          // drift speed
      v2: -(0.3 + rand(i + 1.2) * 0.8),        // a second wave running the other way
      mix: 0.2 + rand(i + 1.5) * 0.6,          // how much ripple rides on the swell
      ph: rand(i + 1.8) * Math.PI * 2,
      breathe: 0.15 + rand(i + 2.1) * 0.35,    // slow rise and fall of the swing
      dy: (rand(i + 2.4) - 0.5) * 0.5,         // uneven spacing
      alpha: 0.1 + rand(i + 2.7) * 0.16,
      width: rand(i + 3) > 0.78 ? 1.4 : rand(i + 3.3) > 0.5 ? 1 : 0.75,
    });

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const rows = Math.max(12, Math.min(32, Math.round(h / 24)));
      const gap = h / (rows + 1);
      const step = w < 640 ? 10 : 6;

      for (let i = 0; i < rows; i++) {
        const L = lineOf(i);
        const base = gap * (i + 1 + L.dy);
        const amp = L.amp * (1 - L.breathe + L.breathe * Math.sin(t * 0.35 + L.ph));
        ctx.beginPath();
        for (let x = 0; x <= w; x += step) {
          const u = x / w;
          // Tangled on the left, calmer (but never still) on the right;
          // the middle sits under the words and is masked away.
          const env = 0.4 + 0.6 * (1 - Math.min(1, Math.max(0, (u - 0.2) / 0.6)));
          const wave =
            Math.sin(x * L.f1 + L.ph + t * L.v1) * (1 - L.mix) +
            Math.sin(x * L.f2 - L.ph * 1.7 + t * L.v2) * L.mix +
            Math.cos(x * 0.0043 + i * 0.9 - t * 0.2) * 0.35;
          const y = base + wave * amp * env * gap;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(17, 19, 21, ${L.alpha})`;
        ctx.lineWidth = L.width;
        ctx.stroke();
      }
    };

    const frame = () => {
      t += 0.0125;
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || calm.matches || !visible) return;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    size(); draw();
    if (!calm.matches) start();

    const ro = new ResizeObserver(() => { size(); draw(); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      visible ? start() : stop();
    }, { threshold: 0 });
    io.observe(cv);
    const onCalm = () => { calm.matches ? (stop(), draw()) : start(); };
    calm.addEventListener('change', onCalm);

    return () => { stop(); ro.disconnect(); io.disconnect(); calm.removeEventListener('change', onCalm); };
  }, []);

  return <canvas className="field" ref={ref} aria-hidden="true" />;
}
