// RMS Carpathia (Cunard 1903) dựng thủ tục theo ảnh lịch sử (docs/titanic-ref/carpathia-*.jpg, Wikimedia Commons, phạm vi công cộng).
// Số đo công bố: dài ~165 m, rộng ~19,7 m. Tỉ lệ cột/ống khói/nhà boong là ƯỚC TÍNH từ ảnh (bản tái dựng minh hoạ).
// Cục bộ: mũi +x, mạn phải +z, y=0 là đáy mớn nước giả định; mặt nước thật nằm ở y = WL (tàu được hạ xuống WL khi đặt vào cảnh).
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';
import { glowTexture } from './tt-tex.js';
import { addDetail, hullSeams } from './tt-carpathia-detail.js';
import { createRescue } from './tt-carpathia-rescue.js';

export const CARP = { L: 165, W: 19.7 }, WL = 2.2;
const L = CARP.L, B = CARP.W / 2, N = 56;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const prof = (u) => (u < 0.1 ? Math.sqrt(Math.max(0, 1 - ((0.1 - u) / 0.1) ** 2)) : u < 0.72 ? 1 : 1 - 0.97 * ((u - 0.72) / 0.28) ** 1.8);
export const deckY = (u) => 13 + 3.4 * sm(0.8, 1, u) ** 1.4 + 1.8 * (1 - sm(0, 0.18, u)) ** 2;          // mạn khô cao, cong lên ở mũi và đuôi
export const xOf = (i) => -L / 2 + L * (0.5 - 0.5 * Math.cos((Math.PI * i) / N));
const MASTS = [[63, 48], [46, 54], [-2, 60], [-34, 52]];
const RED = '#7a2019', BOOT = '#3a3330', BLACK = '#1d2027', WHITE = '#e4e0d3', DECK = '#5a4d38', HATCH = '#26231f', FUN = '#7a3622';
const WOOD = '#6d5a3c', DARK = '#232833', RAIL = '#efece2';
const rgb = (color, n) => { const c = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; } return a; };

