'use client';
import React from 'react';

/* The field behind the statement: a working day drawn as lines.
   They run tangled on the left, pass through the slow part, and come out
   straight and evenly spaced on the right. Ink on white, nothing else.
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

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const rows = Math.max(12, Math.min(30, Math.round(h / 26)));
      const gap = h / (rows + 1);
      const step = w < 640 ? 10 : 7;

      for (let i = 0; i < rows; i++) {
        const base = gap * (i + 1);
        ctx.beginPath();
        for (let x = 0; x <= w; x += step) {
          const u = x / w;
          // The slow part swells just right of the text, then combs out flat.
          const swell = Math.exp(-((u - 0.58) ** 2) / 0.038);
          const settle = Math.min(1, Math.max(0, (0.94 - u) / 0.26));
          const env = swell * settle;
          const tangle =
            Math.sin(x * 0.0135 + i * 0.85 + t * 0.45) * 1.15 +
            Math.sin(x * 0.0295 - i * 0.6 + t * 0.78) * 0.55 +
            Math.cos(x * 0.0071 + i * 1.7 - t * 0.3) * 0.8;
          const y = base + tangle * env * gap;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(17, 19, 21, ${0.17 + (i % 3) * 0.03})`;
        ctx.lineWidth = 1;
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
