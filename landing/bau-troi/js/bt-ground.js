// Mặt đất nhìn từ trên: một mặt phẳng lớn có hoạ tiết ruộng, đường, sông (vẽ bằng canvas), đặt ở độ cao 0 m so với máy quay; bay càng cao hoạ tiết càng nhỏ (lặp nhiều hơn),
// sương mù chân trời che rìa. Ban đêm tối đi, chấm đèn làng sáng.
import { comp, sm } from './bt-zones.js';

function groundTex(THREE, night, maxAniso) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a);
  const greens = night ? ['#16241a', '#1a2a1c', '#202a18', '#241f16', '#131f22'] : ['#6fa04a', '#86b04e', '#5a9244', '#a4b85a', '#c2a85c', '#7a9a4c', '#4f8a56'];
  x.fillStyle = greens[0]; x.fillRect(0, 0, S, S);
  const stripes = (px, py, w, hh) => {   // luống cày song song mờ trong mỗi thửa
    const vert = Math.random() < 0.5, st = rnd(5, 9); x.strokeStyle = `rgba(${night ? '0,0,0' : '30,50,20'},${rnd(0.05, 0.12)})`; x.lineWidth = 2; x.beginPath();
    for (let k = 4; k < (vert ? w : hh) - 2; k += st) { if (vert) { x.moveTo(px + k, py + 2); x.lineTo(px + k, py + hh - 2); } else { x.moveTo(px + 2, py + k); x.lineTo(px + w - 2, py + k); } } x.stroke();
  };
  const parcel = (px, py, w, hh, d) => {   // chia ruộng thành thửa chữ nhật to nhỏ khác nhau (không thành ô vuông đều)
    if (w < 110 || hh < 110 || (d > 1 && Math.random() < 0.3)) { x.fillStyle = greens[(Math.random() * greens.length) | 0]; x.fillRect(px, py, w, hh);
      x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${rnd(0.02, 0.08)})`;
      x.fillRect(px, py, w, hh); stripes(px, py, w, hh); x.strokeStyle = night ? 'rgba(8,14,8,.3)' : 'rgba(50,70,36,.26)'; x.lineWidth = 2; x.strokeRect(px + 1, py + 1, w - 2, hh - 2); return; }
    const k = rnd(0.35, 0.65); if (w >= hh) { parcel(px, py, w * k, hh, d + 1); parcel(px + w * k, py, w * (1 - k), hh, d + 1); } else { parcel(px, py, w, hh * k, d + 1); parcel(px,
      py + hh * k, w, hh * (1 - k), d + 1); }
  };
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) parcel((a * S) / 2, (b * S) / 2, S / 2, S / 2, 0);
  x.strokeStyle = night ? '#0a141f' : '#4f95c8'; x.lineWidth = 30; x.beginPath();
  for (let y = 0; y <= S; y += 8) { const px = S * 0.5 + Math.sin((y / S) * 6.283) * 240 + Math.sin((y / S) * 18.85) * 44; y ? x.lineTo(px, y) : x.moveTo(px, y); } x.stroke();
  x.strokeStyle = night ? '#2a2418' : '#d8cfa8'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 384); x.lineTo(S, 448); x.moveTo(600, 0); x.lineTo(540, S); x.stroke();
  const blot = (n, r0, r1, al) => { for (let i = 0; i < n; i++) { const cx = rnd(0, S), cy = rnd(0, S), r = rnd(r0, r1), g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    const c = night ? '8,18,10' : ['40,86,38', '120,150,60', '170,160,80', '36,70,50', '200,190,120'][(Math.random() * 5) | 0]; g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); } };
  blot(60, 60, 140, 0.18); blot(300, 14, 40, 0.22); blot(2500, 3, 12, 0.3); blot(6000, 1, 3, 0.35);   // nhiều tầng tần số: mảng lớn, cụm, hạt
  for (let i = 0; i < 80; i++) { x.fillStyle = night ? '#ffd88a' : '#c8553a'; x.fillRect(rnd(0, S), rnd(0, S), 5, 5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; return t;
}
export function createGround(THREE, root, quality, maxAniso = 4) {
  const SIZE = 1400, tex = { day: groundTex(THREE, false, maxAniso), night: groundTex(THREE, true, maxAniso) };
  const mat = new THREE.MeshLambertMaterial({ map: tex.day }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), mat);
  mesh.rotation.x = -Math.PI / 2; mesh.frustumCulled = false; root.add(mesh);
  let night = false;
  return {
    mesh,
    look(isNight) { night = isNight; mat.map = tex[night ? 'night' : 'day']; mat.needsUpdate = true; },
    // h = độ cao đã hiện (m); anchor = vị trí máy trên mặt đất (x, z)
    update(h, anchor) {
      const rep = 7 + 120 * sm(0, 1, Math.log1p(h / 40) / Math.log1p(11300 / 40)), gy = -Math.max(1.8, -comp(-h));
      mesh.position.set(anchor.x, gy, anchor.z); const t = mat.map; t.repeat.set(rep, rep); t.offset.set((anchor.x / SIZE) * rep, (-anchor.z / SIZE) * rep);
    }
  };
}
