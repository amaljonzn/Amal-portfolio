// Draws the loader wordmark on a canvas (GPU friendly, far cheaper than re-rasterising an animated SVG clip every frame).
// "AMAL JOHNSON" is a brown outline; liquid with a wavy surface fills it with the suit tweed from bottom to top.
export function drawLoader(cv, g, level, off, pat) {
  var k = cv.width / 1000, T = 'AMAL JOHNSON';
  g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 1000, 240);
  g.font = '170px Anton, Impact, "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  var w = g.measureText(T).width, sx = w ? 900 / w : 1;
  g.save(); g.translate(500, 200); g.scale(sx, 1);
  g.lineJoin = 'round'; g.lineWidth = 1.6 / sx; g.strokeStyle = '#473227'; g.fillStyle = 'rgba(71,50,39,.06)';
  g.fillText(T, 0, 0); g.strokeText(T, 0, 0); g.restore();
  var y0 = 215 - 185 * level;
  g.save(); g.beginPath(); g.moveTo(-50, 260);
  for (var x = -50; x <= 1050; x += 10) g.lineTo(x, y0 + 12 * Math.sin((x + off) * Math.PI / 100));
  g.lineTo(1050, 260); g.closePath(); g.clip();
  g.translate(500, 200); g.scale(sx, 1); g.fillStyle = pat || '#473227'; g.fillText(T, 0, 0); g.restore();
}
export function tweedPattern(g, img) {
  var t = document.createElement('canvas'); t.width = 110; t.height = 126; t.getContext('2d').drawImage(img, 0, 0, 110, 126);
  return g.createPattern(t, 'repeat');
}
