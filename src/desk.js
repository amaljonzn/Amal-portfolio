// 3D "levitating command desk" (three.js r128, framework-free). React mounts it in <DeskCanvas />.
// A floating glass desk with anti-gravity emitters, a glowing CPU reactor underneath, an ultra-wide curved
// screen, a levitating mug, a skills globe and a contact beacon. Click the glowing objects to explore.
import * as THREE from 'three';
import { DATA } from './data';
import { Sound } from './features/sound';
import heroUrl from './assets/hero.jpg';
import wallUrl from './assets/wall.jpg';

export function createDesk({ canvas, stage, onPick }) {
  var alive = true, raf = 0, visible = true;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AMBER = 0xd9a46b, CREAM = 0xe8d3b0, TOP = 2.0;
  var LIGHT = document.documentElement.getAttribute('data-theme') === 'light';   // light / dark theme (bulb button)
  var COPPER = 0x8a5a35, DARKBR = 0x473227, reg = [], redraws = [];
  function ACC() { return LIGHT ? COPPER : AMBER; }

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: devicePixelRatio <= 1.25 });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));   // capped for smooth scrolling on retina screens
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070504);
  scene.fog = new THREE.Fog(0x070504, 18, 52);
  var camera = new THREE.PerspectiveCamera(40, 1, .1, 120);
  var hemi = new THREE.HemisphereLight(0xffe7c4, 0x1a120c, .6); scene.add(hemi);
  var key = new THREE.DirectionalLight(0xfff0d8, .6); key.position.set(4, 9, 8); scene.add(key);

  var tickers = [], clickable = [], glow = {}, padPos = {};
  var rnd = (function () { var s = 11; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function mat(c) { return new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .7, metalness: .2 }); }
  function basic(c, extra) { return new THREE.MeshBasicMaterial(Object.assign({ color: c }, extra || {})); }
  function isAdd(x) { return !!(x && x.blending === THREE.AdditiveBlending); }
  function acc(extra) { var m = basic(AMBER, extra); reg.push({ m: m, dk: AMBER, lt: COPPER, add: isAdd(extra) }); return m; }
  function cre(extra) { var m = basic(CREAM, extra); reg.push({ m: m, dk: CREAM, lt: DARKBR, add: isAdd(extra) }); return m; }
  function thm(m, dk, lt) { reg.push({ m: m, dk: dk, lt: lt }); return m; }
  function add(g, p) { (p || scene).add(g); return g; }
  function cyl(rt, rb, h, c, x, y, z, p, seg) { var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 16), mat(c)); m.position.set(x, y, z); return add(m, p); }
  function box(w, h, d, c, x, y, z, p) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); return add(m, p); }
  function canvasTex(w, h, draw, live) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h, LIGHT); var tx = new THREE.CanvasTexture(cv); if (live) redraws.push({ t: tx, draw: draw, w: w, h: h }); return tx; }
  function tag(o, sec) { o.userData.section = sec; clickable.push(o); }
  function rrect(P, w, d, r) {
    var s = new P(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r);
    s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  function flat(geo, y) { geo.rotateX(-Math.PI / 2); geo.translate(0, y, 0); return geo; }

  // ---- environment: scrolling amber grid floor, dim code wall, your photos as wall panels ----
  var floorTex = canvasTex(512, 512, function (g, w, h, light) {
    g.fillStyle = light ? '#ece0c8' : '#0b0806'; g.fillRect(0, 0, 512, 512); g.strokeStyle = light ? 'rgba(138,90,53,.4)' : 'rgba(217,164,107,.4)'; g.lineWidth = 2;
    for (var i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  }, true);
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(12, 12);
  var floor = new THREE.Mesh(new THREE.CircleGeometry(34, 64), new THREE.MeshBasicMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  tickers.push(function (t) { if (!reduce) floorTex.offset.y = -t * .06; });

  var codeLines = ['const app = express();', 'app.use(cors());', 'mongoose.connect(URI);', 'export default function App() {', 'useEffect(() => { load(); }, []);', 'router.post("/api/contact", save);', '<Hero /><Stage />', 'git commit -m "ship it"', 'npm run build && deploy', 'await Project.find().sort({ order: 1 });', 'res.status(201).json({ ok: true });', 'while (alive) { learn(); build(); }'];
  var wallTex = canvasTex(1024, 512, function (g, w, h, light) {
    var r = (function () { var s = 5; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
    g.fillStyle = light ? '#f0e4cd' : '#070504'; g.fillRect(0, 0, w, h); g.font = '15px monospace';
    for (var i = 0; i < 60; i++) { g.fillStyle = (light ? 'rgba(110,74,45,' : 'rgba(217,164,107,') + (.08 + r() * .2) + ')'; g.fillText(codeLines[i % codeLines.length], r() * w * .85, 14 + (i * 9) % h); }
  }, true);
  var wall = new THREE.Mesh(new THREE.PlaneGeometry(70, 22), new THREE.MeshBasicMaterial({ map: wallTex })); wall.position.set(0, 8, -11); scene.add(wall);
  function panel(url, x, y, w, h) {
    var fr = new THREE.Mesh(new THREE.PlaneGeometry(w + .2, h + .2), acc()); fr.position.set(x, y, -10.6); scene.add(fr);
    var pm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(0x2a1a10)); pm.position.set(x, y, -10.55); scene.add(pm);
    new THREE.TextureLoader().load(url, function (t) { pm.material.map = t; pm.material.color.setHex(0xffffff); pm.material.needsUpdate = true; });
  }
  panel(wallUrl, -9, 6.5, 3.2, 4.8); panel(heroUrl, 9, 6.5, 3.8, 4.75);

  // ---- the levitating desk ----
  var deskG = new THREE.Group(); scene.add(deskG);
  var hoverL = new THREE.PointLight(0xffc36b, .6, 7); hoverL.position.set(0, TOP + 1.4, 1.2); deskG.add(hoverL);   // one light follows the hovered object
  var topMesh = new THREE.Mesh(
    flat(new THREE.ExtrudeGeometry(rrect(THREE.Shape, 6.6, 2.6, .55), { depth: .12, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 14 }), TOP - .16),
    new THREE.MeshStandardMaterial({ color: 0x1b130d, roughness: .22, metalness: .75 }));
  deskG.add(topMesh);
  var rimShape = rrect(THREE.Shape, 6.78, 2.78, .62); rimShape.holes.push(rrect(THREE.Path, 6.6, 2.6, .55));
  deskG.add(new THREE.Mesh(flat(new THREE.ExtrudeGeometry(rimShape, { depth: .05, bevelEnabled: false, curveSegments: 14 }), TOP - .27), acc()));
  deskG.add(new THREE.Mesh(flat(new THREE.ExtrudeGeometry(rrect(THREE.Shape, 6.3, 2.3, .5), { depth: .04, bevelEnabled: false, curveSegments: 12 }), TOP - .3), basic(0x2a1a10)));

  // anti-gravity emitters at the four corners: discs, light beams, glowing floor rings
  var beams = [];
  [[-2.7, -.85], [2.7, -.85], [-2.7, .85], [2.7, .85]].forEach(function (p) {
    cyl(.34, .4, .1, 0x15100c, p[0], 1.62, p[1], deskG, 24);
    var tor = new THREE.Mesh(new THREE.TorusGeometry(.34, .025, 8, 36), acc()); tor.rotation.x = Math.PI / 2; tor.position.set(p[0], 1.56, p[1]); deskG.add(tor);
    var beam = new THREE.Mesh(new THREE.CylinderGeometry(.3, .62, 1.5, 24, 1, true), acc({ transparent: true, opacity: .09, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.position.set(p[0], .8, p[1]); scene.add(beam); beams.push(beam);
    var fr = new THREE.Mesh(new THREE.RingGeometry(.5, .66, 40), acc({ transparent: true, opacity: .8, side: THREE.DoubleSide })); fr.rotation.x = -Math.PI / 2; fr.position.set(p[0], .02, p[1]); scene.add(fr);
  });
  tickers.push(function (t) { beams.forEach(function (b, i) { b.material.opacity = reduce ? .09 : .07 + Math.sin(t * 2 + i) * .03; }); });

  // CPU reactor hanging under the desk: glass cylinder, spinning fans, glowing core
  var cpu = new THREE.Group(); cpu.position.set(0, 1.0, 0); deskG.add(cpu);
  cpu.add(new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1.0, 28, 1, true), acc({ transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })));
  cyl(.58, .58, .07, 0x15100c, 0, .54, 0, cpu, 28); cyl(.58, .58, .07, 0x15100c, 0, -.54, 0, cpu, 28);
  var core = new THREE.Mesh(new THREE.IcosahedronGeometry(.27, 1), new THREE.MeshStandardMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: .95, flatShading: true })); cpu.add(core);
  var shell = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 1), cre({ wireframe: true, transparent: true, opacity: .4 })); cpu.add(shell);
  var fans = [-.3, .3].map(function (y) {
    var f = new THREE.Group(); f.position.y = y; cpu.add(f);
    var r = new THREE.Mesh(new THREE.TorusGeometry(.36, .015, 8, 32), acc()); r.rotation.x = Math.PI / 2; f.add(r);
    for (var b = 0; b < 6; b++) { var arm = new THREE.Group(); arm.rotation.y = b / 6 * Math.PI * 2; f.add(arm); box(.3, .012, .07, 0x4a3626, .2, 0, 0, arm); }
    return f;
  });
  var cpuL = new THREE.PointLight(0xffc36b, 1.8, 7); cpuL.position.set(0, .9, .6); deskG.add(cpuL);
  tickers.push(function (t) {
    if (reduce) return; core.rotation.y = t * .7; core.rotation.x = t * .35; shell.rotation.y = -t * .4;
    fans.forEach(function (f, i) { f.rotation.y = t * (i ? 5 : -6); });
  });

  // ---- per-object glow pads, lights and click targets ----
  function pad(sec, x, z, y, r) {
    var ring = new THREE.Mesh(new THREE.TorusGeometry(r, .022, 8, 48), acc()); ring.rotation.x = Math.PI / 2; ring.position.set(x, TOP + .012, z); deskG.add(ring); glow[sec] = ring.material;
    padPos[sec] = new THREE.Vector3(x, TOP + 1.4, z + 1.2);
    var h = new THREE.Mesh(new THREE.SphereGeometry(r + .5, 8, 8), basic(0, { transparent: true, opacity: 0, depthWrite: false })); h.position.set(x, y, z); tag(h, sec); deskG.add(h);
  }
  function terminal(w, h, lines) {
    return canvasTex(w, h, function (g) {
      g.fillStyle = '#0b0806'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1b130c'; g.fillRect(0, 0, w, 40); ['#c0392b', '#d9a46b', '#8a6a48'].forEach(function (c, i) { g.fillStyle = c; g.beginPath(); g.arc(24 + i * 24, 20, 7, 0, 6.283); g.fill(); });
      g.fillStyle = '#8a6a48'; g.font = '16px monospace'; g.fillText('amal@portfolio:~/projects', 120, 26);
      g.font = 'bold 34px monospace'; lines.forEach(function (l, i) { g.fillStyle = i % 2 ? '#e8d3b0' : '#d9a46b'; g.fillText(l, 28, 100 + i * 52); });
      g.fillStyle = '#d9a46b'; g.fillRect(28, 100 + lines.length * 52 - 24, 16, 30);
    });
  }

  // PROJECTS: ultra-wide curved screen floating above the desk
  (function () {
    pad('projects', 0, -.55, TOP + 1.2, .75);
    var mon = new THREE.Group(); mon.position.set(0, TOP + .25, -.55); deskG.add(mon);
    cyl(.5, .55, .04, 0x15100c, 0, 0, 0, mon, 28);
    var stem = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .5, 10), acc({ transparent: true, opacity: .55 })); stem.position.y = .25; mon.add(stem);
    var R = 4.2, hb = .5, hs = .47, H = 1.5;
    var sh = new THREE.Shape();
    sh.absarc(0, -R, R + .12, Math.PI / 2 - hb, Math.PI / 2 + hb, false);
    sh.absarc(0, -R, R, Math.PI / 2 + hb, Math.PI / 2 - hb, true);
    var bg = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false, curveSegments: 32 });
    bg.rotateX(-Math.PI / 2); bg.translate(0, -H / 2, 0);
    var body = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ color: 0x1d160f, roughness: .35, metalness: .6 }));
    body.position.y = .95; mon.add(body); tag(body, 'projects');
    var tx = terminal(1024, 362, ['$ ls projects/'].concat(DATA.projects.slice(0, 3).map(function (p) { return '> ' + p.title.slice(0, 28); })).concat(['status: online_']));
    tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = -1; tx.offset.x = 1;
    var s1 = new THREE.Mesh(new THREE.CylinderGeometry(R - .02, R - .02, H - .16, 40, 1, true, Math.PI - hs, hs * 2), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide }));
    s1.position.set(0, .95, R); mon.add(s1); tag(s1, 'projects');
  })();

  // ABOUT: levitating coffee mug with steam
  (function () {
    pad('about', -1.8, .75, TOP + .55, .42);
    var g = new THREE.Group(); g.position.set(-1.8, TOP + .6, .75); deskG.add(g);
    var m = cyl(.17, .15, .32, 0xa0522d, 0, 0, 0, g, 18); tag(m, 'about'); m.userData.egg = 'mug';
    cyl(.14, .14, .01, 0x1a0f08, 0, .165, 0, g, 18);
    var hd = new THREE.Mesh(new THREE.TorusGeometry(.1, .026, 8, 14, Math.PI), mat(0xa0522d)); hd.rotation.z = -Math.PI / 2; hd.position.x = .2; g.add(hd); tag(hd, 'about'); hd.userData.egg = 'mug';
    var steam = [0, 1, 2].map(function (i) { var s = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), basic(0xffffff, { transparent: true, opacity: 0 })); s.userData.o = i / 3; g.add(s); return s; });
    tickers.push(function (t) {
      if (reduce) return; g.position.y = TOP + .6 + Math.sin(t * 1.2) * .06; g.rotation.y = t * .5;
      steam.forEach(function (s) { var k = ((t / 2.6) + s.userData.o) % 1; s.position.set(Math.sin(k * 6 + s.userData.o * 9) * .04, .25 + k * .5, 0); s.material.opacity = (1 - k) * .32; s.scale.setScalar(1 + k * 2); });
    });
  })();

  // SKILLS: wireframe globe with M-E-R-N cubes in orbit
  (function () {
    pad('skills', 2.3, .1, TOP + 1.0, .6);
    var g = new THREE.Group(); g.position.set(2.3, TOP + 1.05, .1); deskG.add(g);
    var stalk = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.0, 8), acc({ transparent: true, opacity: .35 })); stalk.position.set(2.3, TOP + .5, .1); deskG.add(stalk);
    var globe = new THREE.Mesh(new THREE.IcosahedronGeometry(.52, 1), acc({ wireframe: true })); g.add(globe); tag(globe, 'skills');
    g.add(new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 12), new THREE.MeshStandardMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: .8 })));
    var ring = new THREE.Mesh(new THREE.TorusGeometry(.85, .01, 8, 64), basic(CREAM)); g.add(ring);
    var cubes = ['M', 'E', 'R', 'N'].map(function (ch, i) {
      var tex = canvasTex(128, 128, function (c, w, h) {
        c.fillStyle = '#1b120c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9a46b'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10);
        c.fillStyle = '#e8d3b0'; c.font = 'bold 84px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 64, 70);
      });
      var cb = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), new THREE.MeshStandardMaterial({ map: tex, roughness: .5 }));
      cb.userData.a = i / 4 * Math.PI * 2; g.add(cb); tag(cb, 'skills'); return cb;
    });
    tickers.push(function (t) {
      cubes.forEach(function (cb, i) { var a = cb.userData.a + (reduce ? 0 : t * .8); cb.position.set(Math.cos(a) * .85, Math.sin(t * 1.2 + i) * .1, Math.sin(a) * .85); cb.rotation.y = reduce ? 0 : t; });
      globe.rotation.y = reduce ? 0 : t * .5; ring.rotation.x = reduce ? 0 : t * .6; g.position.y = TOP + 1.05 + (reduce ? 0 : Math.sin(t * 1.1 + 1) * .06);
    });
  })();

  // CONTACT: signal beacon sending pulses
  (function () {
    pad('contact', -3.0, -.15, TOP + 1.2, .45);
    var g = new THREE.Group(); g.position.set(-3.0, TOP, -.15); deskG.add(g);
    var pole = cyl(.05, .13, 1.7, 0x2a2018, 0, .85, 0, g, 8); tag(pole, 'contact');
    box(.5, .03, .03, 0x4a3626, 0, .55, 0, g); box(.34, .03, .03, 0x4a3626, 0, 1.0, 0, g);
    var orb = new THREE.Mesh(new THREE.SphereGeometry(.24, 16, 16), new THREE.MeshStandardMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: .9 })); orb.position.y = 2.0; g.add(orb); tag(orb, 'contact');
    var pulses = [0, 1, 2].map(function () { var r = new THREE.Mesh(new THREE.TorusGeometry(.4, .012, 8, 48), acc({ transparent: true })); r.rotation.x = Math.PI / 2; r.position.y = 2.0; g.add(r); return r; });
    tickers.push(function (t) {
      orb.position.y = 2.0 + (reduce ? 0 : Math.sin(t * 1.3) * .07);
      pulses.forEach(function (r, i) { var k = reduce ? i / 3 : ((t * .5) + i / 3) % 1; r.scale.setScalar(1 + k * 3.2); r.material.opacity = (1 - k) * .8; r.position.y = orb.position.y; });
    });
  })();

  // holographic keyboard + mouse, floating sticky notes
  (function () {
    var kb = canvasTex(256, 90, function (g, w, h) {
      g.strokeStyle = 'rgba(217,164,107,.9)'; g.lineWidth = 2;
      for (var r = 0; r < 4; r++) for (var c = 0; c < 13; c++) g.strokeRect(6 + c * 19, 6 + r * 19, 16, 16);
    });
    var k = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .67), basic(0xffffff, { map: kb, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    k.rotation.x = -Math.PI / 2; k.position.set(-.2, TOP + .015, .8); deskG.add(k);
    tickers.push(function (t) { k.material.opacity = reduce ? .8 : .65 + Math.sin(t * 2) * .2; });
    var mouse = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .05, 16), acc()); mouse.scale.z = 1.5; mouse.position.set(1.15, TOP + .03, .85); deskG.add(mouse);
    function note(x, y, z, col, lines, rz) {
      var tx = canvasTex(128, 128, function (g, w, h) {
        g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a10'; g.font = 'bold 20px monospace'; g.textAlign = 'center';
        lines.forEach(function (l, i) { g.fillText(l, 64, 56 + i * 26); });
      });
      var m = new THREE.Mesh(new THREE.BoxGeometry(.34, .34, .012), basic(0xffffff, { map: tx })); m.position.set(x, y, z); m.rotation.z = rz; m.userData.y = y; m.userData.o = rnd() * 6; deskG.add(m); return m;
    }
    var notes = [note(-2.35, TOP + 1.55, -.2, '#f5c26b', ['TODO', 'ship it'], .12), note(2.4, TOP + 1.75, -.3, '#e8d3b0', ['git push', '--force?'], -.1), note(-1.2, TOP + 2.2, -.7, '#d9a46b', ['coffee', '++'], .08), note(1.3, TOP + 2.25, -.8, '#f0b8a0', ['404', 'brain'], -.07)];
    tickers.push(function (t) { if (reduce) return; notes.forEach(function (n) { n.position.y = n.userData.y + Math.sin(t * .9 + n.userData.o) * .07; }); });
  })();

  // ---- cables from the CPU to the objects, with travelling data packets ----
  function link(x, z) {
    var curve = new THREE.CatmullRomCurve3([[0, 1.5, 0], [x * .3, 1.62, -1.2], [x * .8, 1.75, -1.55], [x, TOP + .05, z - .1], [x, TOP + .05, z]].map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    deskG.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .018, 6, false), acc({ transparent: true, opacity: .8 })));
    var pk = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 8), thm(basic(0xfff1d0), 0xfff1d0, DARKBR)); deskG.add(pk);
    var sp = .12 + rnd() * .1, o = rnd();
    tickers.push(function (t) { pk.position.copy(curve.getPoint(reduce ? o : ((t * sp + o) % 1))); });
  }
  link(0, -.55); link(2.3, .1); link(-3.0, -.15);

  // ---- small callouts: a thin line with an arrow pointing at each object, plus a tiny label ----
  var arrows = {};
  function callout(sec, text, ax, ay, az, lx, ly, lz) {
    var a = new THREE.Vector3(ax, ay, az), l = new THREE.Vector3(lx, ly, lz);
    var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([l, a]), new THREE.LineBasicMaterial({ color: 0xf5efe4, depthTest: false }));
    var dot = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 12), new THREE.MeshBasicMaterial({ color: 0xf5efe4, depthTest: false }));
    dot.position.copy(a); line.renderOrder = 9; dot.renderOrder = 9; deskG.add(line); deskG.add(dot);
    arrows[sec] = { setColor: function (c) { line.material.color.setHex(c); dot.material.color.setHex(c); } };
    // big, bold label that is always drawn on top so it can never be hidden behind the objects
    var tx = canvasTex(512, 128, function (g, w, h, light) {
      g.font = '44px "Press Start 2P", "JetBrains Mono", monospace'; g.textBaseline = 'middle';
      g.shadowColor = light ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.85)'; g.shadowBlur = 10; g.fillStyle = light ? '#14100c' : '#ffffff';
      var sp = 6, tw = 0, i; for (i = 0; i < text.length; i++) tw += g.measureText(text[i]).width + sp; var x = (w - tw + sp) / 2;
      for (i = 0; i < text.length; i++) { g.fillText(text[i], x, h / 2); x += g.measureText(text[i]).width + sp; }
    }, true);
    var sp2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false }));
    sp2.renderOrder = 10; sp2.position.set(lx, ly + .3, lz); sp2.scale.set(2.4, .6, 1); tag(sp2, sec); deskG.add(sp2);
  }
  callout('about', 'ABOUT', -1.8, TOP + .98, .75, -1.6, 4.75, .9);
  callout('projects', 'PROJECTS', 0, 4.02, -.55, .5, 5.15, -.55);
  callout('skills', 'SKILLS', 2.3, TOP + 1.7, .1, 2.4, 5.55, .3);
  callout('contact', 'CONTACT', -3.0, TOP + 2.32, -.15, -2.6, 5.55, -.15);


  // ---- extra detail: circuit traces on the desk, floor radar, running lights and satellites ----
  function addLayer(w, h, tex, y, opacity) {
    var m = basic(0xffffff, { map: tex, transparent: true, opacity: opacity, depthWrite: false, blending: THREE.AdditiveBlending });
    reg.push({ m: m, dk: 0xffffff, lt: 0xffffff, add: true });
    var p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; p.position.y = y; return p;
  }
  var circuit = canvasTex(1024, 380, function (g, w, h, light) {
    var r = (function () { var s = 9; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
    g.strokeStyle = light ? 'rgba(138,90,53,.8)' : 'rgba(217,164,107,.75)'; g.fillStyle = g.strokeStyle; g.lineWidth = 2.5;
    for (var i = 0; i < 46; i++) {
      var x = Math.round(r() * w / 32) * 32, y = Math.round(r() * h / 32) * 32; g.beginPath(); g.moveTo(x, y);
      for (var k = 0; k < 3; k++) { if (r() < .5) x += (r() < .5 ? -1 : 1) * Math.round(1 + r() * 4) * 32; else y += (r() < .5 ? -1 : 1) * Math.round(1 + r() * 3) * 32; g.lineTo(x, y); }
      g.stroke(); g.beginPath(); g.arc(x, y, 6, 0, 6.283); g.fill();
    }
  }, true);
  deskG.add(addLayer(6.2, 2.3, circuit, TOP + .006, .5));

  var radar = canvasTex(1024, 1024, function (g, w, h, light) {
    g.translate(w / 2, h / 2); g.strokeStyle = light ? 'rgba(138,90,53,.7)' : 'rgba(217,164,107,.6)'; g.lineWidth = 3;
    [500, 410, 300].forEach(function (r) { g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke(); });
    for (var a = 0; a < 120; a++) { g.save(); g.rotate(a / 120 * 6.283); g.beginPath(); g.moveTo(500, 0); g.lineTo(a % 5 ? 485 : 462, 0); g.stroke(); g.restore(); }
  }, true);
  var radarMesh = addLayer(11, 11, radar, .04, .55); scene.add(radarMesh);
  tickers.push(function (t) { if (!reduce) radarMesh.rotation.z = t * .06; });

  function orbitPos(u, A, B, n, out) { var c = Math.cos(u), s = Math.sin(u), e = 2 / n; out.x = A * Math.sign(c) * Math.pow(Math.abs(c), e); out.z = B * Math.sign(s) * Math.pow(Math.abs(s), e); }
  var runners = [0, 1, 2].map(function (i) { var m = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 10), acc()); m.userData.o = i / 3 * 6.283; deskG.add(m); return m; });
  var sats = [0, 1].map(function (i) {
    var g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 10), cre()));
    var ring = new THREE.Mesh(new THREE.TorusGeometry(.14, .008, 6, 24), acc()); ring.rotation.x = Math.PI / 2.4; g.add(ring);
    g.userData.o = i * 3.1416; g.userData.ring = ring; deskG.add(g); return g;
  });
  var tmp = { x: 0, z: 0 };
  tickers.push(function (t) {
    var k = reduce ? 0 : t;
    runners.forEach(function (m) { orbitPos(m.userData.o + k * .7, 3.42, 1.42, 7, tmp); m.position.set(tmp.x, TOP - .25, tmp.z); });
    sats.forEach(function (g, i) { var u = g.userData.o + k * .35; g.position.set(Math.cos(u) * 4.1, TOP + .95 + Math.sin(u * 2) * .25, Math.sin(u) * 2.0); g.userData.ring.rotation.z = k * 2; });
  });

  // ---- big server rack on the left, with blinking lights, a live log screen and electric sparks ----
  var SX = -4.4, SZ = -.4, srv = new THREE.Group(); srv.position.set(SX, 0, SZ); scene.add(srv);
  tag(box(1.3, 3.6, 1.1, 0x15100c, 0, 1.8, 0, srv), 'server');
  box(1.4, .12, 1.2, 0x2a2018, 0, 3.66, 0, srv); box(1.4, .14, 1.2, 0x2a2018, 0, .07, 0, srv);
  var frontTex = canvasTex(320, 880, function (g, w, h) {
    g.fillStyle = '#100b08'; g.fillRect(0, 0, w, h);
    for (var u = 0; u < 9; u++) {
      var y = 8 + u * 97;
      g.fillStyle = '#1b130d'; g.fillRect(12, y, w - 24, 88); g.strokeStyle = 'rgba(217,164,107,.35)'; g.lineWidth = 2; g.strokeRect(12, y, w - 24, 88);
      for (var v = 0; v < 8; v++) { g.fillStyle = 'rgba(217,164,107,.22)'; g.fillRect(24 + v * 14, y + 46, 8, 32); }
      g.fillStyle = '#6b4a33'; [[22, y + 10], [w - 22, y + 10], [22, y + 78], [w - 22, y + 78]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 3.5, 0, 6.283); g.fill(); });
      g.fillStyle = 'rgba(232,211,176,.6)'; g.font = '14px monospace'; g.fillText('NODE-0' + (u + 1), 24, y + 32);
    }
  });
  var fp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 3.3), new THREE.MeshBasicMaterial({ map: frontTex })); fp.position.set(0, 1.85, .565); srv.add(fp); tag(fp, 'server');
  function lx(cx) { return -.6 + cx / 320 * 1.2; } function ly(cy) { return 3.5 - cy / 880 * 3.3; }
  var srvLeds = [];
  for (var su = 0; su < 9; su++) for (var sk = 0; sk < 3; sk++) {
    var lm = new THREE.MeshBasicMaterial({ color: 0x39ff88 }), led = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .03), lm);
    led.position.set(lx(226 + sk * 26), ly(8 + su * 97 + 22), .59); srv.add(led); srvLeds.push({ m: lm, s: .8 + rnd() * 3, o: rnd() * 6, g: rnd() < .8 });
  }
  var logCv = document.createElement('canvas'); logCv.width = 256; logCv.height = 80; var logTex = new THREE.CanvasTexture(logCv);
  var logLines = ['GET /api/projects 200', 'POST /api/contact 201', 'db.find() ok', 'deploy: success', 'cpu 42%  mem 61%', 'jwt verified', 'build #128 passed'], logShown = ['', '', '', ''], nextLog = 0;
  function drawLog() { var g = logCv.getContext('2d'); g.fillStyle = '#080503'; g.fillRect(0, 0, 256, 80); g.font = '13px monospace'; logShown.forEach(function (l, i) { g.fillStyle = i === 3 ? '#e8d3b0' : '#d9a46b'; g.fillText('> ' + l, 6, 16 + i * 18); }); logTex.needsUpdate = true; }
  drawLog();
  var logScr = new THREE.Mesh(new THREE.PlaneGeometry(.66, .21), new THREE.MeshBasicMaterial({ map: logTex })); logScr.position.set(-.18, 3.305, .585); srv.add(logScr);
  var srvFans = [-.3, .3].map(function (x) {
    var f = new THREE.Group(); f.position.set(x, 3.74, 0); srv.add(f);
    f.add(new THREE.Mesh(new THREE.TorusGeometry(.22, .014, 8, 28), acc()));
    for (var b = 0; b < 5; b++) { var arm = new THREE.Group(); arm.rotation.y = b / 5 * Math.PI * 2; f.add(arm); box(.2, .012, .06, 0x4a3626, .12, 0, 0, arm); }
    return f;
  });
  var srvRing = new THREE.Mesh(new THREE.RingGeometry(.85, .98, 40), acc({ transparent: true, opacity: .8, side: THREE.DoubleSide })); srvRing.rotation.x = -Math.PI / 2; srvRing.position.set(SX, .05, SZ); scene.add(srvRing);
  glow.server = srvRing.material; padPos.server = new THREE.Vector3(SX + .4, 2.2, SZ + 1.4);
  callout('server', 'TERMINAL', SX, 3.85, SZ, SX - .35, 5.0, SZ);
  var srvL = new THREE.PointLight(0xffc36b, .9, 7); srvL.position.set(SX + .4, 2.2, SZ + 1.4); scene.add(srvL);
  // thick cables from the rack to the CPU under the desk, with data packets
  function floorCable(pts, c, pk) {
    var curve = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 50, .035, 6, false), mat(c)));
    var p = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 8), thm(basic(pk), pk, DARKBR)); scene.add(p);
    var sp = .1 + rnd() * .08, o = rnd(); tickers.push(function (t) { p.position.copy(curve.getPoint(reduce ? o : ((t * sp + o) % 1))); });
  }
  floorCable([[-3.75, .45, -.3], [-3.0, .12, .5], [-1.6, .14, .75], [-.9, .5, .4], [-.55, .95, .05]], 0xd9a46b, 0xfff1d0);
  floorCable([[-3.75, .7, -.3], [-3.1, .2, .65], [-1.7, .2, .95], [-.85, .6, .5], [-.5, 1.05, .1]], 0x6b4a33, 0xe8d3b0);

  // electric sparks: particles flying out of the rack + occasional lightning arcs with a light flash
  var SP = 110, spPos = new Float32Array(SP * 3), spVel = new Float32Array(SP * 3), spLife = new Float32Array(SP), spGeo = new THREE.BufferGeometry();
  var EM = [[SX - .35, 3.8, SZ], [SX + .35, 3.8, SZ], [SX + .68, 1.4, SZ + .45], [SX - .3, .9, SZ + .62], [SX + .1, 2.6, SZ + .6]];
  for (var si = 0; si < SP; si++) { spLife[si] = -rnd() * 2.5; spPos[si * 3 + 1] = -50; }
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  var spMat = new THREE.PointsMaterial({ color: 0xffe2a8, size: .09, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending });
  reg.push({ m: spMat, dk: 0xffe2a8, lt: 0xd2691e, add: true });
  var sparks = new THREE.Points(spGeo, spMat); sparks.frustumCulled = false; scene.add(sparks);
  var arcPts = new Float32Array(30), arcGeo = new THREE.BufferGeometry(); arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPts, 3));
  var arcMat = new THREE.LineBasicMaterial({ color: 0xfff3d0 }); reg.push({ m: arcMat, dk: 0xfff3d0, lt: 0xb45309 });
  var arc = new THREE.Line(arcGeo, arcMat); arc.frustumCulled = false; arc.visible = false; scene.add(arc);
  var sparkL = new THREE.PointLight(0xffd9a0, 0, 8); sparkL.position.set(SX, 2.4, SZ + 1.2); scene.add(sparkL);
  var lastT = 0, nextArc = 1.5, arcT = 0;
  tickers.push(function (t) {
    var dt = Math.min(.05, Math.max(0, t - lastT)); lastT = t;
    if (reduce) { sparks.visible = false; return; }
    srvLeds.forEach(function (l) { l.m.color.setHex(Math.sin(t * l.s + l.o) < 0 ? 0x123a26 : (l.g ? 0x39ff88 : 0xd9a46b)); });
    srvFans.forEach(function (f, i) { f.rotation.y = t * (i ? 7 : -8); });
    if (t > nextLog) { nextLog = t + .8; logShown.shift(); logShown.push(logLines[Math.floor(rnd() * logLines.length)]); drawLog(); }
    for (var i = 0; i < SP; i++) {
      var j = i * 3;
      if (spLife[i] < 0) {
        spLife[i] += dt;
        if (spLife[i] >= 0) { var e = EM[Math.floor(rnd() * EM.length)]; spPos[j] = e[0]; spPos[j + 1] = e[1]; spPos[j + 2] = e[2]; var bf = burst > 0 ? 2.2 : 1; spVel[j] = (rnd() - .5) * 2.6 * bf; spVel[j + 1] = (.8 + rnd() * 2.4) * bf; spVel[j + 2] = (rnd() - .2) * 1.8 * bf; spLife[i] = .35 + rnd() * .6; }
      } else {
        spVel[j + 1] -= 5 * dt; spPos[j] += spVel[j] * dt; spPos[j + 1] += spVel[j + 1] * dt; spPos[j + 2] += spVel[j + 2] * dt;
        if (spPos[j + 1] < .02) { spPos[j + 1] = .02; spVel[j + 1] *= -.35; }
        spLife[i] -= dt; if (spLife[i] <= 0) { spLife[i] = -(.4 + rnd() * 2.2); spPos[j + 1] = -50; }
      }
    }
    spGeo.attributes.position.needsUpdate = true;
    if (t > nextArc) {
      arcT = .14; nextArc = t + 1.2 + rnd() * 2.8;
      var a = EM[Math.floor(rnd() * 2)], b = [SX + (rnd() - .5) * 2.4, .05 + rnd() * .3, SZ + .4 + rnd() * 1.6];
      for (var k = 0; k < 10; k++) { var u = k / 9, jj = (k === 0 || k === 9) ? 0 : .22; arcPts[k * 3] = a[0] + (b[0] - a[0]) * u + (rnd() - .5) * jj; arcPts[k * 3 + 1] = a[1] + (b[1] - a[1]) * u + (rnd() - .5) * jj; arcPts[k * 3 + 2] = a[2] + (b[2] - a[2]) * u + (rnd() - .5) * jj; }
      arcGeo.attributes.position.needsUpdate = true;
    }
    if (arcT > 0) { arcT -= dt; arc.visible = true; sparkL.intensity = 3.2 * (.5 + rnd() * .5); } else { arc.visible = false; sparkL.intensity *= .8; }
  });

  // desk bobs gently, like it is hovering
  tickers.push(function (t) { if (reduce) return; deskG.position.y = Math.sin(t * .8) * .05; deskG.rotation.z = Math.sin(t * .5) * .004; });

  // ---- data rain + floating code glyphs ----
  var N = 420, rp = new Float32Array(N * 3), rs = new Float32Array(N);
  for (var di = 0; di < N; di++) { rp[di * 3] = (rnd() - .5) * 26; rp[di * 3 + 1] = rnd() * 10; rp[di * 3 + 2] = -9 + rnd() * 12; rs[di] = .01 + rnd() * .03; }
  var rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  scene.add(new THREE.Points(rg, thm(new THREE.PointsMaterial({ color: AMBER, size: .07, transparent: true, opacity: .75, depthWrite: false }), AMBER, COPPER)));
  tickers.push(function () {
    if (reduce) return; var a = rg.attributes.position;
    for (var q = 0; q < N; q++) { var y = a.getY(q) - rs[q]; a.setY(q, y < 0 ? 10 : y); }
    a.needsUpdate = true;
  });
  var GLY = ['{ }', '</>', '=>', '( )', '[ ]', 'npm', 'git', 'JSX', '01', 'API', 'DB', '#'], sprites = [];
  GLY.forEach(function (txt, i) {
    var tex = canvasTex(128, 128, function (g, w, h, light) {
      g.font = 'bold ' + (txt.length > 2 ? 40 : 56) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = light ? 'rgba(255,255,255,.8)' : 'rgba(217,164,107,.9)'; g.shadowBlur = 14; g.fillStyle = light ? (i % 3 ? '#473227' : '#8a5a35') : (i % 3 ? '#e8d3b0' : '#d9a46b'); g.fillText(txt, 64, 64);
    }, true);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: .8, depthWrite: false }));
    var x = (i % 2 === 0 ? -1 : 1) * (5.5 + rnd() * 4);
    sp.position.set(x, 1 + rnd() * 6, -4 + rnd() * 4); sp.scale.set(.9, .9, 1);
    sp.userData = { y: sp.position.y, o: rnd() * 6, s: .4 + rnd() * .5 }; scene.add(sp); sprites.push(sp);
  });
  tickers.push(function (t) { if (reduce) return; sprites.forEach(function (sp) { var u = sp.userData; sp.position.y = u.y + Math.sin(t * u.s + u.o) * .3; }); });

  // ---- GitHub skyline: your recent commits as glowing bars on the floor in front of the desk ----
  var GHW = 26, GHN = GHW * 7, ghUser = ((DATA.contact.filter(function (c) { return c.label === 'GitHub'; })[0] || {}).href || '').split('/').pop();
  var ghMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, 1, .16), new THREE.MeshBasicMaterial({ color: 0xffffff }), GHN); ghMesh.frustumCulled = false; scene.add(ghMesh);
  var ghTarget = new Float32Array(GHN), ghStart = -1, ghDone = false, ghReady = false, ghSample = false, ghDummy = new THREE.Object3D();
  var ghLo = new THREE.Color(), ghHi = new THREE.Color(), ghTmp = new THREE.Color();
  function ghColors() {
    ghLo.setHex(LIGHT ? 0xd9c3a0 : 0x2a1a10); ghHi.setHex(LIGHT ? 0x8a5a35 : 0xffe2a8);
    for (var i = 0; i < GHN; i++) { ghTmp.copy(ghLo).lerp(ghHi, Math.min(1, ghTarget[i] / 6)); ghMesh.setColorAt(i, ghTmp); }
    ghMesh.instanceColor.needsUpdate = true;
  }
  function ghLayout(prog) {
    for (var w = 0; w < GHW; w++) for (var d = 0; d < 7; d++) {
      var i = w * 7 + d, e = clamp((prog - w * .035) / .5), h = .03 + ghTarget[i] * .16 * (1 - Math.pow(1 - e, 3));
      ghDummy.position.set((w - (GHW - 1) / 2) * .24, h / 2, 2.15 + d * .24); ghDummy.scale.set(1, h, 1); ghDummy.updateMatrix(); ghMesh.setMatrixAt(i, ghDummy.matrix);
    }
    ghMesh.instanceMatrix.needsUpdate = true;
  }
  var ghLabelTex = canvasTex(512, 64, function (g, w, h, light) {
    g.font = '600 24px "JetBrains Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = light ? '#473227' : '#e8d3b0';
    g.fillText('GITHUB · @' + (ghUser || 'amal') + (ghSample ? ' · sample' : ''), w / 2, h / 2);
  }, true);
  var ghLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: ghLabelTex, transparent: true, depthWrite: false })); ghLabel.position.set(0, .15, 4.05); ghLabel.scale.set(3.4, .43, 1); scene.add(ghLabel);
  function ghFinish() {
    ghReady = true; ghColors(); ghLayout(reduce ? 2 : 0);
    redraws.forEach(function (r) { if (r.t === ghLabelTex) { var g = r.t.image.getContext('2d'); g.clearRect(0, 0, r.w, r.h); r.draw(g, r.w, r.h, LIGHT); r.t.needsUpdate = true; } });
  }
  function ghSampleData() { ghSample = true; for (var i = 0; i < GHN; i++) { var r = rnd(); ghTarget[i] = r < .35 ? 0 : Math.round(r * 6); } }
  ghLayout(0); ghColors();
  if (ghUser && window.fetch) {
    fetch('https://api.github.com/users/' + ghUser + '/events/public?per_page=100').then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (ev) {
      var c = {}; ev.forEach(function (x) { if (x.type === 'PushEvent') { var k = x.created_at.slice(0, 10); c[k] = (c[k] || 0) + ((x.payload && x.payload.size) || 1); } });
      var today = Date.now(); for (var k = 0; k < GHN; k++) ghTarget[k] = Math.min(8, c[new Date(today - (GHN - 1 - k) * 86400000).toISOString().slice(0, 10)] || 0);
      ghFinish();
    }).catch(function () { ghSampleData(); ghFinish(); });
  } else { ghSampleData(); ghFinish(); }
  tickers.push(function (t) {
    if (!ghReady || ghDone) return; if (ghStart < 0) ghStart = t;
    var p = reduce ? 2 : (t - ghStart) / 1.2; ghLayout(p); if (p >= 1.45) ghDone = true;
  });

  // ---- easter eggs: coffee splash (click the mug), spark burst (click the server), glitch (Konami / terminal) ----
  var cofN = 70, cofPos = new Float32Array(cofN * 3), cofVel = new Float32Array(cofN * 3), cofLife = new Float32Array(cofN), cofGeo = new THREE.BufferGeometry();
  for (var ci = 0; ci < cofN; ci++) cofPos[ci * 3 + 1] = -50;
  cofGeo.setAttribute('position', new THREE.BufferAttribute(cofPos, 3));
  var coffeePts = new THREE.Points(cofGeo, thm(new THREE.PointsMaterial({ color: 0x6b3f1c, size: .1, transparent: true, opacity: .95, depthWrite: false }), 0x6b3f1c, 0x4a2a12));
  coffeePts.frustumCulled = false; deskG.add(coffeePts);
  var burst = 0, glitchT = 0, lastNow = 0, lastCof = 0;
  function coffeeSplash() {
    for (var i = 0; i < cofN; i++) { var j = i * 3; cofPos[j] = -1.8; cofPos[j + 1] = TOP + .8; cofPos[j + 2] = .75; cofVel[j] = (rnd() - .5) * 2.2; cofVel[j + 1] = 1.6 + rnd() * 2.4; cofVel[j + 2] = (rnd() - .5) * 2.2; cofLife[i] = .7 + rnd() * .6; }
    Sound.pop();
  }
  function sparkBurst() { burst = .7; nextArc = 0; for (var i = 0; i < SP; i += 2) spLife[i] = -rnd() * .15; Sound.glitch(); }
  function onFx(e) { var k = e.detail; if (k === 'coffee') coffeeSplash(); else if (k === 'sparks') sparkBurst(); else if (k === 'glitch') glitchT = 2.8; }
  window.addEventListener('desk-fx', onFx);
  tickers.push(function (t) {
    var dt = Math.min(.05, Math.max(0, t - lastCof)); lastCof = t; burst = Math.max(0, burst - dt);
    for (var i = 0; i < cofN; i++) {
      if (cofLife[i] <= 0) continue; var j = i * 3;
      cofVel[j + 1] -= 6 * dt; cofPos[j] += cofVel[j] * dt; cofPos[j + 1] += cofVel[j + 1] * dt; cofPos[j + 2] += cofVel[j + 2] * dt;
      cofLife[i] -= dt; if (cofLife[i] <= 0 || cofPos[j + 1] < TOP) { cofLife[i] = 0; cofPos[j + 1] = -50; }
    }
    cofGeo.attributes.position.needsUpdate = true;
  });

  // ---- camera views, hover, picking ----
  var mobile = function () { return stage.clientWidth / stage.clientHeight < 1; };
  function views() {
    var m = mobile(); return {
      home: { p: new THREE.Vector3(0, 3.9, m ? 28 : 10.2), l: new THREE.Vector3(0, 2.7, -.3) },
      projects: { p: new THREE.Vector3(0, 3.4, m ? 6.5 : 5.2), l: new THREE.Vector3(0, 3.1, -.5) },
      about: { p: new THREE.Vector3(-1.8, 3.0, m ? 4.2 : 3.4), l: new THREE.Vector3(-1.8, 2.6, .75) },
      skills: { p: new THREE.Vector3(2.3, 3.3, m ? 4.8 : 3.9), l: new THREE.Vector3(2.3, 3.0, .1) },
      contact: { p: new THREE.Vector3(-3.0, 3.4, m ? 5.4 : 4.4), l: new THREE.Vector3(-3.0, 3.2, -.15) },
      server: { p: new THREE.Vector3(-3.4, 2.9, m ? 8.5 : 5.6), l: new THREE.Vector3(-4.2, 2.1, -.4) }
    };
  }
  var hov = null, V = views(), cur = 'home', pos = V.home.p.clone(), look = V.home.l.clone(), mx = 0, my = 0;
  var ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), lastHit = null;
  function pick(e) {
    var r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); var h = ray.intersectObjects(clickable, false);
    lastHit = h.length ? h[0].object : null;
    return lastHit ? lastHit.userData.section : null;
  }
  var onClick = function (e) {
    var s = pick(e); if (!s) return;
    if (lastHit && lastHit.userData.egg === 'mug') coffeeSplash(); else if (s === 'server') sparkBurst(); else Sound.pop();
    onPick(s);
  };
  var onMove = function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; hov = pick(e); canvas.style.cursor = hov ? 'pointer' : 'default'; };
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointermove', onMove);

  function resize() { renderer.setSize(stage.clientWidth, stage.clientHeight, false); camera.aspect = stage.clientWidth / stage.clientHeight; camera.updateProjectionMatrix(); V = views(); }
  addEventListener('resize', resize); resize();

  // only render while the scene is on screen (keeps scrolling smooth)
  var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0 });
  io.observe(stage);

  // ---- light / dark theme: follows <html data-theme>, toggled by the bulb button ----
  function applyTheme(light) {
    LIGHT = light; if (ghReady) ghColors();
    var bg = light ? 0xf1e6d2 : 0x070504; scene.background.setHex(bg); scene.fog.color.setHex(bg);
    hemi.color.setHex(light ? 0xffffff : 0xffe7c4); hemi.groundColor.setHex(light ? 0xd9c4a3 : 0x1a120c); hemi.intensity = light ? 1.05 : .6;
    key.intensity = light ? .9 : .6; cpuL.intensity = light ? .8 : 1.8;
    reg.forEach(function (r) { r.m.color.setHex(light ? r.lt : r.dk); if (r.add) { r.m.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending; r.m.needsUpdate = true; } });
    redraws.forEach(function (r) { var g = r.t.image.getContext('2d'); g.clearRect(0, 0, r.w, r.h); r.draw(g, r.w, r.h, light); r.t.needsUpdate = true; });
  }
  applyTheme(LIGHT);
  if (document.fonts && document.fonts.load) document.fonts.load('44px "Press Start 2P"').then(function () { if (alive) applyTheme(LIGHT); });
  var SEQ = ['server', 'contact', 'about', 'projects', 'skills'], seqAt = -1, seqPending = false;
  var mo = new MutationObserver(function () { applyTheme(document.documentElement.getAttribute('data-theme') === 'light'); seqPending = true; });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  var t0 = performance.now();
  function frame(now) {
    if (!alive) return;
    if (!visible) { raf = requestAnimationFrame(frame); return; }
    var t = (now - t0) / 1000, k = reduce ? 1 : .06, v = V[cur];
    var sp = clamp(1 - stage.getBoundingClientRect().top / innerHeight);
    var dolly = (cur === 'home' && !reduce) ? (1 - sp) : 0;
    pos.lerp(v.p, k); look.lerp(v.l, k);
    camera.position.set(pos.x + (reduce ? 0 : mx * .6), pos.y + (reduce ? 0 : -my * .3) + dolly * 3, pos.z + dolly * 9);
    var dtf = Math.min(.05, Math.max(0, (now - lastNow) / 1000)); lastNow = now;
    if (glitchT > 0) {
      glitchT -= dtf; camera.position.x += (Math.random() - .5) * .25; camera.position.y += (Math.random() - .5) * .15;
      canvas.style.filter = (((now / 70) | 0) % 2 && glitchT > 0) ? 'hue-rotate(' + ((Math.random() * 180) | 0) + 'deg) saturate(2.2) contrast(1.15)' : '';
    }
    camera.lookAt(look);
    tickers.forEach(function (f) { f(t); });
    if (seqPending) { seqAt = t; seqPending = false; }
    var seqFocus = null;
    if (seqAt >= 0) { var q = (t - seqAt) / .28; if (q < SEQ.length + 1) seqFocus = SEQ[Math.floor(q)] || null; else seqAt = -1; }
    ['about', 'projects', 'skills', 'contact', 'server'].forEach(function (s) {
      var on = (s === cur || s === hov || s === seqFocus);
      glow[s].color.setHex(on ? (LIGHT ? 0x2a1a10 : 0xffe2b0) : ACC());
      if (arrows[s]) arrows[s].setColor(on ? (LIGHT ? COPPER : 0xffd27a) : (LIGHT ? 0x14100c : 0xf5efe4));
    });
    var focus = (hov && padPos[hov]) ? hov : (seqFocus && padPos[seqFocus]) ? seqFocus : (padPos[cur] ? cur : null);
    if (focus) hoverL.position.lerp(padPos[focus], .15);
    hoverL.intensity += ((focus ? (LIGHT ? 1.4 : 2.6) : (LIGHT ? .3 : .7)) - hoverL.intensity) * .1;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    setActive: function (sec) { cur = sec; V = views(); },
    dispose: function () {
      alive = false; cancelAnimationFrame(raf); io.disconnect(); mo.disconnect(); window.removeEventListener('desk-fx', onFx);
      removeEventListener('resize', resize);
      canvas.removeEventListener('click', onClick); canvas.removeEventListener('pointermove', onMove);
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
      });
      renderer.dispose();
    }
  };
}
