// W0c (R2): vật liệu + đồ chung cho các khu còn lại theo ảnh chuẩn (phòng khách, đọc-viết, verandah, gym, tắm Thổ...). Dựng thủ tục, gộp mesh/instancing.
//   w0cMats(THREE)             thảm họa tiết (carpet), vải hoa (fabric), nền ô cờ lớn (checker), bản đồ tường (mapTex) — cache
//   shell(K,P,hx,hz,H,floor,o) sàn + trần ô lõm + 4 tường panel khung gờ (+ gờ vàng nếu o.gold) quanh tâm (0,0)
//   tubChairs(K,P,mat,list)    ghế bành tròn bọc vải, chân cong   | settees(K,P,mat,list) sofa bọc vải tựa cong, tay cuộn
//   oakColumns(K,P,list,H)     cột gỗ sồi có rãnh + đầu cột Ionic   | sconces(K,P,list) đèn tường nến đồng   | drapes(K,mat,list) rèm dài
//   (list đều [[x,y,z,ry,scale]], toạ độ cục bộ khu)
import { joinGeos } from './tt-int-cherub.js';
import { cofferCeiling, panelWall } from './tt-int-props.js';
import { goldTrim } from './tt-int-r4.js';

const tf = (T, g, o = {}) => {
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(o.x || 0, o.y || 0, o.z || 0), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new T.Vector3(o.sx || 1, o.sy || 1, o.sz || 1)));
  return g;
};
const cv = (n) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return [c, c.getContext('2d')];
};
let CACHE = null;
function flower(g, x, y, r, col, core) {
  g.fillStyle = col;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * 6.283;
    g.beginPath();
    g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.28, a, 0, 7);
    g.fill();
  }
  g.fillStyle = core;
  g.beginPath();
  g.arc(x, y, r * 0.22, 0, 7);
  g.fill();
}
function leafSprig(g, x, y, a, L, col) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(L * 0.5, -L * 0.28, L, 0);
  g.quadraticCurveTo(L * 0.5, L * 0.28, 0, 0);
  g.fill();
  g.restore();
}
// họa tiết hoa-lá lặp (vải bọc ghế / thảm); bg nền, fg hoa, lf lá, core nhụy
function floralTex(T, { bg, fg, lf, core, n = 256, cells = 2, noise = 10 }) {
  const [c, g] = cv(n);
  g.fillStyle = bg;
  g.fillRect(0, 0, n, n);
  let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647, u = n / cells;
  for (let i = 0; i < cells; i++)
    for (let j = 0; j < cells; j++) {
      const cx = (i + 0.5) * u, cy = (j + 0.5) * u, off = (i + j) % 2 ? u * 0.5 : 0;
      for (let k = 0; k < 5; k++) leafSprig(g, cx, cy, k * 1.257 + r() * 0.4, u * 0.42, lf);
      flower(g, cx, cy, u * 0.26, fg, core);
      flower(g, (cx + u * 0.5) % n, (cy + u * 0.5 + off * 0) % n, u * 0.14, fg, core);
    }
  for (let i = 0; i < n * noise; i++) {
    g.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
    g.fillRect(r() * n, r() * n, 2, 2);
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function checkerTex(T, a, b) {
  const [c, g] = cv(128);
  g.fillStyle = a;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = b;
  g.fillRect(0, 0, 64, 64);
  g.fillRect(64, 64, 64, 64);
  g.strokeStyle = 'rgba(120,120,110,.35)';
  g.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.moveTo((i * 53) % 128, (i * 29) % 128);
    g.lineTo(((i * 53) % 128) + 22, ((i * 29) % 128) + 9);
    g.stroke();
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function mapTex(T) {
  const [c, g] = cv(256);
  g.fillStyle = '#e8e1cd';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#6d6a5e';
  [[40, 70, 50, 38], [110, 60, 40, 46], [150, 120, 52, 40], [60, 150, 34, 34], [200, 70, 36, 26]].forEach(([x, y, w, h]) => {
    g.beginPath();
    g.ellipse(x, y, w, h, 0.4, 0, 7);
    g.fill();
  });
  g.strokeStyle = '#8a3b2a';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(20, 190);
  g.bezierCurveTo(90, 120, 160, 110, 240, 60);
  g.stroke();
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
export function w0cMats(THREE) {
  if (CACHE) return CACHE;
  const T = THREE, S = (o) => new T.MeshStandardMaterial(o), D = T.DoubleSide;
  const fab = (o) => S({ map: floralTex(T, o), roughness: 0.9, side: D });
  const rep = (t, a, b) => {
    const c = t.clone();
    c.needsUpdate = true;
    c.repeat.set(a, b);
    return c;
  };
  CACHE = {
    rep,
    carpetCream: S({ map: floralTex(T, { bg: '#b9aa8e', fg: '#d9cdb0', lf: '#8f8068', core: '#6e5f48', cells: 2, n: 256 }), roughness: 1 }),
    carpetRose: S({ map: floralTex(T, { bg: '#a8404a', fg: '#c46a6c', lf: '#8a2f3a', core: '#e0b08a', cells: 2, n: 256 }), roughness: 1 }),
    fabricGold: fab({ bg: '#d8c78e', fg: '#b6975c', lf: '#8c9a6a', core: '#7a5a34' }),
    fabricCream: fab({ bg: '#cdbfa4', fg: '#7a6a52', lf: '#9a8a6c', core: '#4c3e2c', cells: 3 }),
    fabricRose: fab({ bg: '#d9c293', fg: '#c07a6a', lf: '#7f8f62', core: '#8a3a2c' }),
    checker: S({ map: checkerTex(T, '#1b1a19', '#d9d4c6'), roughness: 0.3, metalness: 0.05 }),
    mapCase: S({ map: mapTex(T), roughness: 0.4, emissive: '#2a2820' }),
    carpetPlainRed: S({ color: '#9c3a44', roughness: 1, map: floralTex(T, { bg: '#9c3a44', fg: '#a8444e', lf: '#933640', core: '#9c3a44', cells: 4, noise: 30 }) }),
    drapeRose: S({ color: '#c46478', roughness: 1, side: D }),
    drapeRed: S({ color: '#7a1f22', roughness: 1, side: D }),
    oakDark: S({ color: '#4e3320', roughness: 0.55 })
  };
  return CACHE;
}
// sàn + trần ô lõm + 4 tường panel khung gờ (+gờ vàng) — thay E.room cho phòng trắng thạch cao
export function shell(K, P, hx, hz, H, floor, o = {}) {
  K.floor(-hx, -hz, hx, hz, floor, 0, o.tile || 2);
  if (o.beams) K.ceiling(-hx, -hz, hx, hz, H, P.plasterWhite);
  else cofferCeiling(K, P, -hx, -hz, hx, hz, H, o.cell || 3);
  const wm = o.wall || P.plasterFrame;
  [hz, -hz].forEach((z) => panelWall(K, P, -hx, z, hx, z, H, wm, o.pw || 2.4, 3));
  [hx, -hx].forEach((x) => panelWall(K, P, x, -hz, x, hz, H, wm, o.pw || 2.4, 3));
  if (o.gold) goldTrim(K, P, [[-hx, hz, hx, hz, 0, -1], [-hx, -hz, hx, -hz, 0, 1], [hx, -hz, hx, hz, -1, 0], [-hx, -hz, -hx, hz, 1, 0]], H, o.pw || 2.4);
}
// ghế bành tròn bọc vải hoa (tub chair): lưng + tay cuộn liền, đệm, chân cong tiện
export function tubChairs(K, P, mat, list, legMat) {
  const T = K.THREE, seg = K.low ? 6 : 8, len = 4.2, ry0 = Math.PI - len / 2;
  const back = new T.CylinderGeometry(0.34, 0.3, 0.46, seg, 1, true, ry0, len);
  tf(T, back, { y: 0.66 });
  const seat = tf(T, new T.CylinderGeometry(0.3, 0.28, 0.16, seg), { y: 0.4 });
  const roll = new T.TorusGeometry(0.34, 0.045, 3, seg, len);
  roll.rotateX(Math.PI / 2);
  roll.rotateY(len / 2 + Math.PI / 2);
  roll.translate(0, 0.9, 0);
  const chairs = K.inst(joinGeos([back, seat, roll]), mat, list);
  const fr = [];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
    fr.push(tf(T, new T.CylinderGeometry(0.032, 0.014, 0.34, 3), { x: a * 0.2, z: b * 0.2, y: 0.17, rz: -a * 0.12, rx: b * 0.12 }));
  });
  K.inst(joinGeos(fr), legMat || P.woodRail, list);
  return chairs;
}
// sofa bọc vải hoa: đệm, lưng cong, hai tay cuộn, chân tiện
export function settees(K, P, mat, list) {
  const T = K.THREE, seg = K.low ? 6 : 10;
  const body = [tf(T, new T.BoxGeometry(1.6, 0.2, 0.66), { y: 0.42 }), tf(T, new T.BoxGeometry(1.6, 0.5, 0.14), { y: 0.72, z: -0.28, rx: -0.12 })];
  [-1, 1].forEach((s) => {
    body.push(tf(T, new T.BoxGeometry(0.14, 0.3, 0.66), { x: s * 0.8, y: 0.6 }));
    const r = new T.CylinderGeometry(0.075, 0.075, 0.66, seg);
    r.rotateX(Math.PI / 2);
    body.push(tf(T, r, { x: s * 0.8, y: 0.78 }));
  });
  K.inst(joinGeos(body), mat, list);
  const fr = [tf(T, new T.BoxGeometry(1.64, 0.06, 0.7), { y: 0.3 })];
  [-1, 1].forEach((a) => [-1, 1].forEach((b) => fr.push(tf(T, new T.CylinderGeometry(0.04, 0.02, 0.3, 5), { x: a * 0.74, z: b * 0.28, y: 0.15 }))));
  K.inst(joinGeos(fr), P.woodRail, list);
}
// cột gỗ sồi có rãnh + đầu cột Ionic (hai xoắn ốc) + bệ
export function oakColumns(K, P, list, H = 2.7) {
  const T = K.THREE, seg = K.low ? 10 : 16;
  const shaft = new T.CylinderGeometry(0.17, 0.2, H - 0.55, seg);
  tf(T, shaft, { y: H / 2 - 0.02 });
  const parts = [shaft, tf(T, new T.BoxGeometry(0.5, 0.1, 0.5), { y: 0.05 }), tf(T, new T.CylinderGeometry(0.24, 0.26, 0.14, seg), { y: 0.17 })];
  parts.push(tf(T, new T.BoxGeometry(0.5, 0.08, 0.5), { y: H - 0.04 }), tf(T, new T.BoxGeometry(0.42, 0.14, 0.3), { y: H - 0.16 }));
  [-1, 1].forEach((s) => {
    const v = new T.TorusGeometry(0.075, 0.035, 5, 8);
    parts.push(tf(T, v, { x: s * 0.22, y: H - 0.2, z: 0 }));
  });
  K.inst(joinGeos(parts), P.oakCarved, list);
}
// đèn tường nến đồng hai nhánh (bóng nhỏ phát sáng): list [x,y,z,ry]
export function sconces(K, P, list) {
  const T = K.THREE, fr = [tf(T, new T.BoxGeometry(0.14, 0.26, 0.03), { y: 0 }), tf(T, new T.TorusGeometry(0.12, 0.012, 4, 8, 3.14), { y: 0.02, z: 0.1, rx: Math.PI / 2 }), tf(T, new T.CylinderGeometry(0.012, 0.012, 0.16, 4), { x: -0.12, y: 0.1, z: 0.1 }), tf(T, new T.CylinderGeometry(0.012, 0.012, 0.16, 4), { x: 0.12, y: 0.1, z: 0.1 })];
  K.inst(joinGeos(fr), P.goldMetal, list);
  const bulbs = [tf(T, new T.SphereGeometry(0.03, 6, 5), { x: -0.12, y: 0.2, z: 0.1 }), tf(T, new T.SphereGeometry(0.03, 6, 5), { x: 0.12, y: 0.2, z: 0.1 })];
  K.inst(joinGeos(bulbs), P.lampGlass, list);
}
// rèm dài (tấm cong nhẹ) : list [x,y,z,ry,scale]
export function drapes(K, mat, list, h = 2.3) {
  const T = K.THREE, g = new T.PlaneGeometry(0.34, h, 3, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.03);
  g.computeVertexNormals();
  K.inst(g, mat, list.map(([x, y, z, ry, s]) => [x, y + h / 2, z, ry, s]));
}
// ghế nằm tắm Thổ: đệm kem viền hoa văn tối nghiêng, khung gỗ khảm, tay vịn cong, chân thấp: list [x,y,z,ry,scale]
export function chaises(K, P, list) {
  const T = K.THREE, cream = new T.MeshStandardMaterial({ color: '#e3d8be', roughness: 0.95 }), dark = new T.MeshStandardMaterial({ color: '#3b2616', roughness: 0.5 });
  const pad = [tf(T, new T.BoxGeometry(0.58, 0.07, 0.8), { y: 0.42, z: 0.1, rx: 0.05 }), tf(T, new T.BoxGeometry(0.58, 0.07, 0.62), { y: 0.62, z: -0.5, rx: -0.5 })];
  K.inst(joinGeos(pad), cream, list);
  const fr = [tf(T, new T.BoxGeometry(0.66, 0.1, 0.9), { y: 0.34, z: 0.1 }), tf(T, new T.BoxGeometry(0.66, 0.06, 0.1), { y: 0.5, z: 0.5 }), tf(T, new T.BoxGeometry(0.06, 0.34, 0.5), { x: 0.34, y: 0.6, z: -0.45, rx: -0.5 }), tf(T, new T.BoxGeometry(0.06, 0.34, 0.5), { x: -0.34, y: 0.6, z: -0.45, rx: -0.5 })];
  [-1, 1].forEach((a) => [-1, 1].forEach((b) => fr.push(tf(T, new T.BoxGeometry(0.07, 0.3, 0.07), { x: a * 0.28, z: b * 0.38 + 0.1, y: 0.15 }))));
  K.inst(joinGeos(fr), dark, list);
  K.inst(joinGeos([tf(T, new T.BoxGeometry(0.5, 0.02, 0.04), { y: 0.465, z: 0.52 }), tf(T, new T.BoxGeometry(0.5, 0.02, 0.04), { y: 0.465, z: -0.28 })]), P.goldMetal, list);
}
// buồng thay đồ gỗ tối cao có cột tiện + khảm trắng: list [x,z,ry] rộng w
export function boothScreens(K, list, w = 1.6, h = 2.3) {
  const T = K.THREE, dark = new T.MeshStandardMaterial({ color: '#2d1c10', roughness: 0.5 }), inlay = new T.MeshStandardMaterial({ color: '#e8e0cc', roughness: 0.6 });
  const g = [tf(T, new T.BoxGeometry(w, h, 0.05), { y: h / 2 })];
  [-1, 1].forEach((s) => g.push(tf(T, new T.CylinderGeometry(0.045, 0.045, h + 0.1, 8), { x: s * w / 2, y: h / 2 })));
  g.push(tf(T, new T.BoxGeometry(w + 0.1, 0.08, 0.1), { y: h + 0.04 }));
  const ins = [];
  for (let i = 0; i < 8; i++) ins.push(tf(T, new T.BoxGeometry(0.05, 0.09, 0.07), { x: -w / 2 + 0.06, y: 0.3 + i * 0.27 }));
  K.inst(joinGeos(g), dark, list.map(([x, z, ry]) => [x, 0, z, ry, 1]));
  K.inst(joinGeos(ins), inlay, list.map(([x, z, ry]) => [x, 0, z, ry, 1]));
}
// ghế gỗ uốn (bentwood) tối có tay vịn cong, nhẹ tam giác (hạng ba): list [x,y,z,ry,scale]
export function bentwood(K, mat, list) {
  const T = K.THREE, len = 3.2, seg = K.low ? 6 : 8;
  const parts = [tf(T, new T.CylinderGeometry(0.2, 0.18, 0.05, seg), { y: 0.45 }), tf(T, new T.CylinderGeometry(0.22, 0.21, 0.34, seg, 1, true, Math.PI - len / 2, len), { y: 0.66, z: -0.02 })];
  [-1, 1].forEach((a) => [-1, 1].forEach((b) => parts.push(tf(T, new T.CylinderGeometry(0.02, 0.02, 0.45, 3), { x: a * 0.15, z: b * 0.15, y: 0.225 }))));
  K.inst(joinGeos(parts), mat, list);
}
// cửa sổ vòm (tường hướng +z, mặt trong nhìn về -z... nz = pháp tuyến vào phòng): kính sáng + khung tối + song chữ thập, gộp 1 mesh mỗi loại. list [[x, y0, z]] ; nz=±1
export function archWindows(K, list, nz, w, h, glow, frame) {
  const T = K.THREE, r = w / 2, hs = h - r, shape = new T.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, hs);
  shape.absarc(0, hs, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  const seg = K.low ? 6 : 10, flip = nz > 0 ? 0 : Math.PI;
  const gl = [], fr = [];
  list.forEach(([x, y0, z]) => {
    gl.push([new T.ShapeGeometry(shape, seg), x, y0, z + nz * 0.02, 0, flip]);
    fr.push([new T.TorusGeometry(r, 0.045, 5, seg * 2, Math.PI), x, y0 + hs, z + nz * 0.05, 0, flip]);
    fr.push([new T.BoxGeometry(0.09, hs, 0.07).translate(0, hs / 2, 0), x - r, y0, z + nz * 0.05, 0, flip]);
    fr.push([new T.BoxGeometry(0.09, hs, 0.07).translate(0, hs / 2, 0), x + r, y0, z + nz * 0.05, 0, flip]);
    fr.push([new T.BoxGeometry(0.05, h, 0.05).translate(0, h / 2, 0), x, y0, z + nz * 0.05, 0, flip]);
    fr.push([new T.BoxGeometry(w, 0.05, 0.05), x, y0 + hs * 0.55, z + nz * 0.05, 0, flip]);
    fr.push([new T.BoxGeometry(w + 0.2, 0.08, 0.1), x, y0, z + nz * 0.06, 0, flip]);
  });
  K.mesh(K.merge(gl), glow);
  K.mesh(K.merge(fr), frame);
}
// ghế xếp gỗ nan tối (boong dạo): lưng nan nghiêng + ghế nan + tay vịn + chân; list [x,y,z,ry,scale] (lưng về -z cục bộ)
export function slatChairs(K, mat, list) {
  const T = K.THREE, p = [];
  for (let i = 0; i < 4; i++) p.push(tf(T, new T.BoxGeometry(0.5, 0.07, 0.02), { y: 0.5 + i * 0.14, z: -0.28 - i * 0.05, rx: -0.3 }));
  for (let i = 0; i < 3; i++) p.push(tf(T, new T.BoxGeometry(0.5, 0.02, 0.12), { y: 0.3 - i * 0.012, z: -0.2 + i * 0.16 }));
  [-1, 1].forEach((s) => {
    p.push(tf(T, new T.BoxGeometry(0.04, 0.04, 0.5), { x: s * 0.27, y: 0.55, z: -0.05, rx: 0.1 }), tf(T, new T.BoxGeometry(0.04, 0.5, 0.04), { x: s * 0.27, y: 0.25, z: 0.2 }), tf(T, new T.BoxGeometry(0.04, 0.5, 0.04), { x: s * 0.27, y: 0.25, z: -0.3, rx: -0.4 }));
  });
  K.inst(joinGeos(p), mat, list);
}
