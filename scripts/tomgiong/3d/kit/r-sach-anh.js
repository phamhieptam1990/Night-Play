// Máy quay chung, bóng tiếp xúc, bóng đổ lên tường, cắt khung và nén webp cho bộ hình kệ sách.
import * as THREE from '/vu-tru/lib/three.module.min.js';

export const PITCH = .2, FOV = 10;
export const CAO = 3.9, CHAN = .4;   // khung một cuốn: cao 3,9 đơn vị, mặt kệ (chân sách) cách đáy khung 0,4

const c2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** chụp cảnh; rong = bề ngang khung vẽ (đơn vị). Trả canvas, điểm chân (gốc toạ độ) và hàm chiếu */
export function chup(rd, scene, vat, ppu, rong) {
  const W = Math.round(rong * ppu), H = Math.round(4.8 * ppu);
  rd.setSize(W, H, false);
  const cam = new THREE.PerspectiveCamera(FOV, W / H, .1, 300), d = (rong / 2) / (Math.tan(FOV * Math.PI / 360) * W / H), y = 1.8;
  cam.position.set(0, y + Math.sin(PITCH) * d, Math.cos(PITCH) * d); cam.lookAt(0, y, 0); cam.updateMatrixWorld(true);
  rd.render(scene, cam);
  const c = c2(W, H); c.getContext('2d').drawImage(rd.domElement, 0, 0);
  const chieu = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  // đáy vật: bốn góc hộp bao (đã xoay) chiếu xuống mặt kệ
  let day = null;
  if (vat) {
    const quay = vat.rotation.clone(); vat.rotation.set(0, 0, 0); vat.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(vat);
    vat.rotation.copy(quay); vat.updateMatrixWorld(true);
    day = [[b.min.x, b.min.z], [b.max.x, b.min.z], [b.max.x, b.max.z], [b.min.x, b.max.z]].map(([x, z]) => chieu(new THREE.Vector3(x, 0, z).applyMatrix4(vat.matrixWorld)));
  }
  return { c, foot: chieu(new THREE.Vector3()), chieu, day };
}

export function hop(src) {
  const { width: w, height: h } = src, d = src.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/** khung đứng chung (cao CAO, chân cách đáy CHAN), đối xứng quanh trục vật; thêm bóng tường và bóng tiếp xúc */
export function tam(k, ppu, cao = CAO) {
  const [fx, fy] = k.foot, b = hop(k.c);
  const nua = Math.ceil(Math.max(fx - b.x, b.x + b.w - fx) + .2 * ppu);
  const W = nua * 2, H = Math.round(cao * ppu), x0 = fx - nua, y0 = fy - (cao - CHAN) * ppu;
  const out = c2(W, H), g = out.getContext('2d');
  // bóng đổ lên tường: nắng từ trái trên nên bóng lệch phải
  const toi = c2(W, H), t = toi.getContext('2d');
  t.drawImage(k.c, -x0, -y0); t.globalCompositeOperation = 'source-in'; t.fillStyle = 'rgb(96,58,12)'; t.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.rect(0, 0, W, fy - y0 - .19 * ppu); g.clip();
  g.globalAlpha = .26; g.filter = `blur(${Math.round(ppu * .07)}px)`; g.drawImage(toi, .17 * ppu, .02 * ppu); g.restore();
  if (k.day) {
    const ve = (mo, a, dx, dy) => {
      g.save(); g.filter = `blur(${Math.round(ppu * mo)}px)`; g.fillStyle = `rgba(52,27,4,${a})`; g.beginPath();
      k.day.forEach(([x, y], i) => (i ? g.lineTo(x - x0 + dx * ppu, y - y0 + dy * ppu) : g.moveTo(x - x0 + dx * ppu, y - y0 + dy * ppu)));
      g.closePath(); g.fill(); g.restore();
    };
    ve(.09, .34, .1, .01); ve(.025, .55, .015, .012);
  }
  g.drawImage(k.c, -x0, -y0);
  return out;
}

function thu(src, w, h) {
  let cur = src;
  while (cur.width > w * 2) { const n = c2(Math.ceil(cur.width / 2), Math.ceil(cur.height / 2)); n.getContext('2d').drawImage(cur, 0, 0, n.width, n.height); cur = n; }
  const o = c2(w, h), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 250 ? 255 : Math.round(d[i] / 6) * 6;
  g.putImageData(im, 0, 0);
  return o;
}

/** xuất hai cỡ theo điểm ảnh trên đơn vị, hạ chất lượng cho tới khi dưới trần KB */
export function xuat(src, ppu, uLon, uNho, kbLon, kbNho) {
  const mot = (u, kb) => {
    for (let k = u / ppu; k > .15; k *= .93) {
      const c = thu(src, Math.round(src.width * k), Math.round(src.height * k));
      for (const q of [.9, .84, .76, .68, .6]) {
        const url = c.toDataURL('image/webp', q), n = (url.length - url.indexOf(',') - 1) * .75;
        if (n <= kb * 1000) return { url, w: c.width, h: c.height, kb: Math.round(n / 100) / 10, q };
      }
    }
    throw new Error('không nén được');
  };
  return { lon: mot(uLon, kbLon), nho: mot(uNho, kbNho), rong: Math.round(src.width / ppu * 1000) / 1000, cao: Math.round(src.height / ppu * 1000) / 1000 };
}
