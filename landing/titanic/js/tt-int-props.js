// Đồ đạc/kiến trúc hình học dùng chung "theo ảnh lịch sử" (W0b), dựng bằng primitive gộp + InstancedMesh (ít draw call). Cần K (tt-int-kit make) và P (proMats, tt-int-tex4.js).
// DANH SÁCH: cherubLamps(K,P,list)  tượng cherub cầm đuốc đèn trên bệ gỗ; list [[x,y,z,ry,scale]] (3 draw call cho mọi tượng)
//   scrollRails(K,P,segs)  lan can sắt uốn cuộn + tay vịn gỗ; segs [[x0,y0,z0,x1,y1,z1,h?]] (dốc được; 2-3 draw call)
//   fanSteps(K,P,x,y,z,dir,w,n)  bậc đá bầu cong ở chân thang   | cofferCeiling(K,P,x0,z0,x1,z1,y,cell)  trần ô lõm viền thạch cao
//   panelWall(K,P,x0,z0,x1,z1,h,mat,pw,ph)  tường panel khung gờ (mat = P.plasterFrame/oakCarved/mahoganyDark) + phào   | columns(K,P,list,H) cột Corinth + bệ chạm
//   bergeres(K,P,list)  ghế bành mây tựa cong đệm da   | roundTables(K,P,list)  bàn tròn chân tiện mặt da | ceilingLamps(K,P,list)  đèn ốp trần thuỷ tinh tròn
//   neutralLights(K,hex?)  đèn điểm trắng-ấm trung tính   | palms(K,P,list)  chậu đồng + cọ lá cong   (list đều [[x,y,z,ry,scale]], toạ độ cục bộ khu)
import { joinGeos } from './tt-int-cherub.js';

export { cherubLamps } from './tt-int-cherub.js';

const tf = (THREE, geo, o = {}) => {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(o.x || 0, o.y || 0, o.z || 0),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)),
    new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1)
  );
  const g = geo.index ? geo : geo;
  g.applyMatrix4(m);
  return g;
};
const join = joinGeos;

