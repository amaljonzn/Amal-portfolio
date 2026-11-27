import { Sound } from './sound';

// confetti burst on a full-screen canvas (removes itself)
export function confetti() {
  var cv = document.createElement('canvas'); cv.className = 'fx-confetti'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
  var g = cv.getContext('2d'), cols = ['#d9a46b', '#e8d3b0', '#ffffff', '#8a5a35', '#f2cf7a'], P = [], t0 = performance.now();
  for (var i = 0; i < 160; i++) P.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .65, vx: (Math.random() - .5) * 16, vy: -8 - Math.random() * 14, s: 5 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length] });
  (function f(now) {
    g.clearRect(0, 0, cv.width, cv.height); var alive = false;
    P.forEach(function (p) {
      p.vy += .45; p.vx *= .992; p.x += p.vx; p.y += p.vy; p.r += p.vr; if (p.y < innerHeight + 30) alive = true;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .6); g.restore();
    });
    if (alive && now - t0 < 4500) requestAnimationFrame(f); else cv.remove();
  })(t0);
}

// the whole page glitches for a moment (Konami code / "glitch" command); the 3D room listens too
export function glitchPage(ms) {
  var r = document.documentElement; r.classList.add('glitch');
  window.dispatchEvent(new CustomEvent('desk-fx', { detail: 'glitch' })); Sound.glitch();
  setTimeout(function () { r.classList.remove('glitch'); }, ms || 2800);
}
