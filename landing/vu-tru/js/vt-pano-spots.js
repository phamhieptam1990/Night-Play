// Địa điểm "đặt chân" bằng ảnh có sẵn của một nước (data/panos.json): 360° thật (mặc định), ảnh phẳng `type:'flat'` (đặt như cửa sổ trong quả cầu)
// và cảnh thiên nhiên minh hoạ `type:'nature'` (KHÔNG phải địa điểm thật của nước đó — giao diện luôn ghi rõ).
import { panoUrl } from './vt-remote.js';

export const kindOf = (p) => (p && p.type) || '360';
export const spotsOf = (data, id) => ((data.panos && data.panos[id]) || []).filter((p) => p && (p.file || p.local || p.url || p.src))
  .map((p) => ({ ...p, src: panoUrl(p.file || p.local || p.url || p.src) }));

const nz = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
// Điểm Mapillary p ({n:{vi,en}, p:[lon,lat]}) có trùng một ảnh đặt chân của nước (cùng tên, hoặc cách < 0,008 độ) không
export function dupOfSpots(spots) {
  const sp = spots.map((s) => ({ n: [s.name && s.name.vi, s.name && s.name.en].map(nz).filter((x) => x.length > 3), ll: s.lat != null ? [s.lon, s.lat] : null }));
  return (p) => { const pn = [p.n.vi, p.n.en].map(nz).filter((x) => x.length > 3);
    return sp.some((s) => (s.ll && p.p && Math.hypot(s.ll[0] - p.p[0], s.ll[1] - p.p[1]) < 0.008) || s.n.some((a) => pn.some((b) => a === b))); };
}

// Ảnh phẳng -> canvas equirectangular 2048x1024: nền mờ cùng màu ảnh + ảnh đặt giữa tầm nhìn (rộng ~fov độ ngang), đủ để xoay nhìn quanh.
export function flatTexture(THREE, url, fov = 100) {
  return new Promise((res, rej) => {
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => {
      const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
      const k = Math.max(W / im.width, H / im.height); g.filter = 'blur(28px) brightness(0.55)'; g.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); g.filter = 'none';
      const w = Math.min(W * 0.9, W * fov / 360), hh = w * im.height / im.width, x = (W - w) / 2, y = (H - hh) / 2;
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.drawImage(im, x, y, w, hh);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t);
    };
    im.onerror = () => rej(new Error('flat pano ' + url)); im.src = url;
  });
}
