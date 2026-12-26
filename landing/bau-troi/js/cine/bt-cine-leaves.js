// Hoạ tiết vẽ bằng canvas cho bụi hoa lá, rặng cây và trăng trong phim: lá có gân, hoa nhiều cánh; bản nhoè (xa) làm bằng thu nhỏ rồi phóng lại.
import * as THREE from '../../../kham-pha/engine/lib/three.module.min.js';
import { rng } from '../env/util.js';

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// nhoè không cần ctx.filter (Safari cũ): thu nhỏ rồi phóng to vài lần
function soften(src, k) {
  if (k <= 1) return src;
  const small = canvas(Math.max(8, src.width / k | 0), Math.max(8, src.height / k | 0)), mid = canvas(small.width * 2, small.height * 2), out = canvas(src.width, src.height);
  small.getContext('2d').drawImage(src, 0, 0, small.width, small.height);
  mid.getContext('2d').drawImage(small, 0, 0, mid.width, mid.height);
  out.getContext('2d').drawImage(mid, 0, 0, out.width, out.height);
  return out;
}
export function texture(cv, blur = 1) {
  const t = new THREE.CanvasTexture(soften(cv, blur)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function leaf() {
  const c = canvas(128, 256), x = c.getContext('2d');
  const shape = () => { x.beginPath(); x.moveTo(64, 252); x.bezierCurveTo(-6, 190, 8, 70, 66, 6); x.bezierCurveTo(122, 74, 132, 188, 64, 252); x.closePath(); };
  const g = x.createLinearGradient(8, 200, 120, 40); g.addColorStop(0, '#7f9c6a'); g.addColorStop(0.5, '#d4ecac'); g.addColorStop(0.52, '#b4d190'); g.addColorStop(1, '#f4ffd2');
  shape(); x.fillStyle = g; x.fill();
  x.strokeStyle = 'rgba(255,255,220,.7)'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 250); x.quadraticCurveTo(60, 130, 66, 14); x.stroke();
  x.lineWidth = 1.4; x.strokeStyle = 'rgba(255,255,220,.45)';
  for (let y = 214; y > 48; y -= 27) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(62, y); x.quadraticCurveTo(62 + s * 22, y - 14, 62 + s * 44, y - 40); x.stroke(); }
  return c;
}
export function flower(petals = 6) {
  const c = canvas(160, 160), x = c.getContext('2d'); x.translate(80, 80);
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < petals; i++) {
    x.save(); x.rotate((i + ring * 0.5) / petals * Math.PI * 2);
    const len = ring ? 56 : 76, g = x.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, ring ? '#c9a9b4' : '#b89aa8'); g.addColorStop(0.55, '#f4e8ee'); g.addColorStop(1, '#ffffff');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, -6); x.bezierCurveTo(-30, -len * 0.45, -20, -len, 0, -len + 5); x.bezierCurveTo(20, -len, 30, -len * 0.45, 0, -6); x.fill(); x.restore();
  }
  const g = x.createRadialGradient(-5, -5, 2, 0, 0, 22); g.addColorStop(0, '#fff2a0'); g.addColorStop(0.6, '#f2b21c'); g.addColorStop(1, '#8a5206');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, 20, 0, 7); x.fill();
  const r = rng(5); x.fillStyle = 'rgba(120,70,0,.8)';
  for (let i = 0; i < 40; i++) { const a = r(0, 6.3), d = Math.sqrt(r()) * 16; x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, 1.6, 0, 7); x.fill(); }
  return c;
}
// dải rặng cây liền mạch: tán tạo từ rất nhiều đốm lá nhỏ (mép lởm chởm tự nhiên, không phải khối)
export function treeline(seed, top, rim) {
  const W = 1024, H = 256, c = canvas(W, H), x = c.getContext('2d'), r = rng(seed);
  const dot = (cx, cy, rad, col) => { x.fillStyle = col; for (const dx of [-W, 0, W]) { x.beginPath(); x.ellipse(cx + dx, cy, rad, rad * 0.7, r(0, 3), 0, 7); x.fill(); } };
  for (let n = 0; n < 46; n++) {
    const cx = (n + r(-0.4, 0.4)) * W / 46, cy = H * r(top, top + 0.3), R = r(22, 54);
    for (let i = 0; i < 260; i++) { const a = r(0, 6.283), d = Math.sqrt(r()) * R; dot(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, r(2, 6), '#fff'); }
    x.fillStyle = '#fff'; x.fillRect(cx - R * 0.55, cy, R * 1.1, H - cy);
    if (rim) for (let i = 0; i < 40; i++) { const a = r(3.6, 5.8); dot(cx + Math.cos(a) * R * 0.95, cy + Math.sin(a) * R * 0.75, r(1.5, 3.5), '#d8e6ff'); }
  }
  x.fillRect(0, H * 0.86, W, H * 0.14);
  return soften(c, 3);   // nhoè trong sương: không thành mảng giấy cắt
}
export function moon() {
  const c = canvas(256, 256), x = c.getContext('2d'), r = rng(9);
  let g = x.createRadialGradient(128, 128, 40, 128, 128, 128);
  g.addColorStop(0, 'rgba(190,210,255,.55)'); g.addColorStop(0.45, 'rgba(150,180,255,.16)'); g.addColorStop(1, 'rgba(150,180,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  g = x.createRadialGradient(114, 112, 6, 128, 128, 46); g.addColorStop(0, '#fffdf2'); g.addColorStop(1, '#d9dce8');
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, 44, 0, 7); x.fill();
  x.fillStyle = 'rgba(120,130,160,.16)';
  for (let i = 0; i < 16; i++) { const a = r(0, 6.3), d = Math.sqrt(r()) * 34; x.beginPath(); x.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, r(3, 11), 0, 7); x.fill(); }
  return c;
}
export function puff() {
  const c = canvas(256, 128), x = c.getContext('2d'), r = rng(17);
  for (let i = 0; i < 26; i++) {
    const cx = r(60, 196), cy = r(44, 84), R = r(22, 44), g = x.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 2);
  }
  return c;
}
