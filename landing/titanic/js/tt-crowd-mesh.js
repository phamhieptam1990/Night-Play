// Bóng người Edwardian không mặt (W4), dựng bằng InstancedMesh: 5 kiểu (nam, nữ, thuỷ thủ/phục vụ, thợ đốt, đầu bếp/khách hạng ba) mỗi kiểu một lần vẽ.
// LOD: cao = 8 cạnh, vừa (điện thoại) = 6 cạnh; nấc thấp/Tiết kiệm pin thì không tạo (createCrowd trả null).
// Đặt người trong các hình chữ nhật ĐI ĐƯỢC của khu
// (đã loại đồ đạc), chừa lối quanh cửa và điểm vào; một phần người đi lại chầm chậm, số người hiện ra/ẩn đi mượt theo giờ.
import * as THREE from 'three';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';

const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const SKIN = '#c9a98a', MAN = ['#26262a', '#2e2a26', '#222a38', '#3a342c', '#2a2f2c'], WOM = ['#5a2a38', '#2c3550', '#d9d2bf', '#4a3a52', '#6a5a3a', '#2f4a44'];
const CREW = ['#1f2a44', '#232830'], STOKE = ['#3a3126', '#2c2824', '#4a3a2c'], COOK = ['#e6e2d6', '#d8d4c8'], P3 = ['#4a4238', '#3a4048', '#5a4a3a', '#6a5a50'];
function part(geo, x, y, z, rx = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(1,
    1, 1));
  g.applyMatrix4(m); return g;
}
export function figure(kind, seg) {
  const C = (a, b, h, x, y, z, rx, rz) => part(new THREE.CylinderGeometry(a, b, h, seg), x, y, z, rx, rz), S = (r, x, y, z) => part(new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), x, y, z);
  const p = kind === 'f' ? [C(0.16, 0.42, 1.2, 0, 0.6, 0), C(0.15, 0.2, 0.55, 0, 1.45, 0), S(0.105, 0, 1.72, 0), C(0.27, 0.27, 0.03, 0, 1.84, 0)]
    : [C(0.2, 0.26, 1.15, 0, 0.6, 0), C(0.1, 0.12, 0.62, 0, 0.5, 0), S(0.115, 0, 1.72, 0)];
  if (kind === 'm') p.push(C(0.12, 0.12, 0.2, 0, 1.9, 0), C(0.2, 0.2, 0.02, 0, 1.81, 0));                       // mũ cao
  if (kind === 'c') p.push(C(0.13, 0.13, 0.1, 0, 1.8, 0));                                                      // mũ lưỡi trai
  if (kind === 's') p.push(C(0.03, 0.03, 1.1, 0.3, 1.0, 0.18, 0.6, 0));                                          // xẻng
  if (kind === 'k') p.push(C(0.12, 0.12, 0.28, 0, 1.86, 0));                                                    // mũ đầu bếp
  if (kind === 'p') p.push(C(0.15, 0.13, 0.06, 0, 1.78, 0));                                                    // mũ vải
  return mergeGeometries(p);
}
const KINDS = ['m', 'f', 'c', 's', 'k', 'p'];
const rectsArea = (rs) => rs.map((r) => Math.max(0.01, r.x1 - r.x0) * Math.max(0.01, r.z1 - r.z0));

