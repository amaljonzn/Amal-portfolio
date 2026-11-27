import { useEffect, useRef, useState } from 'react';
import tweed from '../assets/tweed.jpg';
import { drawLoader, tweedPattern } from '../features/loaderdraw';

// Wordmark loader: "AMAL JOHNSON" (the hero's Anton font) is drawn on a canvas and fills with the suit tweed from the
// bottom with a wavy surface, 4.5 s. Progress lives in local variables, not React state, so nothing re-renders.
export default function Loader({ loaded, onDone }) {
  const cvRef = useRef(null);
  const [fontOk, setFontOk] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  // show the name only once Anton is ready (or after 1.5 s)
  useEffect(() => {
    let on = true;
    const show = () => { if (on) setFontOk(true); };
    const t = setTimeout(show, 1500);
    if (document.fonts && document.fonts.load) document.fonts.load('170px Anton').then(show, show); else show();
    return () => { on = false; clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (loaded) return undefined;
    const cv = cvRef.current, g = cv.getContext('2d'), dpr = Math.min(devicePixelRatio, 1.5);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, DUR = reduce ? 0 : 4500;
    let pat = null;
    const img = new Image(); img.onload = () => { pat = tweedPattern(g, img); }; img.src = tweed;
    const size = () => { const w = cv.parentElement.clientWidth || 900; cv.style.height = Math.round(w * 0.24) + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr * 0.24); };
    size(); addEventListener('resize', size);
    let raf = 0, timer = 0, finished = false, pageLoaded = document.readyState === 'complete';
    const onLoad = () => { pageLoaded = true; };
    addEventListener('load', onLoad);
    const t0 = performance.now();
    const tick = (now) => {
      const p = DUR ? Math.min((now - t0) / DUR, 1) : 1, eased = p * p * (3 - 2 * p);
      const level = pageLoaded ? eased : Math.min(eased, 0.96);        // wait at 96% until the page has really loaded
      drawLoader(cv, g, level, reduce ? 0 : (now - t0) * 0.16, pat);
      if (level >= 1 && !finished) { finished = true; timer = setTimeout(() => doneRef.current(), reduce ? 0 : 350); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); removeEventListener('resize', size); removeEventListener('load', onLoad); };
  }, [loaded]);

  return (
    <div className={'load' + (loaded ? ' done' : '')} aria-hidden="true">
      <div className={'lw' + (fontOk ? ' ok' : '')}>
        <canvas className="lw-cv" ref={cvRef} width="1500" height="360" />
      </div>
    </div>
  );
}
