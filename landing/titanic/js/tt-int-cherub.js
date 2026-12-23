// Tượng cherub (em bé có cánh) đồng cầm đuốc đèn thuỷ tinh trên bệ trụ gỗ chạm — dựng thủ tục: thân Lathe, đầu tròn to + tóc xoăn, chân tay thon, cánh nhiều lông vũ Extrude cong.
// Dùng chung: cherubLamps(K,P,list) với list [[x,y,z,ry,scale]] (y = mặt sàn; bệ cao 1,0 m, tượng ~1,3 m + đuốc). 3 draw call cho mọi tượng (bệ, đồng, thuỷ tinh).
import { loadCherubGlb } from './tt-int-cherub-glb.js';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';

const ni = (g) => (g.index ? g.toNonIndexed() : g);
export const joinGeos = (list) => mergeGeometries(list.map(ni));
const tf = (T, geo, o = {}) => {
  geo.applyMatrix4(
    new T.Matrix4().compose(
      new T.Vector3(o.x || 0, o.y || 0, o.z || 0),
      new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)),
      new T.Vector3(o.sx || 1, o.sy || 1, o.sz || 1)
    )
  );
  return geo;
};
// một chiếc lông vũ: lá dài đùn mỏng có bevel, cong theo trục (lệch -z theo y^2) và hơi vặn; len/wid theo mét
const feather = (T, len, wid, bend, low) => {
  const sh = new T.Shape();
  sh.moveTo(0, 0);
  sh.quadraticCurveTo(wid * 1.1, len * 0.35, wid * 0.55, len * 0.8);
  sh.quadraticCurveTo(wid * 0.25, len * 1.02, 0, len);
  sh.quadraticCurveTo(-wid * 0.45, len * 0.72, -wid * 0.75, len * 0.4);
  sh.quadraticCurveTo(-wid * 0.9, len * 0.12, 0, 0);
  const g = new T.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: false, curveSegments: 2 }), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / len;
    p.setZ(i, p.getZ(i) - bend * y * y * len);
    p.setX(i, p.getX(i) + 0.05 * y * y * len);
  }
  return g;
};
// bàn chi thon: lathe có hai đầu tròn dọc từ p0 đến p1, bán kính r0 -> r1
const taper = (T, p0, p1, r0, r1, seg) => {
  const a = new T.Vector3(...p0), b = new T.Vector3(...p1), d = b.clone().sub(a), L = d.length();
  const g = new T.LatheGeometry([[0.001, -r0 * 0.6], [r0 * 0.8, -r0 * 0.3], [r0, 0], [(r0 + r1) / 2 * 1.1, L * 0.5], [r1, L], [r1 * 0.7, L + r1 * 0.5], [0.001, L + r1 * 0.7]].map(([r, y]) => new T.Vector2(r, y)), seg);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
  return g.translate(a.x, a.y, a.z);
};