export function scrollRails(K, P, segs) {
  const T = K.THREE, quads = [], hr = [], low = K.low;
  segs.forEach(([x0, y0, z0, x1, y1, z1, h = 0.92]) => {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.max(1, Math.round(len / 0.7)), hl = Math.hypot(x1 - x0, z1 - z0) || 1;
    const nx = -(z1 - z0) / hl, nz = (x1 - x0) / hl;
    // hai lớp sắt uốn lệch nhau 0,07 m (mặt sau xoay uv) để có chiều sâu; mỗi lớp là một quad alpha
    (low ? [0] : [-1, 1]).forEach((side, li) => {
      const o = side * 0.035, g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute([x0 + nx * o, y0, z0 + nz * o, x1 + nx * o, y1, z1 + nz * o, x1 + nx * o, y1 + h, z1 + nz * o, x0 + nx * o, y0 + h, z0 + nz * o], 3));
      const u = li ? 0.5 : 0;
      g.setAttribute('uv', new T.Float32BufferAttribute([u, 0, u + n, 0, u + n, 1, u, 1], 2));
      g.setAttribute('normal', new T.Float32BufferAttribute([nx, 0, nz, nx, 0, nz, nx, 0, nz, nx, 0, nz], 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      quads.push(g);
    });
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, ry = Math.atan2(-dz, dx), rz = Math.atan2(dy, Math.hypot(dx, dz));
    const part = (hh, d, yo) => {
      const b = new T.BoxGeometry(len, hh, d);
      b.rotateZ(rz);
      b.rotateY(ry);
      b.translate((x0 + x1) / 2, (y0 + y1) / 2 + yo, (z0 + z1) / 2);
      hr.push(b);
    };
    part(0.11, 0.2, h + 0.05);   // tay vịn gỗ dày
    part(0.09, 0.15, 0.04);      // thanh chân
    part(0.05, 0.1, h * 0.5);    // thanh giữa mảnh làm khung
    // trụ vuông ở hai đầu (cao hơn tay vịn) + núm tròn
    [[x0, y0, z0], [x1, y1, z1]].forEach(([px, py, pz]) => {
      const p = new T.BoxGeometry(0.2, h + 0.3, 0.2);
      p.translate(px, py + (h + 0.3) / 2 - 0.02, pz);
      hr.push(p);
      const c = new T.SphereGeometry(0.1, 6, 4);
      c.translate(px, py + h + 0.34, pz);
      hr.push(c);
    });
  });
  const mq = K.mesh(join(quads), P.ironScroll);
  K.mesh(join(hr), P.woodRail);
  return mq;
}

export function fanSteps(K, P, x, y, z, dir, w, n = 2) {
  const T = K.THREE;
  for (let k = 0; k < n; k++) {
    const h = (0.1875 * (k + 1)) / n, r = w / 2 + 0.3 * (n - k);
    const g = new T.CylinderGeometry(r, r, h, 28, 1, false, dir < 0 ? Math.PI : 0, Math.PI);
    const m = K.mesh(g, P.stoneStep, x, y + h / 2, z);
    m.scale.x = 0.45 + 0.05 * (n - k);
    m.position.x = x + dir * 0.02;
  }
}

export function cofferCeiling(K, P, x0, z0, x1, z1, y, cell = 3) {
  const T = K.THREE, w = x1 - x0, d = z1 - z0, tx = P.rep(P.ceilCoffer.map, Math.round(w / cell), Math.round(d / cell));
  const mm = P.ceilCoffer.clone();
  mm.map = tx;
  const pl = K.mesh(new T.PlaneGeometry(w, d), mm, (x0 + x1) / 2, y, (z0 + z1) / 2);
  pl.rotation.x = Math.PI / 2;
  const nx = Math.round(w / cell), nz = Math.round(d / cell), B = [];
  for (let i = 0; i <= nx; i++) {
    const x = x0 + (i * w) / nx;
    B.push(tf(T, new T.BoxGeometry(0.34, 0.05, d), { x, y: y - 0.025, z: (z0 + z1) / 2 }), tf(T, new T.BoxGeometry(0.16, 0.12, d), { x, y: y - 0.06, z: (z0 + z1) / 2 }));
  }
  for (let j = 0; j <= nz; j++) {
    const z = z0 + (j * d) / nz;
    B.push(tf(T, new T.BoxGeometry(w, 0.05, 0.34), { x: (x0 + x1) / 2, y: y - 0.025, z }), tf(T, new T.BoxGeometry(w, 0.12, 0.16), { x: (x0 + x1) / 2, y: y - 0.06, z }));
  }
  K.mesh(join(B), P.plasterWhite);
}

export function panelWall(K, P, x0, z0, x1, z1, h, mat, pw = 2.2, ph = 2.6) {
  const len = Math.hypot(x1 - x0, z1 - z0), w = K.wall(x0, z0, x1, z1, h, mat), a = Math.atan2(-(z1 - z0), x1 - x0);
  w.material.emissiveMap = w.material.map = P.rep(mat.map, Math.max(1, Math.round(len / pw)), Math.max(1, Math.round(h / ph)));
  if (mat.bumpMap) w.material.bumpMap = P.rep(mat.bumpMap, Math.max(1, Math.round(len / pw)), Math.max(1, Math.round(h / ph)));
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  K.box(len, 0.28, 0.34, P.plasterWhite, cx, h - 0.28, cz, a);
  K.box(len, 0.1, 0.4, P.plasterWhite, cx, h - 0.38, cz, a);
  K.box(len, 0.2, 0.3, P.plasterWhite, cx, 0, cz, a);
  return w;
}

export function columns(K, P, list, H = 2.6) {
  const T = K.THREE, seg = K.low ? 8 : 12, pts = (a) => a.map(([r, y]) => new T.Vector2(r, y));
  const shaft = new T.LatheGeometry(pts([[0.01, 0.5], [0.3, 0.5], [0.3, 0.6], [0.24, 0.66], [0.21, 0.72], [0.19, H - 0.55], [0.22, H - 0.5], [0.22, H - 0.42], [0.32, H - 0.18], [0.36, H - 0.1], [0.01, H - 0.1]]), seg);
  const parts = [shaft, tf(T, new T.BoxGeometry(0.72, 0.1, 0.72), { y: H - 0.05 })];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => parts.push(tf(T, new T.SphereGeometry(0.09, 6, 5), { x: a * 0.3, y: H - 0.17, z: b * 0.3 })));
  parts.push(tf(T, new T.BoxGeometry(0.62, 0.46, 0.62), { y: 0.23 }), tf(T, new T.BoxGeometry(0.72, 0.08, 0.72), { y: 0.47 }), tf(T, new T.BoxGeometry(0.72, 0.1, 0.72), { y: 0.05 }));
  K.inst(join(parts), P.plasterWhite, list);
  K.inst(tf(T, new T.BoxGeometry(0.5, 0.34, 0.5), { y: 0.24 }), P.goldMetal, list.map(([x, y, z, ry, s]) => [x, y, z, ry, (s || 1) * 1.02]));
}

