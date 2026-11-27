import { DATA, EMAIL, SKILL_GROUPS, EDUCATION, EXPERIENCE, CERTS } from '../data';
import { Sound } from './sound';

// "Ask Amal's AI": a small chat. It answers instantly from the portfolio data; if the Express server has an
// ANTHROPIC_API_KEY it asks Claude through POST /api/ask instead (pass { api } to enable that).
function askLocal(q) {
  var s = q.toLowerCase();
  if (/^(hi|hello|hey)\b/.test(s)) return 'Hi! I can tell you about Amal’s skills, projects, experience, education, or how to reach him. What would you like to know?';
  if (/skill|stack|tech|language|framework|know|tool/.test(s)) return SKILL_GROUPS.map(function (g) { return g[0] + ': ' + g[1].join(', '); }).join('\n');
  if (/project|built|build|app|portfolio work|made/.test(s)) return DATA.projects.filter(function (p) { return p.stack.length > 1; }).map(function (p) { return '• ' + p.title + ': ' + p.desc + (p.link ? ' (' + p.link + ')' : ''); }).join('\n');
  if (/experience|job|employ|intern|support|embark/.test(s)) return EXPERIENCE.map(function (e) { return e.title + ' · ' + e.meta + '. ' + e.points.join(' '); }).join('\n');
  if (/educat|degree|study|college|univers|bca|certif|course/.test(s)) return 'Education: ' + EDUCATION.map(function (e) { return e.title + ' (' + e.meta + ')'; }).join('; ') + '. Certifications: ' + CERTS.map(function (c) { return c.title; }).join(', ') + '.';
  if (/avail|hire|open to|job offer|work with|looking/.test(s)) return 'Yes, Amal is open to Full Stack Developer roles. The quickest way is ' + EMAIL + ', or the contact form at the bottom of this page. You can also type "sudo hire amal" in the secret terminal 😉';
  if (/contact|email|reach|phone|linkedin|github|touch/.test(s)) return DATA.contact.map(function (c) { return c.label + ': ' + c.text; }).join('\n');
  if (/where|location|live|based|kerala|india/.test(s)) return 'Amal is based in Wayanad, Kerala, India.';
  if (/cv|resume/.test(s)) return 'You can download the CV from the hero section or the contact section.';
  if (/who|about|yourself|tell me/.test(s)) return DATA.about;
  return 'I’m a small assistant that only knows Amal’s portfolio. Try asking about his skills, projects, experience, education, or how to contact him.';
}

export function initAskAI(opts) {
  var api = opts && opts.api, history = [], busy = false, isOpen = false;
  var fab = document.createElement('button'); fab.type = 'button'; fab.className = 'ask-fab'; fab.setAttribute('aria-label', 'Ask Amal’s AI');
  fab.innerHTML = '<span class="ask-spark">✦</span><span class="ask-lab">Ask Amal’s AI</span>';
  var box = document.createElement('div'); box.className = 'ask'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Ask Amal’s AI');
  box.innerHTML = '<div class="ask-head"><span class="ask-spark">✦</span><b>Ask Amal’s AI</b><button type="button" aria-label="Close chat">×</button></div>' +
    '<div class="ask-msgs" aria-live="polite"></div>' +
    '<div class="ask-chips"></div>' +
    '<form class="ask-form"><input maxlength="300" placeholder="Ask about skills, projects, availability…" aria-label="Your question" autocomplete="off"><button type="submit" aria-label="Send">➤</button></form>';
  document.body.appendChild(fab); document.body.appendChild(box);
  var msgs = box.querySelector('.ask-msgs'), chips = box.querySelector('.ask-chips'), form = box.querySelector('form'), input = box.querySelector('input'), closeBtn = box.querySelector('.ask-head button');
  ['What are your skills?', 'Show me your projects', 'Are you available?', 'How can I contact you?'].forEach(function (c) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', function () { send(c); }); chips.appendChild(b);
  });
  function add(role, text) { var d = document.createElement('div'); d.className = 'ask-m ' + role; d.textContent = text; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
  function typeInto(d, text, done) {
    var i = 0; (function step() { i = Math.min(text.length, i + 2); d.textContent = text.slice(0, i); msgs.scrollTop = msgs.scrollHeight; if (i < text.length) setTimeout(step, 14); else done(); })();
  }
  function server(q) {
    if (api == null) return Promise.reject();
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 9000);
    return fetch(api + '/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, history: history.slice(-6) }), signal: ctl.signal })
      .then(function (r) { clearTimeout(to); return r.ok ? r.json() : Promise.reject(); })
      .then(function (d) { return d && d.reply ? d.reply : Promise.reject(); });
  }
  function send(q) {
    q = (q || '').trim(); if (!q || busy) return; busy = true; Sound.click();
    add('me', q); chips.hidden = true;
    var d = add('bot', '…'); d.classList.add('think');
    server(q).catch(function () { return askLocal(q); }).then(function (reply) {
      d.classList.remove('think'); history.push({ role: 'user', content: q }, { role: 'assistant', content: reply });
      typeInto(d, reply, function () { busy = false; });
    });
  }
  function open() { if (isOpen) return; isOpen = true; box.hidden = false; fab.classList.add('hide'); if (!msgs.children.length) add('bot', 'Hi, I’m Amal’s portfolio assistant ✦ Ask me anything about his work.'); requestAnimationFrame(function () { box.classList.add('on'); input.focus(); }); Sound.pop(); }
  function close() { if (!isOpen) return; isOpen = false; box.classList.remove('on'); fab.classList.remove('hide'); setTimeout(function () { if (!isOpen) box.hidden = true; }, 250); }
  function onSubmit(e) { e.preventDefault(); var v = input.value; input.value = ''; send(v); }
  function onKey(e) { Sound.click(); if (e.key === 'Escape') close(); }
  fab.addEventListener('click', open); closeBtn.addEventListener('click', close); form.addEventListener('submit', onSubmit); input.addEventListener('keydown', onKey);
  return function () { fab.remove(); box.remove(); };
}