export function cherubLamps(K, P, list) {
  const T = K.THREE, low = K.low, sg = low ? 5 : 6, B = [], add = (g, o) => B.push(tf(T, g, o));
  const lathe = (pts, n = low ? 8 : 12) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), n);
  add(lathe([[0.01, 0], [0.24, 0], [0.25, 0.04], [0.2, 0.08], [0.01, 0.09]]), {});                    // mỏm mây/đá dưới chân
  // chân mũm mĩm: trụ trái thẳng đứng, chân phải bước tới (đầu gối co); bàn chân tròn nhỏ
  B.push(taper(T, [-0.07, 0.5, 0], [-0.085, 0.27, 0.02], 0.07, 0.05, sg), taper(T, [-0.085, 0.27, 0.02], [-0.07, 0.11, 0], 0.05, 0.034, sg));
  B.push(taper(T, [0.07, 0.5, 0.01], [0.1, 0.36, 0.17], 0.07, 0.05, sg), taper(T, [0.1, 0.36, 0.17], [0.1, 0.17, 0.12], 0.05, 0.034, sg));
  add(new T.SphereGeometry(0.052, 6, 4), { x: -0.07, y: 0.115, z: 0.035, sz: 1.5, sy: 0.7 });
  add(new T.SphereGeometry(0.05, 6, 4), { x: 0.1, y: 0.15, z: 0.16, sz: 1.5, sy: 0.7 });
  // thân lathe bụng phệ + ngực
  add(lathe([[0.001, 0.43], [0.12, 0.45], [0.18, 0.54], [0.185, 0.64], [0.15, 0.76], [0.11, 0.86], [0.06, 0.92], [0.001, 0.94]], low ? 8 : 12), { rx: -0.08, sx: 0.88, sz: 0.74 });
  add(new T.TorusGeometry(0.16, 0.022, 4, low ? 8 : 12), { y: 0.62, rx: Math.PI / 2 + 0.1 });            // thắt lưng vải
  add(new T.ConeGeometry(0.2, 0.34, sg + 3, 1, true), { y: 0.46, z: 0.02, rz: -0.08, sx: 1, sz: 0.85 }); // dải vải quấn hông
  add(new T.CylinderGeometry(0.05, 0.06, 0.08, sg), { y: 0.95, x: 0.02 });                              // cổ
  add(new T.SphereGeometry(0.15, low ? 8 : 10, low ? 6 : 7), { y: 1.1, x: 0.035, z: 0.015, rz: -0.14, sx: 0.96, sy: 1.0, sz: 0.98 });   // đầu tròn to
  add(new T.SphereGeometry(0.05, 5, 4), { y: 1.04, x: 0.095, z: 0.12 });                                // má
  add(new T.SphereGeometry(0.05, 5, 4), { y: 1.04, x: -0.03, z: 0.13 });
  add(new T.SphereGeometry(0.02, 5, 4), { y: 1.08, x: 0.035, z: 0.155 });                               // mũi
  if (!low) for (let k = 0; k < 9; k++) {                                                              // tóc xoăn nhiều cầu nhỏ
    const a = k * 0.8, ring = k < 6 ? 1 : 0;
    add(new T.SphereGeometry(ring ? 0.052 : 0.058, 4, 3), { y: 1.19 + (ring ? 0 : 0.03) - ring * 0.02, x: 0.035 + Math.cos(a) * 0.09 * ring, z: 0.0 + Math.sin(a) * 0.09 * ring - 0.02 * (1 - ring) });
  }
  // tay phải giơ cao cầm đuốc, tay trái gập trước bụng, bàn tay tròn
  B.push(taper(T, [0.15, 0.86, 0], [0.26, 1.0, 0.03], 0.048, 0.038, sg), taper(T, [0.26, 1.0, 0.03], [0.23, 1.2, 0.05], 0.038, 0.034, sg));
  B.push(taper(T, [-0.15, 0.86, 0], [-0.21, 0.7, 0.1], 0.046, 0.036, sg), taper(T, [-0.21, 0.7, 0.1], [-0.05, 0.62, 0.19], 0.036, 0.032, sg));
  add(new T.SphereGeometry(0.045, 6, 4), { x: 0.23, y: 1.23, z: 0.05 });
  add(new T.SphereGeometry(0.04, 6, 4), { x: -0.04, y: 0.62, z: 0.19 });
  // cánh cong nhiều lông xếp hai lớp (lớp trong bỏ ở nấc thấp), mở ra sau lưng và ngả lên
  [-1, 1].forEach((sgn) => {
    const rows = low ? [[4, 0.5, 0.1, 0]] : [[6, 0.5, 0.095, 0], [5, 0.34, 0.08, 0.02]];
    rows.forEach(([n, len, wid, dz]) => {
      for (let k = 0; k < n; k++) {
        const t = k / (n - 1), ang = 0.3 + t * 0.9, l = len * (1 - 0.35 * Math.abs(t - 0.45));
        add(feather(T, l, wid, 0.35, low), { x: sgn * (0.06 + 0.02 * t), y: 0.8 - 0.02 * t, z: -0.12 - dz, rz: -sgn * ang, ry: sgn * 0.62, rx: -0.12 });
      }
    });
  });
  // đuốc: cán + đài + ngọn lửa thuỷ tinh
  add(lathe([[0.01, 0], [0.025, 0.02], [0.03, 0.09], [0.07, 0.15], [0.085, 0.2], [0.07, 0.205], [0.01, 0.2]]), { x: 0.23, y: 1.24, z: 0.05 });
  const glass = lathe([[0.01, 0.2], [0.06, 0.23], [0.09, 0.3], [0.08, 0.4], [0.05, 0.48], [0.02, 0.56], [0.005, 0.62]]);
  tf(T, glass, { x: 0.23, y: 1.24, z: 0.05 });
  const ped = joinGeos([
    tf(T, new T.BoxGeometry(0.62, 0.14, 0.62), { y: 0.07 }),
    tf(T, new T.BoxGeometry(0.5, 0.1, 0.5), { y: 0.19 }),
    tf(T, new T.BoxGeometry(0.42, 0.62, 0.42), { y: 0.55 }),
    tf(T, new T.BoxGeometry(0.5, 0.08, 0.5), { y: 0.9 }),
    tf(T, new T.BoxGeometry(0.58, 0.07, 0.58), { y: 0.965 }),
    tf(T, new T.SphereGeometry(0.09, 6, 4), { y: 0.55, x: 0.215, sx: 0.4, sy: 1.5 }),                // mảng chạm nổi 4 mặt bệ
    tf(T, new T.SphereGeometry(0.09, 6, 4), { y: 0.55, x: -0.215, sx: 0.4, sy: 1.5 }),
    tf(T, new T.SphereGeometry(0.09, 6, 4), { y: 0.55, z: 0.215, sz: 0.4, sy: 1.5 }),
    tf(T, new T.SphereGeometry(0.09, 6, 4), { y: 0.55, z: -0.215, sz: 0.4, sy: 1.5 })
  ]);
  const top = list.map(([x, y, z, ry, s = 1]) => [x, y + 1.0 * s, z, ry, s]);
  K.inst(ped, P.mahoganyDark, list);
  const proc = [K.inst(joinGeos(B), P.bronze, top), K.inst(glass, P.lampGlass, top)];
  loadCherubGlb(K, P, top, proc);   // có models/cherub.glb thì thay tượng thủ tục (bệ giữ nguyên)
}
