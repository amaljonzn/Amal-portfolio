// Project cards: hover (or tap "Live preview") and the live site scrolls inside a laptop / phone frame.
export function initDeviceFrames() {
  [].slice.call(document.querySelectorAll('.card[data-live]')).forEach(function (card) {
    if (card.__dev) return; card.__dev = true;
    var shot = card.querySelector('.shot'); if (!shot) return;
    var live = card.getAttribute('data-live'), phone = card.getAttribute('data-device') === 'phone', dev = null, fr = null, timer = 0, failTimer = 0;
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dev-btn'; btn.textContent = '▶ Live preview'; shot.appendChild(btn);
    function build() {
      dev = document.createElement('div'); dev.className = 'dev ' + (phone ? 'phone' : 'laptop');
      dev.innerHTML = '<div class="dev-screen"><div class="dev-page"><iframe tabindex="-1" referrerpolicy="no-referrer" title="Live preview"></iframe></div></div>' + (phone ? '' : '<div class="dev-base"></div>');
      shot.appendChild(dev);
      fr = dev.querySelector('iframe');
      var screen = dev.querySelector('.dev-screen'), page = dev.querySelector('.dev-page'), W = phone ? 390 : 1280, H = phone ? 780 : 800;
      page.style.width = W + 'px'; page.style.height = H + 'px'; fr.style.width = W + 'px'; fr.style.height = (H * 3) + 'px';
      fr.style.setProperty('--dy', '-' + (H * 2) + 'px');
      page.style.transform = 'scale(' + (screen.clientWidth / W).toFixed(4) + ')';
      fr.addEventListener('load', function () { dev.classList.add('loaded'); });
    }
    function show() { if (!dev) build(); if (!fr.getAttribute('src')) fr.src = live; dev.classList.add('on'); btn.textContent = '■ Close preview'; clearTimeout(failTimer); failTimer = setTimeout(function () { if (!dev.classList.contains('loaded')) hide(); }, 8000); }
    function hide() { if (dev) dev.classList.remove('on'); btn.textContent = '▶ Live preview'; }
    btn.addEventListener('click', function (e) { e.stopPropagation(); (dev && dev.classList.contains('on')) ? hide() : show(); });
    card.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(show, 450); });
    card.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(timer); hide(); });
  });
  return function () { };
}
