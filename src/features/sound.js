// Tiny WebAudio synth (no audio files). Off by default; the speaker button turns it on.
var sdCtx = null, sdOn = false;
try { sdOn = localStorage.getItem('sound') === '1'; } catch (e) { /* private mode */ }
function sdAc() {
  if (!sdCtx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; sdCtx = new A(); }
  if (sdCtx.state === 'suspended') sdCtx.resume();
  return sdCtx;
}
function sdNoise(c, dur, shape) {
  var n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * shape(i / n);
  return b;
}
function sdBeep(type, f0, f1, dur, vol) {
  var c = sdAc(); if (!c) return; var o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
}
export var Sound = {
  isOn: function () { return sdOn; },
  set: function (v) {
    sdOn = !!v; try { localStorage.setItem('sound', v ? '1' : '0'); } catch (e) { /* ignore */ }
    if (sdOn) { sdAc(); Sound.pop(); }
    window.dispatchEvent(new CustomEvent('sound-change'));
  },
  click: function () {   // soft keyboard tick
    if (!sdOn) return; var c = sdAc(); if (!c) return;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = sdNoise(c, .04, function (u) { return Math.pow(1 - u, 3); });
    f.type = 'highpass'; f.frequency.value = 1800 + Math.random() * 900; g.gain.value = .2;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start();
  },
  pop: function () { if (sdOn) sdBeep('sine', 620, 280, .13, .14); },
  whoosh: function () {
    if (!sdOn) return; var c = sdAc(); if (!c) return;
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    s.buffer = sdNoise(c, 1.1, function (u) { return Math.sin(Math.PI * u); });
    f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(250, t); f.frequency.exponentialRampToValueAtTime(3200, t + .9);
    g.gain.value = .35; s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
  },
  glitch: function () { if (!sdOn) return; for (var i = 0; i < 6; i++) (function (k) { setTimeout(function () { sdBeep('square', 120 + Math.random() * 900, 60 + Math.random() * 300, .07, .06); }, k * 70); })(i); }
};
