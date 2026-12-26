// Tổ cắt ngang CÓ KHỐI: một mặt đất bị cắt, buồng và đường hầm khoét lõm thật (lưới độ cao), trong buồng có nấm/trứng/rác; kiến, mối nhỏ bò dọc đường hầm.
import { grid, fbm, noise, sm, rng, placer, merge } from './util.js';
import { LAYOUT } from './nest-layout.js';
import { yOf } from '../ld-zones.js';

export const NZ = -3.2; // mặt cắt
const RX = 1.5, RY = 0.86, HALF = 15;

function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}
export function buildNest(THREE, A, sp, mobile) {
  const L = LAYOUT[sp.id], Y = (d) => yOf('hang-nong', d), group = new THREE.Group(), r = rng(31);
  const rooms = sp.nest.rooms.map((x) => ({ id: x.id, x: L.x[x.id] ?? 0, y: Y(x.depth), name: x.name, role: x.role, depth: x.depth }));
  const caves = [
    ...rooms.filter((x) => x.depth > 0.05 || x.id === 'ong').map((x) => [x.x, x.y, RX, RY, L.kind?.[x.id]]),
    ...L.extra.map(([x, d, k]) => [x, Y(d), k, k * 0.68, ''])
  ];
  // đường hầm làm mềm theo đường cong
  const tun = L.tun.map((p) => {
    const c = new THREE.CatmullRomCurve3(p.map(([x, d]) => new THREE.Vector3(x, Y(d), 0)), false, 'catmullrom', 0.5);
    return c.getPoints(p.length * 8).map((v) => [v.x, v.y]);
  });
  const bot = Math.min(...caves.map((c) => c[1] - c[3])) - 7;
  const top = (x) => {
    let h = (fbm(x * 0.8, 9) - 0.5) * 0.35;
    if (L.mound) h += 4.5 * Math.exp(-Math.pow(x / 2.6, 4)) * (0.9 + 0.2 * noise(x * 2.2, 1));
    if (L.crater) h += 0.55 * Math.exp(-Math.pow((Math.abs(x) - 0.9) / 0.45, 2));
    return h;
  };
  const carve = (x, y) => {
    const w = (noise(x * 4, y * 4) - 0.5) * 0.14;
    let c = 0, q0 = 9;
    for (const [cx, cy, rx, ry] of caves) {
      const q = Math.hypot((x - cx) / rx, (y - cy) / (y < cy ? ry * 0.82 : ry)) + w;
      c = Math.max(c, 1.45 * (1 - sm(0.66, 1.06, q)));
      q0 = Math.min(q0, q);
    }
    for (const p of tun)
      for (let i = 1; i < p.length; i++) {
        const d = segDist(x, y, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]) + w * 0.4;
        c = Math.max(c, 0.8 * (1 - sm(0.14, 0.34, d)));
        q0 = Math.min(q0, d / 0.3);
      }
    return [c, q0];
  };
  const nx = mobile ? 118 : 180, ny = Math.round((mobile ? 8.5 : 12) * -bot);
  const g = grid(THREE, nx, ny, (u, v) => {
    const s = u * 2 - 1, x = HALF * s * (0.35 + 0.65 * s * s), t = top(x), y = bot + Math.pow(v, 0.85) * (t - bot);
    const [c, q] = carve(x, y);
    const z = NZ - c + (fbm(x * 1.3, y * 1.3) - 0.5) * 0.5 * (c > 0.05 ? 0.35 : 1) - sm(t - 0.3, t, y) * 0.5;
    const inside = sm(0.06, 0.7, c), rim = c < 0.06 ? sm(1.45, 1.05, q) : 0, band = 0.82 + (noise(y * 1.7, x * 0.12) - 0.5) * 0.45;
    const topsoil = 1 - 0.35 * sm(t - 1.1, t - 0.4, y), k = band * topsoil * (1 + rim * 0.45) * (1 - inside * 0.55);
    const mud = y > 0.1 ? [1.25, 1.02, 0.74] : [1, 0.86, 0.7];
    return [x, y, z, x / 4.5, y / 4.5, mud[0] * k, mud[1] * k * (1 - inside * 0.12), mud[2] * k * (1 - inside * 0.22)];
  });
  const wall = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: A.dat.map, normalMap: A.dat.nor, vertexColors: true, roughness: 0.95 }));
  wall.material.normalScale.set(1.6, 1.6);
  group.add(wall);
  // đồ trong buồng
  const set = placer(THREE), ball = new THREE.IcosahedronGeometry(1, 1);
  const fill = (list, color, n, fn, emissive = 0x000000) => {
    if (!list.length) return;
    const m = new THREE.InstancedMesh(ball, new THREE.MeshStandardMaterial({ color, emissive, roughness: 0.75 }), n * list.length);
    list.forEach((c, j) => {
      for (let i = 0; i < n; i++) fn(m, j * n + i, c, i);
    });
    m.frustumCulled = false;
    group.add(m);
  };
  const of = (k) => caves.filter((c) => c[4] === k), floor = (c) => c[1] - c[3] * 0.55, ZI = NZ - 1.15;
  fill(of('fungus'), 0xb9c4a0, mobile ? 46 : 70, (m, i, c) => {
    const a = r(-0.85, 0.85), s = r(0.07, 0.19);
    set(m, i, c[0] + a * c[2], floor(c) + r(0, 0.34) * (1 - a * a), ZI + r(-0.3, 0.2), r(0, 6), r(0, 6), 0, s, s * 0.8, s);
  }, 0x20241a);
  fill(of('nursery'), 0xf1e6c8, 11, (m, i, c, k) => set(m, i, c[0] + (k - 5) * 0.14, floor(c) + 0.05 + (k % 2) * 0.09, ZI + r(-0.2, 0.25), 0, 0, r(-0.5, 0.5), 0.1, 0.07, 0.07), 0x2c2618);
  fill(of('royal'), 0xf0dfb8, 1, (m, i, c) => set(m, i, c[0], floor(c) + 0.2, ZI, 0, 0, 0, 0.75, 0.24, 0.26), 0x2a2010);
  fill(of('refuse'), 0x55492c, 60, (m, i, c) => set(m, i, c[0] + r(-0.8, 0.8) * c[2], floor(c) + r(-0.02, 0.14), ZI + r(-0.3, 0.2), r(0, 6), r(0, 6), r(0, 6), r(0.05, 0.12), 0.03, r(0.04, 0.09)));
  // cỏ trên mặt đất
  const blade = new THREE.PlaneGeometry(0.08, 1, 1, 3), bp = blade.attributes.position;
  blade.translate(0, 0.5, 0);
  for (let i = 0; i < bp.count; i++) bp.setXYZ(i, bp.getX(i) * (1 - bp.getY(i) * 0.9), bp.getY(i), bp.getY(i) ** 2 * 0.3);
  blade.computeVertexNormals();
  const ng = mobile ? 420 : 800;
  const grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0x74a23c, emissive: 0x1d2c08, side: THREE.DoubleSide }), ng);
  for (let i = 0; i < ng; i++) {
    let x = r(-HALF, HALF);
    if (L.mound && Math.abs(x) < 3.6) x += x < 0 ? -3.6 : 3.6;
    set(grass, i, x, top(x) - 0.03, NZ - r(0, 1.1), r(-0.4, 0.4), r(-1.5, 1.5), r(-0.5, 0.5), 1, r(0.25, 0.7), 1);
  }
  grass.frustumCulled = false;
  group.add(grass);
  // kiến / mối: thân ba đốt + sáu chân, nằm trên mặt đường hầm
  let ants = null;
  if (L.ants) {
    const part = (rx, ry, x) => new THREE.IcosahedronGeometry(1, 1).scale(rx, ry, ry).translate(x, 0, 0);
    const parts = [part(0.17, 0.12, -0.24), part(0.11, 0.07, 0.02), part(0.1, 0.09, 0.21)];
    for (const s of [-1, 1]) {
      for (const [x, a] of [[-0.05, 0.6], [0.03, 0], [0.1, -0.6]]) parts.push(new THREE.BoxGeometry(0.025, 0.24, 0.025).translate(0, 0.12 * s, 0).rotateZ(a * s).translate(x, 0.04 * s, 0));
      parts.push(new THREE.BoxGeometry(0.17, 0.018, 0.018).translate(0.085, 0, 0).rotateZ(0.6 * s).translate(0.27, 0.03 * s, 0));
    }
    const termite = sp.id === 'moi-macrotermes', n = mobile ? 26 : 44;
    ants = new THREE.InstancedMesh(merge(THREE, parts), new THREE.MeshStandardMaterial({ color: termite ? 0xf2e2bc : 0xc4682e, roughness: 0.55, emissive: termite ? 0x3a3020 : 0x3a1604 }), n);
    ants.frustumCulled = false;
    group.add(ants);
    const data = Array.from({ length: n }, (_, i) => ({ p: tun[i % tun.length], t: r(), v: r(0.04, 0.11) * (r() < 0.5 ? 1 : -1), s: r(0.55, 0.8), o: r(-0.09, 0.09) }));
    const mm = new THREE.Matrix4(), vs = new THREE.Vector3();
    ants.userData.step = (dt) => {
      data.forEach((d, i) => {
        d.t += d.v * dt;
        if (d.t > 1 || d.t < 0) {
          d.v = -d.v;
          d.t = Math.min(1, Math.max(0, d.t));
        }
        const f = d.t * (d.p.length - 1), k = Math.min(d.p.length - 2, Math.floor(f)), u = f - k, a = d.p[k], b = d.p[k + 1];
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (d.v < 0 ? Math.PI : 0), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + d.o;
        const [c] = carve(x, y);
        ants.setMatrixAt(i, mm.makeRotationZ(ang).scale(vs.set(d.s, d.s, d.s)).setPosition(x, y, NZ - c + 0.13));
      });
      ants.instanceMatrix.needsUpdate = true;
    };
    ants.userData.step(0);
  }
  return { group, rooms, bot, ants, sp };
}
