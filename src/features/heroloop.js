// Hero parallax WITHOUT CSS variables: transforms are written straight onto the few layers that move, so the browser
// does not re-style the whole hero subtree on every mouse move / scroll frame (this was the main hero lag).
export function initHeroLoop() {
  var hero = document.getElementById('top'); if (!hero) return function () { };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function q(s) { return hero.querySelector(s); }
  var name = q('.cin-name'), fig = q('.cin-fig'), figIn = q('.cin-fig-in'), head = q('.cin-head'), last = q('.cin-last'), marks = q('.cin-marks'), cue = q('.cue'), spot = q('.cin-glow i');
  var hx = 0, hy = 0, tx = 0, ty = 0, raf = 0, key = '';
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function apply(p, mx, my) {
    var k = p.toFixed(3) + '|' + mx.toFixed(3) + '|' + my.toFixed(3); if (k === key) return; key = k;
    if (name) name.style.transform = 'translate3d(' + (mx * -34).toFixed(1) + 'px,calc(-50% + ' + (my * -18 + p * -90).toFixed(1) + 'px),0) scale(' + (1 + p * .14).toFixed(4) + ')';
    if (fig) fig.style.transform = 'translate3d(calc(-50% + ' + (mx * 22).toFixed(1) + 'px),' + (my * 8 + p * 110).toFixed(1) + 'px,0) scale(' + (1 + p * .1).toFixed(4) + ')';
    if (figIn) figIn.style.transform = 'rotate(' + (mx * 1.6).toFixed(2) + 'deg)';
    if (head) head.style.transform = 'translate3d(calc(-50% + ' + (mx * -8).toFixed(1) + 'px),0,0)';
    if (last) last.style.transform = 'translate3d(' + (mx * -14).toFixed(1) + 'px,0,0)';
    if (marks) marks.style.transform = 'translate3d(' + (mx * -10).toFixed(1) + 'px,-50%,0)';
    if (cue) cue.style.opacity = Math.max(0, 1 - p * 3).toFixed(3);
    if (spot) spot.style.transform = 'translate3d(' + ((.5 + mx) * innerWidth).toFixed(0) + 'px,' + ((.46 + my) * innerHeight).toFixed(0) + 'px,0)';
  }
  function onMove(e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }
  function loop() {
    raf = requestAnimationFrame(loop);
    if (scrollY > hero.offsetHeight * 1.15) return;          // hero is off screen: do nothing
    var p = reduce ? 0 : clamp(scrollY / (hero.offsetHeight * .8));
    if (!reduce) { hx += (tx - hx) * .06; hy += (ty - hy) * .06; }
    apply(p, hx, hy);
  }
  if (!reduce) window.addEventListener('pointermove', onMove, { passive: true });
  apply(0, 0, 0); loop();
  return function () { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
}
