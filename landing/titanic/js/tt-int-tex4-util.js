// W0b: tiện ích vẽ canvas dùng chung cho tt-int-tex4/5/6.js (phòng ăn, hút thuốc, Café). Hàm: cv, rng, scroll, noise, tex.
export const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
export const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
// nét cuộn chữ S/xoắn ốc (thạch cao / khảm xà cừ)
export function scroll(g, x, y, s, rot, col, w) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  g.strokeStyle = col;
  g.lineWidth = w / s;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-30, 0);
  g.bezierCurveTo(-18, -26, 6, -22, 10, -6);
  g.bezierCurveTo(13, 6, 2, 10, 0, 2);
  g.moveTo(-30, 0);
  g.bezierCurveTo(-14, 20, 14, 18, 30, -4);
  g.stroke();
  g.restore();
}
export function noise(g, w, h, r, a, n) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * a})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
  }
}
// canvas -> texture (o.rep: lặp, o.an: anisotropy, o.lin: không phải màu sRGB)
export function tex(THREE, c, o = {}) {
  const t = new THREE.CanvasTexture(c);
  if (!o.lin) t.colorSpace = THREE.SRGBColorSpace;
  if (o.rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (o.an) t.anisotropy = o.an;
  return t;
}
