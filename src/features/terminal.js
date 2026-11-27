import { DATA, EMAIL, SKILL_GROUPS, EDUCATION, EXPERIENCE } from '../data';
import { Sound } from './sound';
import { confetti, glitchPage } from './fx';
import { setTheme } from './theme';

// Hidden terminal. Open it by clicking the big server rack, or press the ` (backtick) key.
// Try: help, about, skills, projects, contact, resume, theme light, coffee, sparks, glitch, sudo hire amal
export function initTerminal() {
  var el = document.createElement('div'); el.className = 'term'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Terminal'); el.hidden = true;
  el.innerHTML = '<div class="term-bar"><i></i><i></i><i></i><span>amal@portfolio:~</span><button type="button" aria-label="Close terminal">×</button></div>' +
    '<div class="term-out" tabindex="-1" aria-live="polite"></div>' +
    '<form class="term-in"><span>$</span><input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type a command"></form>';
  document.body.appendChild(el);
  var out = el.querySelector('.term-out'), form = el.querySelector('form'), input = el.querySelector('input'), closeBtn = el.querySelector('.term-bar button');
  var hist = [], hi = 0, isOpen = false, welcomed = false;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function print(html, cls) { var d = document.createElement('div'); d.className = 'term-l' + (cls ? ' ' + cls : ''); d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; }
  function fx(name) { window.dispatchEvent(new CustomEvent('desk-fx', { detail: name })); }
  var C = {
    help: function () { print('Commands:<br>&nbsp; <b>about</b> · <b>skills</b> · <b>projects</b> · <b>contact</b> · <b>resume</b><br>&nbsp; <b>theme light|dark|bw</b> · <b>coffee</b> · <b>sparks</b> · <b>glitch</b> · <b>clear</b> · <b>exit</b><br>&nbsp; …and one secret. Try <b>sudo hire amal</b>'); },
    about: function () { print(esc(DATA.about)); }, whoami: function () { print(esc(DATA.name) + ' · ' + esc(DATA.role) + ' · Wayanad, Kerala'); },
    skills: function () { SKILL_GROUPS.forEach(function (g) { print('<b>' + esc(g[0]) + '</b>: ' + esc(g[1].join(', '))); }); },
    projects: function () { DATA.projects.forEach(function (p, i) { print((i + 1) + '. <b>' + esc(p.title) + '</b> — ' + esc(p.desc) + (p.link ? '<br>&nbsp;&nbsp;&nbsp;<a href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.link) + '</a>' : '')); }); },
    experience: function () { EXPERIENCE.forEach(function (e) { print('<b>' + esc(e.title) + '</b> · ' + esc(e.meta)); }); },
    education: function () { EDUCATION.forEach(function (e) { print('<b>' + esc(e.title) + '</b> · ' + esc(e.meta)); }); },
    contact: function () { DATA.contact.forEach(function (c) { print(esc(c.label) + ': <a href="' + esc(c.href) + '" target="_blank" rel="noopener">' + esc(c.text) + '</a>'); }); },
    ls: function () { print('about.txt&nbsp; skills/&nbsp; projects/&nbsp; contact.txt&nbsp; resume.pdf'); },
    resume: function () { print('Downloading resume…', 'ok'); var a = document.createElement('a'); a.href = '/Amal-Johnson-CV.pdf'; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); },
    theme: function (a) { var t = a[0] === 'light' ? 'light' : a[0] === 'dark' ? 'dark' : (a[0] === 'bw' || a[0] === 'mono') ? 'bw' : null; if (!t) return print('usage: theme light|dark|bw', 'err'); setTheme(t); print('theme → ' + t, 'ok'); },
    coffee: function () { print('☕ brewing… check the mug', 'ok'); fx('coffee'); Sound.pop(); },
    sparks: function () { print('⚡ the server is not happy', 'ok'); fx('sparks'); },
    glitch: function () { print('reality.exe has stopped responding', 'ok'); glitchPage(2800); },
    clear: function () { out.innerHTML = ''; }, exit: function () { close(); }
  };
  function run(raw) {
    var line = raw.trim(); print('<span class="term-p">$</span> ' + esc(line)); if (!line) return;
    hist.push(line); hi = hist.length;
    var low = line.toLowerCase();
    if (low === 'sudo hire amal' || low === 'hire amal') {
      print('<b>✔ offer accepted</b> — Amal is on the way 🎉', 'ok'); confetti(); Sound.whoosh();
      setTimeout(function () { close(); var ct = document.getElementById('ct'); if (ct) ct.scrollIntoView({ behavior: 'smooth' }); }, 1600); return;
    }
    var parts = low.split(/\s+/), cmd = parts[0];
    if (C[cmd]) C[cmd](parts.slice(1)); else print('command not found: ' + esc(cmd) + ' — type <b>help</b>', 'err');
  }
  function open() {
    if (isOpen) return; isOpen = true; el.hidden = false;
    if (!welcomed) { welcomed = true; print('Welcome to <b>Amal\'s terminal</b>. Type <b>help</b> to see what it can do.'); }
    requestAnimationFrame(function () { el.classList.add('on'); input.focus(); }); Sound.pop();
  }
  function close() {
    if (!isOpen) return; isOpen = false; el.classList.remove('on'); input.blur();
    setTimeout(function () { if (!isOpen) el.hidden = true; }, 280); window.dispatchEvent(new Event('terminal-close'));
  }
  function onSubmit(e) { e.preventDefault(); run(input.value); input.value = ''; }
  function onKey(e) {
    Sound.click();
    if (e.key === 'Escape') { close(); } else if (e.key === 'ArrowUp') { if (hi > 0) { hi--; input.value = hist[hi]; } e.preventDefault(); } else if (e.key === 'ArrowDown') { if (hi < hist.length) { hi++; input.value = hist[hi] || ''; } e.preventDefault(); }
  }
  function onGlobal(e) {
    var tag = (e.target && e.target.tagName) || '';
    if (e.key === '`' && tag !== 'INPUT' && tag !== 'TEXTAREA') { e.preventDefault(); isOpen ? close() : open(); }
    else if (e.key === 'Escape' && isOpen) close();
  }
  form.addEventListener('submit', onSubmit); input.addEventListener('keydown', onKey); closeBtn.addEventListener('click', close);
  window.addEventListener('keydown', onGlobal); window.addEventListener('open-terminal', open);
  return function () {
    form.removeEventListener('submit', onSubmit); input.removeEventListener('keydown', onKey); closeBtn.removeEventListener('click', close);
    window.removeEventListener('keydown', onGlobal); window.removeEventListener('open-terminal', open); el.remove();
  };
}
