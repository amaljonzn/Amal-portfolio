// Hero flashlight: move the mouse (or touch) over the portrait and a circle shows the black-and-white version underneath.
export function initHeroFx() {
  var hero = document.getElementById('top'); if (!hero) return function () { };
  var bw = hero.querySelector('.bw'), box = hero.querySelector('.cin-fig-in'); if (!bw || !box) return function () { };
  var r = 0, tr = 0, raf = 0, hold = 0;
  function loop() { var d = tr - r; r = Math.abs(d) < .5 ? tr : r + d * .2; bw.style.setProperty('--br', r.toFixed(1) + 'px'); raf = (r !== tr) ? requestAnimationFrame(loop) : 0; }
  function go(t) { tr = t; if (!raf) raf = requestAnimationFrame(loop); }
  function move(e) { var b = box.getBoundingClientRect(); bw.style.setProperty('--bx', (e.clientX - b.left) + 'px'); bw.style.setProperty('--by', (e.clientY - b.top) + 'px'); }
  function onMove(e) { move(e); go(Math.max(95, Math.min(150, innerWidth * .1))); }
  function onLeave() { go(0); }
  function onDown(e) { move(e); go(120); if (e.pointerType === 'touch') { clearTimeout(hold); hold = setTimeout(function () { go(0); }, 900); } }
  hero.addEventListener('pointermove', onMove); hero.addEventListener('pointerleave', onLeave); hero.addEventListener('pointerdown', onDown);
  return function () { hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave); hero.removeEventListener('pointerdown', onDown); cancelAnimationFrame(raf); clearTimeout(hold); };
}