export function bergeres(K, P, list) {
  // bergère Louis XVI kem: lưng oval thấp đan mây mịn bo tròn ôm ngồi, tay vịn cong có đệm tối, chân tiện thon, đệm ngồi tối, đỉnh lưng có núm
  const T = K.THREE, len = 3.7, seg = K.low ? 8 : 10, ry0 = Math.PI - len / 2;
  const back = new T.CylinderGeometry(0.33, 0.27, 0.46, seg, 1, true, ry0, len);
  tf(T, back, { y: 0.72 });
  const rim = (r, y, tube) => {
    const t = new T.TorusGeometry(r, tube, 5, seg, len);
    t.rotateX(Math.PI / 2);
    t.rotateY(len / 2 + Math.PI / 2);
    return t.translate(0, y, 0);
  };
  const fr = [rim(0.33, 0.95, 0.028), rim(0.27, 0.48, 0.026), rim(0.3, 0.72, 0.012), tf(T, new T.CylinderGeometry(0.3, 0.28, 0.07, seg), { y: 0.4 })];
  fr.push(tf(T, new T.SphereGeometry(0.045, 5, 3), { y: 1.0, z: -0.33 }));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
    const l = new T.CylinderGeometry(0.03, 0.014, 0.44, 4, 1, false);
    fr.push(tf(T, l, { x: a * 0.22, z: b * 0.22, y: 0.22, rz: -a * 0.09, rx: b * 0.09 }));
  });
  [-1, 1].forEach((s) => {
    fr.push(tf(T, new T.BoxGeometry(0.04, 0.035, 0.42), { x: s * 0.3, y: 0.62, z: 0.06, rz: s * 0.06 }), tf(T, new T.CylinderGeometry(0.014, 0.014, 0.24, 4), { x: s * 0.3, y: 0.5, z: 0.24 }));
    fr.push(tf(T, new T.SphereGeometry(0.036, 5, 3), { x: s * 0.3, y: 0.64, z: 0.28, sz: 1.5 }));
  });
  K.inst(join(fr), P.wickerFrame, list);
  K.inst(back, P.wickerWeave, list);
  K.inst(tf(T, new T.CylinderGeometry(0.29, 0.28, 0.09, seg), { y: 0.455, z: 0.02 }), P.leatherDark, list);
  K.inst(join([-1, 1].map((s) => tf(T, new T.BoxGeometry(0.06, 0.04, 0.2), { x: s * 0.3, y: 0.66, z: 0.14 }))), P.leatherDark, list);
}

export function roundTables(K, P, list) {
  // bàn tròn Louis XVI: mặt tối viền kem, bốn chân tiện thon, thanh giằng vòng, đế nhỏ
  const T = K.THREE, seg = K.low ? 10 : 16, fr = [tf(T, new T.CylinderGeometry(0.44, 0.42, 0.045, seg), { y: 0.7 }), tf(T, new T.TorusGeometry(0.22, 0.012, 4, 10), { y: 0.28, rx: Math.PI / 2 }), tf(T, new T.TorusGeometry(0.4, 0.014, 4, seg), { y: 0.67, rx: Math.PI / 2 })];
  for (let k = 0; k < 4; k++) {
    const a = k * 1.571 + 0.78, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;
    fr.push(tf(T, new T.CylinderGeometry(0.028, 0.012, 0.68, 6), { x, z, y: 0.34 }), tf(T, new T.SphereGeometry(0.03, 5, 4), { x, z, y: 0.5, sy: 1.6 }), tf(T, new T.SphereGeometry(0.02, 5, 4), { x, z, y: 0.01 }));
  }
  K.inst(join(fr), P.wickerFrame, list);
  K.inst(tf(T, new T.CylinderGeometry(0.4, 0.4, 0.02, seg), { y: 0.73 }), P.leatherDark, list);
}

export function ceilingLamps(K, P, list) {
  // đèn ốp trần pha lê: chụp thuỷ tinh bầu có múi (flatShading) + vòng đồng + vành rèm
  const T = K.THREE, seg = K.low ? 10 : 14;
  const dome = new T.LatheGeometry([[0.01, -0.26], [0.16, -0.24], [0.3, -0.15], [0.38, -0.06], [0.4, 0]].map(([r, y]) => new T.Vector2(r, y)), seg);
  K.inst(dome, P.lampGlass, list);
  const ring = new T.TorusGeometry(0.4, 0.03, 5, seg);
  ring.rotateX(Math.PI / 2);
  K.inst(joinGeos([ring, tf(T, new T.TorusGeometry(0.28, 0.018, 4, seg), { y: -0.17, rx: Math.PI / 2 }), tf(T, new T.SphereGeometry(0.05, 5, 4), { y: -0.27 })]), P.goldMetal, list);
}

export function palms(K, P, list) {
  const T = K.THREE, leaves = [], n = K.low ? 5 : 7;
  for (let k = 0; k < n; k++) {
    const g = new T.PlaneGeometry(0.6, 1.5, 1, 3), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = pos.getY(i) / 1.5 + 0.5, x = pos.getX(i);
      pos.setXYZ(i, x, 1.0 + t * 1.0 - t * t * 1.5, t * 1.5);
    }
    g.computeVertexNormals();
    g.rotateY((k / n) * 6.283);
    leaves.push(g);
  }
  K.inst(join(leaves), P.frond, list);
  K.inst(join([tf(T, new T.CylinderGeometry(0.3, 0.22, 0.6, 12), { y: 0.3 }), tf(T, new T.CylinderGeometry(0.05, 0.07, 0.9, 6), { y: 1.0 })]), P.goldMetal, list);
}

// đèn điểm trắng-ấm trung tính (đổi màu mọi PointLight đã tạo bằng K.lamp) để bớt cam; gọi sau khi dựng xong đèn
export function neutralLights(K, hex = 0xfff1de) {
  K.R.lights.forEach((l) => l.isPointLight && l.color.setHex(hex));
}