// thân tàu: loft theo hàng cao độ; mỗi đoạn một màu; dải trắng ở đoạn giữa; mũi dốc thẳng
function hullGeo() {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  const rows = (d) => [[-4, 0.12, RED], [-3, 0.55, RED], [-1.4, 0.9, RED], [-0.4, 0.98, BOOT], [1, 1, BLACK], [d - 3.2, 1, 'W'], [d - 0.2, 1, BLACK], [d, 1, BLACK], [d + 1.15, 1, BLACK]];
  for (let r = 0; r < 8; r++) for (const sg of [-1, 1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) {
      const x = xOf(i), u = (x + L / 2) / L, d = deckY(u), rw = rows(d), rake = 6 * sm(0.86, 1, u);
      const cc = rw[r][2] === 'W' ? new THREE.Color(BLACK).lerp(new THREE.Color('#f4f1e6'), sm(0.12, 0.2, u) * (1 - sm(0.76, 0.84, u))) : c.set(rw[r][2]);
      for (const k of [r, r + 1]) {
        const [y, f] = rw[k], sh = rake * (1 - (y + 4) / (d + 5.15));
        pos.push(x - sh, y, sg * B * prof(u) * f); col.push(cc.r, cc.g, cc.b);
      }
    }
    for (let i = 0; i < N; i++) {
      const a = base + i * 2;
      if (sg > 0) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const base = pos.length / 3; c.set(DECK);                                                           // mặt boong chính
  for (let i = 0; i <= N; i++) {
    const x = xOf(i), u = (x + L / 2) / L, d = deckY(u) + 0.25, b = B * prof(u) * 0.97;
    for (const sg of [-1, 1]) { pos.push(x, d, sg * b); col.push(c.r, c.g, c.b); }
  }
  for (let i = 0; i < N; i++) { const a = base + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// bộ gom khối đặc: add(hình, màu, vị trí, xoay, tỉ lệ) rồi gộp một mesh
function kit() {
  const parts = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const add = (geo, color, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv'); q.setFromEuler(e.set(rx, ry, rz));
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz)); g.applyMatrix4(m);
    g.setAttribute('color', new THREE.BufferAttribute(rgb(color, g.attributes.position.count), 3)); parts.push(g);
  };
  const box = (w, h, d, color, x, y, z) => add(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z);
  return { add, box, parts };
}
const cyl = (K, r, h, color, x, y, z, rz = 0, r2 = r) => K.add(new THREE.CylinderGeometry(r2, r, h, 6), color, x, y, z, 0, 0, rz);

function superstructure(K, dm, low) {
  const T1 = dm + 3.3, T2 = T1 + 3.1;                                                                // mái boong dạo / mái boong thuyền
  K.box(70, 3.3, 11, WHITE, 8, dm, 0); K.box(72, 0.4, 16, WHITE, 8, T1 - 0.4, 0);                      // thân nhà boong dạo + mái chìa rộng hơn (boong dạo)
  K.box(46, 3.1, 11.4, WHITE, -4, T1, 0); K.box(11, 3.2, 8.4, WHITE, 24, T2, 0);                       // nhà boong thuyền + nhà ống khói
  K.box(9, 3.1, 13.6, WHITE, 39, T1, 0); K.box(6.5, 2.8, 8, WHITE, 39, T2, 0); K.box(3.4, 2, 5, WHITE, 39, T2 + 2.8, 0);   // buồng lái nhiều tầng lùi dần
  K.box(5, 0.35, 19.6, WHITE, 40, T2 - 0.4, 0);                                                      // cánh cầu mở hai bên
  K.box(14, 3.4, 12, WHITE, -53, dm + 0.3, 0); K.box(9, 3.4, 8, WHITE, 58, dm + 0.3, 0); K.box(7, 2.6, 6, WHITE, -53, dm + 3.7, 0);
  for (const sg of [-1, 1]) {
    K.box(66, 0.9, 0.3, DARK, 8, dm + 1.0, sg * 5.55); K.box(42, 0.9, 0.3, DARK, -4, T1 + 1.0, sg * 5.75); K.box(8, 0.9, 0.3, DARK, 39, T1 + 1.0, sg * 6.85);
    K.box(70, 0.12, 0.12, RAIL, 8, T1 + 0.9, sg * 7.9); K.box(46, 0.12, 0.12, RAIL, -4, T2 + 0.9, sg * 5.7);                // lan can trắng
  }
  if (!low) for (let i = 0; i <= 22; i++) for (const sg of [-1, 1]) K.box(0.35, 3, 0.35, WHITE, -27 + i * 3.3, dm + 0.2, sg * 7.7);   // cột chống boong dạo
  K.box(11, 1.2, 9, HATCH, 14, dm, 0); K.box(8, 1.4, 9, HATCH, 53, dm, 0); K.box(8, 1.4, 9, HATCH, -40, dm, 0);
}
function funnel(K, dm) {
  const f0 = dm + 3.3 + 3.1 + 2.4, fh = 31, fx = 24, geo = new THREE.CylinderGeometry(1, 1, 1, 20), lean = 0.06;   // thon, bầu dục hẹp, nghiêng nhẹ ra sau
  const slice = (a, b, color) => {
    const yc = f0 + fh * (a + b) / 2, w = 1 - 0.1 * (a + b) / 2;
    K.add(geo, color, fx - lean * (yc - f0), yc, 0, 0, 0, lean, 4.2 * w, fh * (b - a), 3 * w);
  };
  slice(0, 0.7, FUN); slice(0.7, 0.75, BLACK); slice(0.75, 0.82, FUN); slice(0.82, 0.86, BLACK); slice(0.86, 1, BLACK);
  return f0 + fh;
}
function masts(K, dm, low) {
  MASTS.forEach(([x, h], i) => {
    cyl(K, 0.5, h, WOOD, x, dm + h / 2, 0, 0, 0.26); K.box(0.3, 0.3, 5.6, WOOD, x, dm + h * 0.7, 0); K.box(0.26, 0.26, 4, WOOD, x, dm + h * 0.86, 0);
    if (i < 2) K.box(3, 1.5, 0.05, i ? '#8e1f1a' : '#d8d4c6', x - 1.7, dm + h - 1.2, 0);               // cờ nhỏ ở đỉnh cột
  });
  if (low) return;
  [[63, -1], [46, 1], [-34, -1]].forEach(([x, dx]) => {                                              // cần cẩu hàng (derrick)
    const el = 0.95; cyl(K, 0.2, 24, '#3b3326', x + dx * 12 * Math.cos(el), dm + 3 + 12 * Math.sin(el), 0, -dx * (Math.PI / 2 - el));
  });
  for (let i = 0; i < 4; i++) cyl(K, 0.75, 3.2, WHITE, 18 + i * 2.6, dm + 8.6, -3.4 + (i % 2) * 6.8, 0, 0.5);   // ống thông gió quanh ống khói
}
// 16 xuồng trắng trên giá ở hai mạn boong thuyền: thân thon hai đầu nhọn + gờ đen + trụ giá
function boatsMesh(K, dm) {
  const g = new THREE.SphereGeometry(1, 12, 6), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { if (p.getY(i) < 0) p.setY(i, p.getY(i) * 0.15); p.setX(i, p.getX(i) * (1 + 0.15 * Math.abs(p.getZ(i)))); }
  const y = dm + 3.3 + 3.1 + 0.9;
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
    const x = -23 + i * 6;
    K.add(g, '#ece8d8', x, y + 0.9, s * 6.1, 0, 0, 0, 2.8, 1.25, 1.1); K.add(g, '#3a3a38', x, y + 1.35, s * 6.1, 0, 0, 0, 2.6, 0.3, 0.8);
    K.box(0.3, 1.2, 0.3, DARK, x - 1.6, y - 0.9, s * 6.1); K.box(0.3, 1.2, 0.3, DARK, x + 1.6, y - 0.9, s * 6.1);
  }
}
function rigging(dm, low) {
  const seg = [], P = MASTS.map(([x, h]) => [x, dm + h, 0]), ln = (a, b) => seg.push(...a, ...b);
  for (let i = 0; i < 3; i++) ln(P[i], P[i + 1]);
  P.forEach(([x, y]) => [-1, 1].forEach((s) => { ln([x, y - 8, 0], [x - 9, dm + 3, s * 7.8]); ln([x, y - 8, 0], [x + 9, dm + 3, s * 7.8]); }));
  ln(P[0], [CARP.L / 2 - 2, deckY(1) + 1, 0]); ln(P[3], [-CARP.L / 2 + 6, deckY(0.05) + 1, 0]);
  if (!low) P.forEach(([x, y]) => ln([x, y, 0], [x, dm + 3, 0]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#2a2824', transparent: true, opacity: 0.4 }));
}
function lights(low, mobile, glow, dm) {
  const pos = [], st = low ? 5.2 : mobile ? 3.4 : 2.4, T1 = dm + 3.3;
  for (const s of [-1, 1]) {
    for (let x = -64; x <= 60; x += st) { const u = (x + L / 2) / L; pos.push(x, deckY(u) - 3.4, s * (B * prof(u) + 0.1)); }       // cửa tròn trên thân
    for (let x = -30; x <= 40; x += st * 0.9) pos.push(x, dm + 1.4, s * 5.7);                                                        // cửa sổ nhà boong dạo
    for (let x = -26; x <= 26; x += st * 1.1) pos.push(x, T1 + 1.4, s * 5.9);                                                        // cửa sổ boong thuyền
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: glow, color: '#ffbb66', size: mobile ? 2.8 : 2.2, sizeAttenuation: true, transparent: true,
    opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  return { pts: new THREE.Points(g, mat), mat };
}
// bọt sóng quanh thân ở mực nước: dải mờ theo biên thân, hơi dập dờn
function foam() {
  const pos = [], uv = [], idx = [], cv = document.createElement('canvas'); cv.width = 4; cv.height = 64;
  const x2 = cv.getContext('2d'), gr = x2.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(0.35, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x2.fillStyle = gr; x2.fillRect(0, 0, 4, 64);
  for (let i = 0; i <= N; i++) {
    const u = (xOf(i) + L / 2) / L, b = B * prof(u) * 0.99, w = 3.6 + 3 * sm(0.8, 1, u), sh = 6 * sm(0.86, 1, u) * (1 - (WL + 4) / (deckY(u) + 5.15));
    for (const s of [-1, 1]) { pos.push(xOf(i) - sh, WL + 0.18, s * (b - 0.15), xOf(i) - sh, WL + 0.18, s * (b + w)); uv.push(i / N, 0.6, i / N, 1); }
  }
  for (let i = 0; i < N; i++) for (let s = 0; s < 2; s++) { const a = i * 4 + s * 2, c = a + 4; idx.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const t = new THREE.CanvasTexture(cv), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const sh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, color: '#03060a', transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide }));
  sh.position.y = -0.1; sh.renderOrder = 1;                                                           // bóng tối sát thân tạo đường cắt nước
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 2; mesh.add(sh); return mesh;
}
export function createCarpathia({ mobile = false, tier = 'high' } = {}) {
  const low = tier === 'low' || tier === 'off', glow = glowTexture(), g = new THREE.Group(), K = kit(), dm = deckY(0.5);
  superstructure(K, dm, low); addDetail(K, { dm, deckY, L, low }); const topY = funnel(K, dm); masts(K, dm, low); if (!low) boatsMesh(K, dm);
  const solid = mergeGeometries([hullGeo(), ...K.parts].map((x) => (x.index ? x.toNonIndexed() : x)));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.15, emissive: '#8a96b4', emissiveIntensity: 0.3, side: THREE.DoubleSide });
  const EM = '#include <emissivemap_fragment>';
  mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace(EM, EM + '\n totalEmissiveRadiance *= vColor.rgb;'); };
  const body = new THREE.Mesh(solid, mat); g.add(body); g.add(rigging(dm, low));
  const fo = foam(); g.add(fo); g.add(hullSeams({ deckY, prof, xOf, N, L, B, low }));
  const L1 = lights(low, mobile, glow, dm); g.add(L1.pts);
  const lamp = (x, y, z, c, s) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.position.set(x, y, z); sp.scale.setScalar(s); g.add(sp);
  };
  lamp(-2, dm + 61, 0, '#fff4d8', 7); lamp(63, dm + 49, 0, '#fff4d8', 6); lamp(38, dm + 9, 9.4, '#3dff7a', 4.5); lamp(38, dm + 9, -9.4, '#ff3b2f', 4.5); lamp(-L / 2 + 2, dm + 4, 0, '#fff4d8', 4);
  const puffs = [], pm = new THREE.SpriteMaterial({ map: glow, color: '#4a4a4c', transparent: true, opacity: 0.5, depthWrite: false });   // khói ống khói
  const nP = low ? 5 : mobile ? 8 : 14; for (let i = 0; i < nP; i++) { const sp = new THREE.Sprite(pm.clone()); g.add(sp); puffs.push(sp); }
  const flares = [];                                                                                  // pháo hiệu (giờ bắn ƯỚC TÍNH)
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: i % 2 ? '#ff5a3c' : '#4dff88', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.visible = false; g.add(sp); flares.push(sp);
  }
  const rescue = createRescue({ dm, B, prof, mobile, low }); g.add(rescue.group);
  g.userData = {
    rescue, pm: L1.mat, dm, topY, hull: body, mat,
    tick(ts, T, dist) {
      rescue.update(T, ts); mat.emissiveIntensity = 0.45 + 0.9 * sm(1670, 1780, T); fo.material.opacity = 0.3 + 0.08 * Math.sin(ts * 1.7);
      puffs.forEach((p, i) => {
        const k = (ts * 0.05 + i / nP) % 1, a = k < 0.1 ? k * 10 : 1 - (k - 0.1) / 0.9;
        p.position.set(24 - k * 70, topY + k * 14, 0.8 * Math.sin(i * 3 + ts * 0.2)); p.scale.setScalar(5 + k * 24); p.material.opacity = 0.42 * a * Math.min(1, 160 / Math.max(160, dist * 0.2));
      });
      flares.forEach((f, i) => {
        const k = (T - (1650 + i * 15)) / 1.8; f.visible = k > 0 && k < 1.2; if (!f.visible) return;
        f.position.set(40 + i * 3, topY + 8 + 70 * Math.min(1, k * 1.4), 0); f.scale.setScalar(k < 1 ? 12 : 12 * (1.2 - k) * 5); f.material.opacity = k < 1 ? 1 : (1.2 - k) * 5;
      });
    }
  };
  g.name = 'carpathia'; return g;
}
// quỹ đạo: tới từ đông nam lúc ~03:20, giảm tốc và xoay ngang mạn giữa băng quanh 04:00, rồi đứng yên (ƯỚC TÍNH, không có số liệu vị trí chính xác)
export const T_CARP0 = 1640, T_CARP1 = 1690, FINAL = { x: -70, z: 300 };
export function carpPose(T, out = {}) {
  const k = Math.min(1, Math.max(0, (T - T_CARP0) / (T_CARP1 - T_CARP0))), e = 1 - (1 - k) ** 2.2, sx = -1250, sz = 2500;
  out.x = sx + (FINAL.x - sx) * e; out.z = sz + (FINAL.z - sz) * e; out.visible = T >= T_CARP0 - 2;
  const head = Math.atan2(-(FINAL.z - sz), FINAL.x - sx), turn = sm(0.55, 1, k);
  out.ry = head * (1 - turn) + (Math.PI + 0.12) * turn; out.speed = 1 - k; return out;
}