// chỗ đứng theo lịch (dùng chung cho bóng người cũ và người 3D ở tt-crowd-live.js)
export function placePeople(plan, ctx) {
  const areas = rectsArea(ctx.rects), tot = areas.reduce((a, b) => a + b, 0); if (tot < 1.2) return null;
  const people = [], free = (x, z) => !(ctx.doors || []).some((d) => Math.hypot(d.x - x, d.z - z) < 1.7) && Math.hypot(ctx.spawn.x - x,
    ctx.spawn.z - z) > 3.6 && people.every((p) => Math.hypot(p.x - x,
    p.z - z) > 0.75);
  const seed = [...plan.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
  for (let i = 0; i < plan.count; i++) {
    let placed = false;
    for (let t = 0; t < 24 && !placed; t++) {
      let r = hash(seed + i * 13 + t * 7.1) * tot, k = 0; while (k < areas.length - 1 && r > areas[k]) { r -= areas[k]; k++; }
      const R = ctx.rects[k], x = R.x0 + hash(seed + i * 3.3 + t) * (R.x1 - R.x0), z = R.z0 + hash(seed + i * 5.9 + t * 2) * (R.z1 - R.z0);
      if (!(ctx.fits ? ctx.fits(x, z) : true) || !free(x, z)) continue; placed = true;
      const kind = plan.kind === 'g' ? (hash(seed + i * 17) < plan.fem ? 'f' : (hash(seed + i * 19) < 0.16 ? 'c' : 'm')) : plan.kind, long = R.x1 - R.x0 > R.z1 - R.z0;
      people.push({ x, z, y: R.y, kind, ry: hash(seed + i * 23) * 6.283, ph: hash(i + 5) * 6.283, walker: hash(seed + i * 29) < 0.3 && Math.max(R.x1 - R.x0,
        R.z1 - R.z0) > 3.2 && Math.min(R.x1 - R.x0, R.z1 - R.z0) > 1.1, long,
        r: R, a: hash(i + 1) * 6.283, col: hash(seed + i * 37), sc: 0.95 + hash(seed + i * 41) * 0.1, k: 0 });
    }
  }
  return people;
}
// plan: { id, kind: 'g'|'c'|'s'|'k'|'p', fem, count }; ctx: { rects, doors, spawn, group, mobile, quality }
export function createCrowd(plan, ctx) {
  if (ctx.quality === 'off' || ctx.quality === 'low' || !ctx.rects?.length) return null;
  const seg = ctx.mobile ? 6 : 8, grp = new THREE.Group(); grp.name = 'tt-crowd'; const off = ctx.group.position;
  grp.position.set(-off.x, -off.y, -off.z); ctx.group.add(grp);                                                   // con của nhóm khu: tự nghiêng/dọn theo khu
  const people = placePeople(plan, ctx); if (!people) { ctx.group.remove(grp); return null; }
  const mats = new THREE.MeshLambertMaterial({ emissive: '#1b1712', emissiveIntensity: 0.55 }), meshes = {}, geos = [];
  KINDS.forEach((k) => {
    const n = people.filter((p) => p.kind === k).length; if (!n) return; const geo = figure(k, seg); geos.push(geo);
    const im = new THREE.InstancedMesh(geo, mats, n); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.userData.list = people.filter((p) => p.kind === k);
    const pal = { m: MAN, f: WOM, c: CREW, s: STOKE, k: COOK, p: P3 }[k], c = new THREE.Color();
    im.userData.list.forEach((p, j) => im.setColorAt(j, c.set(pal[Math.floor(p.col * pal.length) % pal.length])));
    grp.add(im); meshes[k] = im;
  });
  const o = new THREE.Object3D(); let want = plan.count, t0 = 0;
  const api = {
    group: grp, total: people.length, shown: () => people.filter((p) => p.k > 0.5).length,
    setCount(n) { want = n; },
    update(ts, dt, reduce) {
      let idx = 0; const order = people;                                                                           // người i hiện nếu i < want (thứ tự cố định)
      order.forEach((p, i) => { p.on = i < want; p.k += ((p.on ? 1 : 0) - p.k) * Math.min(1, dt * 2.2); });
      Object.values(meshes).forEach((im) => {
        im.userData.list.forEach((p, j) => {
          let x = p.x, z = p.z, ry = p.ry, bob = 0;
          if (!reduce) {
            if (p.walker) { const s = Math.sin(ts * 0.18 + p.ph), len = (p.long ? p.r.x1 - p.r.x0 : p.r.z1 - p.r.z0) / 2 - 0.5,
              d = s * len, fw = Math.cos(ts * 0.18 + p.ph) > 0;
              if (p.long) { x = (p.r.x0 + p.r.x1) / 2 + d; ry = fw ? 0 : Math.PI; } else { z = (p.r.z0 + p.r.z1) / 2 + d; ry = fw ? Math.PI / 2 : -Math.PI / 2; }
              bob = Math.abs(Math.sin(ts * 3.2 + p.ph)) * 0.025; }
            else { ry += Math.sin(ts * 0.3 + p.ph) * 0.25; bob = Math.sin(ts * 0.9 + p.ph) * 0.008; }
          }
          const k = Math.max(0.001, p.k);
          o.position.set(x, p.y + bob, z);
          o.rotation.set(0, ry, reduce || p.walker ? 0 : Math.sin(ts * 0.7 + p.ph) * 0.015);
          o.scale.set(p.sc * k, p.sc * k, p.sc * k);
          o.updateMatrix();
          im.setMatrixAt(j, o.matrix);
        });
        im.instanceMatrix.needsUpdate = true; idx++;
      });
    },
    dispose() { ctx.group.remove(grp); geos.forEach((g) => g.dispose()); mats.dispose(); Object.values(meshes).forEach((m) => m.dispose()); }
  };
  api.update(0, 1, true); return api;
}
