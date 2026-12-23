// Bớt thô cho bến cảng của phim "Chuyến đi đầu tiên" (W1): Southampton có hai tàu thuỷ neo gần bến (Oceanic và New York — vụ New York đứt dây neo ngày 10/4/1912 suýt va Titanic),
// đèn khí dọc cầu cảng, tàu hoả chở khách (boat train) và cần cẩu có đèn đỏ; Cherbourg đổi tender thành Nomadic (67 m) và Traffic (~45 m) có tên; Queenstown có cầu tàu, hải đăng, nhà có cửa sổ sáng.
// Vẫn là phông minh hoạ, không phải bản dựng đúng từng công trình. Nguồn bố cục: ảnh lịch sử Wikimedia Commons (Ocean Dock 1912, Nomadic, Cobh). Tàu ở gốc toạ độ, mũi +x.
import * as THREE from 'three';
import { glowTexture } from './tt-tex.js';
import { mat, boxes, hash } from './tt-yard-kit.js';

const glow = (pts, color, size) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ map: glowTexture(), color, size, sizeAttenuation: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending,
    depthWrite: false, fog: false }));
  };
function liner(x, z, len, hull, fun, nf) {                                           // tàu khách đơn giản: thân đen có dải màu, thượng tầng, ống khói, cột
  const L = [{ p: [x, 6, z], s: [len, 12, 17], c: hull }, { p: [x, 12.4, z], s: [len, 0.9, 17.4], c: '#c9b8a0' }, { p: [x, 15.5, z], s: [len * 0.62, 6,
    13], c: '#e3dfd2' }, { p: [x + len * 0.34, 7, z], s: [len * 0.14, 10, 12], c: hull }];
  for (let i = 0; i < nf; i++) L.push({ p: [x + len * (0.18 - i * 0.14), 28, z], s: [4.4, 24, 6], c: fun }, { p: [x + len * (0.18 - i * 0.14), 40.5, z], s: [4.6, 3.6, 6.2], c: '#15171a' });
  [0.36, -0.36].forEach((k) => L.push({ p: [x + len * k, 30, z], s: [0.7, 40, 0.7], c: '#4a3f33' }));
  return boxes(L);
}
export function addPortDetail(sets, lite) {
  const soton = sets.soton, cher = sets.cher, cobh = sets.cobh;
  soton.add(liner(-395, -68, 190, '#1b1d22', '#c9a64a', 4), liner(-395, -92, 175, '#202228', '#d9b655', 4));        // Oceanic (inboard) và New York bên ngoài, neo sau Titanic
  const lamps = []; for (let x = -250; x <= 250; x += 38) lamps.push(x, 9.5, -33.5); soton.add(glow(lamps, '#ffbf66', 3.2));        // đèn khí dọc cầu cảng
  // boat train đỗ sau nhà kho
  const train = [];
  for (let i = 0; i < 9; i++) train.push({ p: [-210 + i * 13.5, 6.2, -112], s: [12.4, 5, 3.4], c: i === 0 ? '#14171a' : '#7a3a2c' });
  train.push({ p: [-216, 9.6, -112], s: [3, 3, 3], c: '#14171a' }); soton.add(boxes(train));
  // đèn đỏ trên đỉnh cần trục
  const redL = [];
  [-210, -60, 100, 240].forEach((x) => redL.push(x, 33, -42));
  soton.add(glow(redL, '#ff4a3a', 3.4));
  // Cherbourg: hai tender có tên — thay thế kích thước tender chung bằng Nomadic (dài) và Traffic (ngắn)
  const tenders = cher.children.filter((c) => c.userData.bob !== undefined); if (tenders[0]) tenders[0].scale.set(1.45, 1.15, 1.2); if (tenders[1]) tenders[1].scale.set(0.95, 1, 1);
  const wl = []; for (let i = 0; i < 18; i++) wl.push(-480 + i * 56 + hash(i) * 12, 8, -552); cher.add(glow(wl, '#ffd08a', 3.2));                                           // đèn trên đê chắn sóng
  // Queenstown: cầu tàu + hải đăng nhỏ + cửa sổ nhà sáng đèn
  cobh.add(boxes([{ p: [-90, 2.4, -150], s: [8, 1.4, 150], c: '#6a625a' }, { p: [-90, 5.4, -232], s: [5, 11, 5], c: '#e9e4d6' }, { p: [-90, 12.6, -232],
    s: [6, 3, 6], c: '#2a2a2e' }]), glow([-90, 14.5, -232], '#fff0c0', 9));
  const hs = [];
  for (let i = 0; i < 40; i++) { const x = -300 + (i / 40) * 600 + hash(i + 3) * 10; hs.push(x, 20 + hash(i + 11) * 38, -440 - hash(i + 5) * 40); } if (!lite) cobh.add(glow(hs,
    '#ffc87a', 2.6));
}
