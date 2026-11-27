import { useEffect } from 'react';
import { observeAll, resetReveal } from '../reveal';

// Scroll + pointer effects. Written to stay cheap while scrolling:
// every scroll read is batched in one requestAnimationFrame, off-screen work is skipped,
// and only transforms are animated (no layout-changing properties).
export function useSiteEffects() {
  useEffect(() => {
    const d = document, $ = (s) => d.querySelector(s), all = (s) => [...d.querySelectorAll(s)];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (x) => Math.max(0, Math.min(1, x));
    const cleanups = [];
    const on = (t, e, f, o) => { t.addEventListener(e, f, o); cleanups.push(() => t.removeEventListener(e, f, o)); };

    d.documentElement.classList.add('js');
    observeAll();
    cleanups.push(resetReveal);


    // timeline lines + top progress bar (one batched read per frame)
    const bar = $('.spb'), tls = all('.tl');
    let ticking = false;
    const update = () => {
      ticking = false;
      tls.forEach((t) => {
        const r = t.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) return;
        const p = t.querySelector('.tlp');
        if (p) p.style.transform = `scaleY(${clamp((innerHeight * 0.7 - r.top) / r.height)})`;
      });
      const h = d.documentElement;
      if (bar) bar.style.transform = `scaleX(${scrollY / (h.scrollHeight - innerHeight) || 0})`;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    on(window, 'scroll', onScroll, { passive: true });
    update();

    // tilt cards + magnetic buttons
    if (!reduce) {
      all('.tilt').forEach((c) => {
        on(c, 'pointermove', (e) => {
          const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
        });
        on(c, 'pointerleave', () => { c.style.transform = ''; });
      });
      all('[data-mag]').forEach((b) => {
        on(b, 'pointermove', (e) => {
          const r = b.getBoundingClientRect();
          b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
        });
        on(b, 'pointerleave', () => { b.style.transform = ''; });
      });
    }

    // cursor ring (mouse only); the loop sleeps when the cursor stops
    const ring = $('#ring');
    if (ring && matchMedia('(pointer:fine)').matches && !reduce) {
      let rx = 0, ry = 0, cx = 0, cy = 0, r2 = 0, running = false;
      const m = () => {
        rx += (cx - rx) * 0.18; ry += (cy - ry) * 0.18;
        ring.style.transform = `translate(${rx}px,${ry}px)`;
        if (Math.abs(cx - rx) + Math.abs(cy - ry) > 0.3) r2 = requestAnimationFrame(m); else running = false;
      };
      on(window, 'pointermove', (e) => {
        cx = e.clientX; cy = e.clientY;
        ring.style.opacity = 1;
        ring.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button,.tilt,canvas,.cl,.cin-tag')));
        if (!running) { running = true; r2 = requestAnimationFrame(m); }
      });
      cleanups.push(() => cancelAnimationFrame(r2));
    }

    return () => cleanups.forEach((f) => f());
  }, []);
}
