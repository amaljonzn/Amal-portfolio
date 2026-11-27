import { setTheme } from './theme';
import { Sound } from './sound';

var ORDER = ['dark', 'light', 'bw'], NAMES = { dark: 'Dark', light: 'Light', bw: 'Black & white' };

// bulb button + pull cord: each click (or pull) goes dark -> light -> black & white -> dark
export function initBulb(wrap) {
  var btn = wrap.querySelector('.bulb'), cord = wrap.querySelector('.cord'), knob = cord && cord.querySelector('i');
  var root = document.documentElement, drag = false, y0 = 0, dy = 0;
  function cur() { var t = root.dataset.theme; return ORDER.indexOf(t) < 0 ? 'dark' : t; }
  function next() { return ORDER[(ORDER.indexOf(cur()) + 1) % ORDER.length]; }
  function sync() {
    var c = cur(); btn.setAttribute('aria-pressed', c === 'light');
    btn.setAttribute('aria-label', 'Theme: ' + NAMES[c] + '. Switch to ' + NAMES[next()]);
    btn.title = 'Theme: ' + NAMES[c] + ' (click or pull the cord for ' + NAMES[next()] + ')';
  }
  function toggle() { var r = btn.getBoundingClientRect(); setTheme(next(), r.left + r.width / 2, r.top + r.height / 2); Sound.pop(); }
  function down(e) { drag = true; y0 = e.clientY; dy = 0; knob.setPointerCapture(e.pointerId); cord.classList.add('pulling'); e.preventDefault(); }
  function move(e) { if (!drag) return; dy = Math.max(0, Math.min(70, e.clientY - y0)); cord.style.setProperty('--pull', dy + 'px'); }
  function end() { if (!drag) return; drag = false; cord.classList.remove('pulling'); var pulled = dy > 38; cord.style.setProperty('--pull', '0px'); if (pulled) toggle(); }
  btn.addEventListener('click', toggle);
  if (knob) { knob.addEventListener('pointerdown', down); knob.addEventListener('pointermove', move); knob.addEventListener('pointerup', end); knob.addEventListener('pointercancel', end); }
  var mo = new MutationObserver(sync); mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] }); sync();
  return function () {
    btn.removeEventListener('click', toggle); mo.disconnect();
    if (knob) { knob.removeEventListener('pointerdown', down); knob.removeEventListener('pointermove', move); knob.removeEventListener('pointerup', end); knob.removeEventListener('pointercancel', end); }
  };
}
