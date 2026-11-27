// Switch light / dark. Where supported, the new theme grows out of the bulb like a sunrise (View Transitions API).
export function setTheme(next, x, y) {
  var root = document.documentElement;
  if (root.dataset.theme === next) return;
  var apply = function () { root.dataset.theme = next; try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ } };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !reduce) {
    if (x == null) { x = innerWidth - 40; y = 36; }
    var t = document.startViewTransition(apply);
    t.ready.then(function () {
      var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 1000, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () { /* ignore */ });
  } else apply();
}
