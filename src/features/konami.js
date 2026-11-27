import { glitchPage } from './fx';

// ↑ ↑ ↓ ↓ ← → ← → B A  makes the whole room glitch
export function initKonami() {
  var seq = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'], i = 0;
  function key(e) { var k = (e.key || '').toLowerCase(); i = (k === seq[i]) ? i + 1 : (k === seq[0] ? 1 : 0); if (i === seq.length) { i = 0; glitchPage(2800); } }
  window.addEventListener('keydown', key);
  return function () { window.removeEventListener('keydown', key); };
}
