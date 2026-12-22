// Bộ dựng bổ sung (đợt T3a) trên nền tt-int-kit.js: cọ chậu đồng, giàn trellis, ghế mây/ghế xếp, vòm Moorish, đèn lồng, ô tròn (porthole), giường đồng, máy tập 1912, gương khung vàng.
// Mọi vật lặp dùng InstancedMesh; geometry hợp nhất qua K.merge. Vật liệu ở tt-int-tex2.js.
import { materials2 } from './tt-int-tex2.js';

export function extra(THREE, K) {
  const M = K.mats,
    X = materials2(THREE, M),
    low = K.low,
    B = (w, h, d, x, y, z) => [new THREE.BoxGeometry(w, h, d), x, y + h / 2, z],
    C = (rt, rb, h, x, y, z, s = 8) => [new THREE.CylinderGeometry(rt, rb, h, s), x, y + h / 2, z];
  const E = { M: X };
  // lá cọ: tấm cong, gốc ở gốc toạ độ, hướng +y, rủ về -z cục bộ
  const frondGeo = (L, W, bend) => {
    const g = new THREE.PlaneGeometry(W, L, 1, 5);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = (p.getY(i) + L / 2) / L;
      p.setY(i, t * L * (1 - 0.25 * t));
      p.setZ(i, -bend * t * t * L);
    }
    g.computeVertexNormals();
    return g;
  };
  // cọ trong chậu đồng: list [x,z,scale,ry]
  E.palms = (list) => {
    const n = low ? 8 : 12,
      parts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283,
        up = 0.35 + (i % 3) * 0.2,
        fg = frondGeo(2.1 + (i % 2) * 0.5, 1.3, 0.5);
      parts.push([fg, 0, 0.85, 0, -(0.55 + up * 0.3), a]);
    }
    const leaves = K.merge(parts.map((p) => [p[0], p[1], p[2], p[3], p[4], p[5]]));
    const trunk = K.merge([C(0.05, 0.07, 0.9, 0, 0.25, 0, 6)]);
    const pot = K.merge([C(0.32, 0.26, 0.5, 0, 0, 0, 12), [new THREE.TorusGeometry(0.32, 0.03, 5, 14), 0, 0.5, 0, Math.PI / 2, 0]]);
    K.inst(leaves, X.frond, list.map(([x, z, s = 1, ry = 0]) => [x, 0, z, ry, s]));
    K.inst(trunk, X.trunkMat || (X.trunkMat = new THREE.MeshStandardMaterial({ color: '#5a4426', roughness: 1 })), list.map(([x, z, s = 1, ry = 0]) => [x, 0, z, ry, s]));
    K.inst(pot, M.brass, list.map(([x, z, s = 1, ry = 0]) => [x, 0, z, ry, s]));
  };
  // tấm giàn trellis (hai mặt) có khung gỗ; (x0,z0)->(x1,z1) mặt phẳng đứng
  E.trellis = (x0, z0, x1, z1, y0, h) => {
    const len = Math.hypot(x1 - x0, z1 - z0),
      a = Math.atan2(-(z1 - z0), x1 - x0),
      mm = X.trellis.clone();
    mm.map = M.rep(X.trellis.map, len / 1.1, h / 1.1);
    const m = K.mesh(new THREE.PlaneGeometry(len, h), mm, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2, a);
    K.box(len + 0.1, 0.08, 0.1, M.cream, (x0 + x1) / 2, y0 + h, (z0 + z1) / 2, a);
    K.box(len + 0.1, 0.08, 0.1, M.cream, (x0 + x1) / 2, y0, (z0 + z1) / 2, a);
    return m;
  };
  // ghế mây tay vịn (+ đệm) và bàn mây tròn; trả geometry để dùng với K.inst
  E.wickerChairG = () =>
    K.merge([
      B(0.58, 0.07, 0.56, 0, 0.42, 0),
      B(0.58, 0.62, 0.06, 0, 0.45, -0.26),
      B(0.05, 0.3, 0.5, -0.29, 0.5, 0),
      B(0.05, 0.3, 0.5, 0.29, 0.5, 0),
      B(0.05, 0.42, 0.05, -0.26, 0, -0.24),
      B(0.05, 0.42, 0.05, 0.26, 0, -0.24),
      B(0.05, 0.42, 0.05, -0.26, 0, 0.24),
      B(0.05, 0.42, 0.05, 0.26, 0, 0.24),
      [new THREE.TorusGeometry(0.26, 0.025, 5, 12, 3.1), 0, 0.98, -0.28, 0, 0]
    ]);
  E.wickerTableG = () => K.merge([C(0.4, 0.4, 0.04, 0, 0.72, 0, low ? 10 : 16), C(0.04, 0.05, 0.7, 0, 0.02, 0, 6), C(0.26, 0.3, 0.04, 0, 0, 0, 10)]);
  // ghế xếp boong (deck chair): khung gỗ nghiêng + vải sọc; geometry khung + vải riêng
  E.deckChair = (list) => {
    const rail = (s) => [new THREE.BoxGeometry(0.04, 0.04, 1.35), s * 0.27, 0.42, 0.05, 0.5, 0],
      back = (s) => [new THREE.BoxGeometry(0.04, 0.04, 0.8), s * 0.27, 0.82, -0.42, 0.95, 0];
    const frame = K.merge([
      rail(-1),
      rail(1),
      back(-1),
      back(1),
      B(0.04, 0.55, 0.04, -0.27, 0, 0.5),
      B(0.04, 0.55, 0.04, 0.27, 0, 0.5),
      B(0.04, 0.4, 0.04, -0.27, 0, -0.45),
      B(0.04, 0.4, 0.04, 0.27, 0, -0.45),
      B(0.54, 0.03, 0.03, 0, 0.18, 0.1)
    ]);
    const cloth = K.merge([
      [new THREE.PlaneGeometry(0.5, 1.2), 0, 0.5, 0.08, -Math.PI / 2 + 0.5, 0],
      [new THREE.PlaneGeometry(0.5, 0.78), 0, 0.84, -0.44, -Math.PI / 2 + 0.95, 0]
    ]);
    K.inst(frame, M.teakDark || (M.teakDark = new THREE.MeshStandardMaterial({ color: '#7a5028', roughness: 0.7 })), list);
    K.inst(cloth, X.stripe, list);
  };
  // vòm Moorish "móng ngựa" xuyên tường: (x,z) tâm, ry hướng pháp tuyến, w rộng lỗ, h cao lỗ
  E.arch = (x, y, z, w, h, ry, mat = X.tileMoor, depth = 0.3, parent = K.g) => {
    const W = w + 0.9,
      sh = new THREE.Shape(),
      hole = new THREE.Path(),
      r = w / 2,
      sp = h - r * 0.95;
    sh.moveTo(-W / 2, 0);
    sh.lineTo(W / 2, 0);
    sh.lineTo(W / 2, h + 0.5);
    sh.lineTo(-W / 2, h + 0.5);
    sh.closePath();
    hole.moveTo(-r, 0);
    hole.lineTo(r, 0);
    hole.lineTo(r, sp);
    hole.absarc(0, sp, r * 1.03, -0.1, Math.PI + 0.1, false);
    hole.lineTo(-r, 0);
    sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: low ? 8 : 16 });
    geo.translate(0, 0, -depth / 2);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.35, uv.getY(i) * 0.35);
    return K.mesh(geo, mat, x, y, z, ry, parent);
  };
  // đèn lồng đồng Moorish treo: list [x,y,z]; thân phát sáng
  E.lanterns = (list, s = 1) => {
    const body = K.merge([[new THREE.CylinderGeometry(0.1 * s, 0.07 * s, 0.34 * s, 6), 0, 0, 0], [new THREE.SphereGeometry(0.08 * s, 6, 4), 0, -0.2 * s, 0]]);
    const cap = K.merge([[new THREE.ConeGeometry(0.15 * s, 0.14 * s, 6), 0, 0.24 * s, 0], [new THREE.CylinderGeometry(0.005, 0.005, 0.8, 4), 0, 0.64 * s, 0]]);
    K.inst(body, M.bulb, list.map(([x, y, z]) => [x, y, z]));
    K.inst(cap, M.brass, list.map(([x, y, z]) => [x, y, z]));
  };
  // ô tròn (cửa sổ tròn mạn tàu): khung đồng + đĩa "trời"; khai báo windows cho engine
  E.porthole = (x, y, z, r, nx, nz) => {
    const ry = Math.atan2(nx, nz),
      grp = new THREE.Group();
    grp.position.set(x, y, z);
    grp.rotation.y = ry;
    K.g.add(grp);
    const sky = new THREE.Mesh(new THREE.CircleGeometry(r, 20), M.sky);
    sky.position.z = -0.12;
    grp.add(sky);
    K.panes.push(sky);
    K.mesh(new THREE.TorusGeometry(r + 0.03, 0.05, 8, 24), M.brass, 0, 0, 0.02, 0, grp);
    K.mesh(new THREE.TorusGeometry(r + 0.18, 0.1, 6, 24), M.walnut, 0, 0, -0.04, 0, grp);
    K.R.windows.push({ x: x + K.ox, y: y + K.fy, z: z, w: r * 2, h: r * 2, nx, nz });
  };
  // gương khung vàng treo tường (nx,nz hướng vào phòng)
  E.mirror = (x, y, z, w, h, ry) => {
    K.box(w + 0.16, h + 0.16, 0.06, X.gold, x, y, z, ry);
    const m = K.plane(w, h, X.mirror, x + Math.sin(ry) * 0.04, y + h / 2, z + Math.cos(ry) * 0.04, 0, ry);
    return m;
  };
  // giường đồng 1912 (đầu giường dựa -z cục bộ): khung đồng, đệm, gối, chăn
  E.brassBed = (x, z, ry = 0, w = 1.0, l = 2.0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    K.g.add(g);
    K.box(w, 0.35, l, M.linen, 0, 0.3, 0, 0, g);
    K.box(w - 0.06, 0.12, l * 0.62, M.velvet, 0, 0.62, l * 0.17, 0, g);
    K.box(w * 0.7, 0.1, 0.3, M.linen, 0, 0.62, -l / 2 + 0.28, 0, g);
    [-1, 1].forEach((s) => {
      K.cyl(0.02, 0.02, 1.15, 6, M.brass, s * (w / 2), 0, -l / 2, g);
      K.cyl(0.02, 0.02, 0.62, 6, M.brass, s * (w / 2), 0, l / 2, g);
      K.cyl(0.028, 0.028, 0.03, 6, M.brass, s * (w / 2), 1.15, -l / 2, g);
    });
    K.box(w, 0.03, 0.03, M.brass, 0, 1.1, -l / 2, 0, g);
    K.box(w, 0.03, 0.03, M.brass, 0, 0.9, -l / 2, 0, g);
    K.box(w, 0.03, 0.03, M.brass, 0, 0.55, l / 2, 0, g);
    return g;
  };
  // máy tập 1912: ngựa cơ khí (yên + đầu ngựa + bệ), xe đạp tập, máy chèo; trả group đặt tại (x,z) hướng ry
  E.horse = (x, z, ry = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    K.g.add(g);
    K.box(0.7, 0.35, 1.5, M.walnut, 0, 0, 0, 0, g);
    K.box(0.55, 0.25, 0.9, M.walnut, 0, 0.35, 0.05, 0, g);
    K.box(0.42, 0.1, 0.7, X.redLeather, 0, 0.78, -0.05, 0, g);
    K.box(0.15, 0.55, 0.22, M.walnut, 0, 0.6, 0.62, 0, g).rotation.x = -0.4;
    K.box(0.4, 0.04, 0.04, X.nickel, 0, 1.05, 0.5, 0, g);
    [-1, 1].forEach((s) => K.box(0.04, 0.5, 0.04, X.nickel, s * 0.28, 0.35, 0.7, 0, g));
    return g;
  };
  E.bike = (x, z, ry = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    K.g.add(g);
    K.box(0.12, 0.07, 1.0, X.steel, 0, 0.12, 0, 0, g);
    K.box(0.55, 0.06, 0.12, X.steel, 0, 0.12, -0.5, 0, g);
    K.box(0.55, 0.06, 0.12, X.steel, 0, 0.12, 0.5, 0, g);
    K.box(0.04, 0.8, 0.04, X.steel, 0, 0.14, -0.35, 0, g);
    K.box(0.26, 0.07, 0.28, X.redLeather, 0, 0.92, -0.35, 0, g);
    K.box(0.04, 0.9, 0.04, X.steel, 0, 0.14, 0.38, 0, g);
    K.box(0.5, 0.04, 0.04, X.steel, 0, 1.04, 0.38, 0, g);
    K.mesh(new THREE.TorusGeometry(0.3, 0.025, 6, low ? 10 : 18), X.nickel, 0, 0.35, 0.05, Math.PI / 2, g);
    K.cyl(0.015, 0.015, 0.5, 5, X.nickel, 0, 0.1, 0.05, g).rotation.z = Math.PI / 2;
    return g;
  };
  E.rower = (x, z, ry = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    K.g.add(g);
    K.box(0.4, 0.5, 0.1, M.walnut, 0, 0, 0.9, 0, g);
    K.box(0.3, 0.06, 1.7, M.walnut, 0, 0.45, 0, 0, g);
    K.box(0.4, 0.05, 0.3, X.redLeather, 0, 0.52, 0.0, 0, g);
    K.box(0.8, 0.04, 0.04, X.nickel, 0, 0.92, -0.75, 0, g);
    [-1, 1].forEach((s) => K.box(0.04, 0.5, 0.04, X.nickel, s * 0.4, 0.45, -0.75, 0, g));
    K.box(0.5, 0.04, 0.4, X.nickel, 0, 0.5, -0.78, 0, g);
    K.box(0.25, 0.04, 0.4, X.nickel, 0, 0.1, 0.55, 0, g);
    return g;
  };
  // ghế kiểu Louis XVI: khung (sơn kem/vàng) + đệm riêng; dùng với K.inst
  E.louisChair = (list, seatMat = M.velvet, frameMat = M.cream) => {
    const fr = K.merge([
      B(0.04, 0.44, 0.04, -0.2, 0, -0.2),
      B(0.04, 0.44, 0.04, 0.2, 0, -0.2),
      B(0.04, 0.44, 0.04, -0.2, 0, 0.2),
      B(0.04, 0.44, 0.04, 0.2, 0, 0.2),
      B(0.44, 0.05, 0.44, 0, 0.42, 0),
      B(0.04, 0.46, 0.04, -0.2, 0.46, -0.21),
      B(0.04, 0.46, 0.04, 0.2, 0.46, -0.21),
      B(0.44, 0.06, 0.04, 0, 0.88, -0.21),
      B(0.4, 0.04, 0.03, 0, 0.5, -0.21)
    ]);
    K.inst(fr, frameMat, list);
    K.inst(new THREE.BoxGeometry(0.4, 0.06, 0.4), seatMat, list.map(([x, y, z, ry]) => [x, 0.48, z, ry]));
    K.inst(new THREE.BoxGeometry(0.36, 0.3, 0.04), seatMat, list.map(([x, y, z, ry]) => [x + Math.sin(ry + Math.PI) * 0.205 * -1 * -1, 0.72, z + Math.cos(ry + Math.PI) * 0.205, ry]));
  };
  // cửa sổ trên tường (toạ độ mặt tường, nx,nz hướng vào phòng): lùi vào phòng để ô "trời" nằm trước mặt tường, không bị tường che
  E.win = (x, y, z, w, h, nx, nz, arch) => K.window(x + nx * 0.26, y, z + nz * 0.26, w, h, nx, nz, arch);
  // phòng chữ nhật: sàn + trần + 4 tường (có chân gỗ ốp) + gờ trần; trả {x0,z0,x1,z1,H}
  E.room = (hx, hz, H, floor, wall, wains, wmat, o = {}) => {
    K.floor(-hx, -hz, hx, hz, floor, o.fy || 0, o.tile || 3);
    if (!o.noCeil) K.ceiling(-hx, -hz, hx, hz, H, o.ceil);
    K.wall(-hx, hz, hx, hz, H, wall, wains, wmat);
    K.wall(-hx, -hz, hx, -hz, H, wall, wains, wmat);
    K.wall(hx, -hz, hx, hz, H, wall, wains, wmat);
    K.wall(-hx, -hz, -hx, hz, H, wall, wains, wmat);
    [hz - 0.05, -hz + 0.05].forEach((z) => K.box(hx * 2, 0.16, 0.3, M.cream, 0, H - 0.16, z));
    [hx - 0.05, -hx + 0.05].forEach((x) => K.box(0.3, 0.16, hz * 2, M.cream, x, H - 0.16, 0));
  };
  return E;
}
