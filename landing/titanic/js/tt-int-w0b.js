import { mats4 } from './tt-int-tex4.js';
import { parts2 } from './tt-int-w0b2.js';
// W0b: đồ/ánh sáng dùng riêng cho phòng ăn, hút thuốc, Café Parisien (tạm tách; sau gộp vào deckkit). Hàm: tone, win, plane, cove, parts.
const arc = (THREE, r, h, a0, a1, seg, rot = 0) => {
  const g = new THREE.CylinderGeometry(r, r, h, seg, 1, true, a0, a1 - a0);
  g.rotateY(rot);
  return g;
};
// đổi sắc hemi/đèn theo ảnh gốc: trắng sáng (phòng ăn/Café) hoặc ấm nhẹ (hút thuốc); k = hệ số cường độ, pk = hệ số đèn điểm
export function tone(K, { hemi, k = 1, lamp = 0xfff1de, pk = 1 }) {
  K.hemiK = k;
  const st = K.setTod;
  K.setTod = (t) => {
    st(t);
    const h = K.R.lights[0];
    if (hemi != null) h.color.setHex(hemi);
    h.intensity *= 1;
    K.R.lights.forEach((l, i) => {
      if (i) {
        l.color.setHex(lamp);
        l.intensity *= pk;
      }
    });
    K.g.userData.setTod = K.setTod;
  };
}
// mặt phẳng phủ (alpha) hướng xuống/đứng: dùng cho giàn mắt cáo, trần, ô kính
export function plane(K, w, h, mat, x, y, z, rx, ry, rep) {
  const mm = mat.clone();
  if (rep) {
    mm.map = mat.map.clone();
    mm.map.needsUpdate = true;
    mm.map.wrapS = mm.map.wrapT = K.THREE.RepeatWrapping;
    mm.map.repeat.set(w / rep, h / rep);
    if (mm.emissiveMap) mm.emissiveMap = mm.map;
  }
  return K.plane(w, h, mm, x, y, z, rx, ry);
}
// cảnh ngoài cửa sổ (trời + biển) theo Ngày/Hoàng hôn/Đêm; không đưa vào panes nên không bị engine ẩn
function viewMat(K) {
  if (K._view) return K._view;
  const m = mats4(K.THREE).seaView.clone(),
    st = K.setTod,
    C = { day: 0xffffff, dusk: 0xe8a070, night: 0x1a2640 };
  K._view = m;
  K.setTod = (t) => {
    st(t);
    m.color.setHex(C[t] ?? C.night);
    K.g.userData.setTod = K.setTod;
  };
  return m;
}
// cửa sổ có overlay (vòm chì / kính màu / khung trắng): sky phía sau + 1 plane overlay; khai báo windows cho engine; nx,nz hướng VÀO phòng
export function win(K, x, y, z, w, h, nx, nz, overlay, ow = w, oh = h, skyInset = 0.04) {
  const ry = Math.atan2(nx, nz),
    grp = new K.THREE.Group();
  grp.position.set(x, y + h / 2, z);
  grp.rotation.y = ry;
  K.g.add(grp);
  const sky = new K.THREE.Mesh(new K.THREE.PlaneGeometry(w, h), viewMat(K));
  sky.position.z = 0;
  grp.add(sky);
  const ov = new K.THREE.Mesh(new K.THREE.PlaneGeometry(ow, oh), overlay);
  ov.position.z = 0.02;
  grp.add(ov);
  K.R.windows.push({ x: x + K.ox, y: y + K.fy + h / 2, z: z + (K.oz || 0), w, h, nx, nz });
  return grp;
}
// gờ vát (cove) quanh trần: 4 dải nghiêng 45° (đi từ tường ra trần)
export function cove(K, hx, hz, H, mat, w = 0.5) {
  const T = K.THREE;
  [[0, 0, hz, 0, hx * 2], [0, 0, -hz, Math.PI, hx * 2], [hx, 0, 0, Math.PI / 2, hz * 2], [-hx, 0, 0, -Math.PI / 2, hz * 2]].forEach(([x, y, z, ry, len]) => {
    const g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    K.g.add(g);
    const m = new T.Mesh(new T.BoxGeometry(len, 0.03, w * 1.414), mat);
    m.position.set(0, H - w / 2, -w / 2);
    m.rotation.x = Math.PI / 4;
    g.add(m);
  });
}
// trần phủ texture hoa văn (cell = số m mỗi ô lặp)
export function ceilOrn(K, x0, z0, x1, z1, y, mat, cell = 8) {
  const mm = mat.clone();
  mm.map = mat.map.clone();
  mm.map.needsUpdate = true;
  mm.map.repeat.set((x1 - x0) / cell, (z1 - z0) / cell);
  const m = K.mesh(new K.THREE.PlaneGeometry(x1 - x0, z1 - z0), mm, (x0 + x1) / 2, y, (z0 + z1) / 2);
  m.rotation.x = Math.PI / 2;
  return m;
}
export const parts = {
  ...parts2,
  // cột ốp tròn có đầu cột + bệ (hợp nhất)
  column(K, h = 2.9) {
    const T = K.THREE;
    return K.merge([
      [new T.CylinderGeometry(0.17, 0.19, h - 0.5, 10), 0, h / 2, 0],
      [new T.CylinderGeometry(0.28, 0.28, 0.14, 10), 0, 0.07, 0],
      [new T.CylinderGeometry(0.2, 0.2, 0.12, 10), 0, 0.2, 0],
      [new T.CylinderGeometry(0.31, 0.19, 0.3, 10), 0, h - 0.38, 0],
      [new T.BoxGeometry(0.66, 0.1, 0.66), 0, h - 0.18, 0],
      [new T.BoxGeometry(0.76, 0.08, 0.76), 0, h - 0.09, 0]
    ]);
  },
  // bàn chữ nhật mặt tối (không khăn) chân tiện
  rectTable(K, w = 1.5, d = 0.95) {
    const T = K.THREE;
    return K.merge([
      [new T.BoxGeometry(w, 0.05, d), 0, 0.73, 0],
      [new T.BoxGeometry(w + 0.06, 0.03, d + 0.06), 0, 0.7, 0],
      ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [new T.CylinderGeometry(0.04, 0.03, 0.7, 4), (a * (w - 0.14)) / 2, 0.35, (b * (d - 0.14)) / 2])
    ]);
  },
  roundTable(K, r = 0.5) {
    const T = K.THREE;
    return K.merge([
      [new T.CylinderGeometry(r, r, 0.04, K.low ? 12 : 20), 0, 0.73, 0],
      [new T.CylinderGeometry(0.05, 0.07, 0.7, 8), 0, 0.36, 0],
      [new T.CylinderGeometry(0.28, 0.3, 0.04, 12), 0, 0.02, 0]
    ]);
  },
  // đèn ốp trần/đèn chụp hoa: bát + khung (hợp nhất) — bóng đèn tách để InstancedMesh phát sáng
  plafond(K, r = 0.55) {
    const T = K.THREE;
    return K.merge([
      [new T.CylinderGeometry(r, r * 0.8, 0.1, 16), 0, 0.0, 0],
      [new T.TorusGeometry(r, 0.03, 5, 16), 0, 0.05, 0, Math.PI / 2],
      [new T.CylinderGeometry(r * 0.4, r * 0.6, 0.14, 12), 0, -0.1, 0]
    ]);
  },
  bulbRing(K, r = 0.4, n = 6) {
    const T = K.THREE,
      L = [];
    for (let i = 0; i < n; i++) L.push([new T.SphereGeometry(0.08, 5, 4), Math.cos((i / n) * 6.283) * r, -0.1, Math.sin((i / n) * 6.283) * r]);
    L.push([new T.SphereGeometry(0.12, 6, 5), 0, -0.14, 0]);
    return K.merge(L);
  }
};
