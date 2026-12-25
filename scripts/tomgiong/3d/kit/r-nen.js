// Nền nước sâu có tia nắng (đúng công thức màu của phim), không vật thể; bản tối để đặt chữ.
import { makeWater } from '/tomgionghuyhoang/js/tom3d/water.js';

function paint(K, src, dark) {
  const { width: w, height: h } = src, c = K.canvas2d(w, h), g = c.getContext('2d');
  g.drawImage(src, 0, 0);
  const v = g.createRadialGradient(w * 0.54, h * 0.44, Math.min(w, h) * 0.3, w * 0.54, h * 0.44, Math.hypot(w, h) * 0.66);
  v.addColorStop(0, K.sau(0, 0.3)); v.addColorStop(1, K.sau(0.5, 0.3));
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  if (dark) {
    g.fillStyle = K.sau(0.48, 0.55); g.fillRect(0, 0, w, h);
    const d = g.createLinearGradient(0, 0, 0, h);
    d.addColorStop(0, K.sau(0, 0.6)); d.addColorStop(1, K.sau(0.55, 0.6));
    g.fillStyle = d; g.fillRect(0, 0, w, h);
  }
  return c;
}

function shoot(K, W, H, sW, ten, moTa) {
  const { scene } = K.stage(W, H);
  const water = makeWater(scene);
  water.bubbles.visible = false;
  const src = K.grab(scene, K.camera(W, H, { hw: 4, hh: 4, fov: 38 }));
  const box = { x: 0, y: 0, w: W, h: H };
  return Object.fromEntries([['', false, moTa], ['-toi', true, moTa + ', bản tối để đặt chữ']].map(([suf, dark, text]) => {
    const c = paint(K, src, dark);
    return [ten + suf, K.finish(c, { box, out: W, small: sW, kb: 120, kbS: 45, moTa: text })];
  }));
}

export const items = {
  'nen-ngang': async (K) => shoot(K, 1920, 1080, 960, 'nen-ngang', 'Nền nước sâu có tia nắng, ngang'),
  'nen-doc': async (K) => shoot(K, 780, 1688, 540, 'nen-doc', 'Nền nước sâu có tia nắng, dọc'),
};
