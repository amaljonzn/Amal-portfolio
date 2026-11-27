// The tech-stack strip speeds up and leans with scroll speed (and runs backwards when you scroll up fast).
export function initMarqueeFx() {
  var mq = document.querySelector('.mq'); if (!mq || matchMedia('(prefers-reduced-motion: reduce)').matches) return function () { };
  var inner = mq.firstElementChild, last = scrollY, vs = 0, raf = 0;
  function rate(a, v) { if (!a) return; if (a.updatePlaybackRate) a.updatePlaybackRate(v); else a.playbackRate = v; }
  function frame() {
    var y = scrollY, v = y - last; last = y; vs += (v - vs) * .12;
    var a = inner.getAnimations ? inner.getAnimations()[0] : null;
    rate(a, 1 + vs * .12);
    mq.style.transform = 'skewX(' + Math.max(-10, Math.min(10, -vs * .25)).toFixed(2) + 'deg)';
    if (Math.abs(vs) > .05) raf = requestAnimationFrame(frame); else { vs = 0; rate(a, 1); mq.style.transform = ''; raf = 0; }
  }
  function onScroll() { if (!raf) { last = scrollY - 0; raf = requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  return function () { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
}
