import { Sound } from './sound';

// speaker button next to the bulb (sound is OFF until a visitor turns it on)
export function initSoundToggle() {
  var b = document.createElement('button'); b.type = 'button'; b.className = 'sndbtn';
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="w1" d="M16 9a4 4 0 0 1 0 6"/><path class="w2" d="M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
  document.body.appendChild(b);
  function sync() { var on = Sound.isOn(); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); b.title = on ? 'Sound on' : 'Sound off'; }
  function click() { Sound.set(!Sound.isOn()); }
  b.addEventListener('click', click); window.addEventListener('sound-change', sync); sync();
  return function () { b.removeEventListener('click', click); window.removeEventListener('sound-change', sync); b.remove(); };
}
