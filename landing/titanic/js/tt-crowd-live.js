// Đám đông người 3D thật cho mọi khu: chỗ đứng, số người theo lịch cũ (placePeople), mỗi kiểu một InstancedMesh gần + một xa,
// đứng thở / nói chuyện theo cặp / đi bộ theo đoạn đã kiểm trống (bước khớp quãng đường nên không trượt) / thợ xúc than quay mặt về nồi hơi.
import * as THREE from 'three';
import { placePeople } from './tt-crowd-mesh.js';
import { loadPeople, peopleMesh, releasePeople } from './tt-crowd-people.js';
import { cast, castSpot, seatsOf, seatGuests } from './tt-crowd-cast.js';
import { CLIPS, stride } from './tt-crowd-poses.js';
import { createFloodExit } from './tt-crowd-flood.js';

// bể bơi, phòng tắm Thổ: chưa có người mặc áo choàng tắm tử tế nên không đặt người
export const HIDDEN_ZONES = new Set(['swimming-bath', 'turkish-bath']);
const hash = (n) => { const s = Math.sin(n * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };

// chỗ đứng / chỗ làm việc dựng sẵn trong khu (điểm tên tt-static-<kiểu>), toạ độ thế giới
export function spotsOf(group) {
  const out = [], p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  group.updateMatrixWorld(true);
  group.traverse((o) => {
    const k = /^tt-static-(\w+)/.exec(o.name); if (!k) return;
    o.matrixWorld.decompose(p, q, s);
    out.push({ kind: k[1], x: p.x, y: p.y, z: p.z, ry: new THREE.Euler().setFromQuaternion(q, 'YXZ').y, ...o.userData });
  });
  return out;
}
// đoạn đi qua lại dọc cạnh dài của ô đi được, không chạm đồ đạc và không chạm người khác
function pathFor(p, people, fits, seed) {
  const R = p.r, long = R.x1 - R.x0 > R.z1 - R.z0, clear = (x, z) => fits(x, z)
    && people.every((q) => q === p || (q.path ? distSeg(q.path, x, z) : Math.hypot(q.x - x, q.z - z)) > (q.seated ? 0.62 : 0.85));
  for (let t = 0; t < 14; t++) {
    const off = t ? (hash(seed + t) - 0.5) * 1.6 : 0, x0 = p.x + (long ? 0 : off), z0 = p.z + (long ? off : 0);
    if (!clear(x0, z0)) continue;
    const reach = (sign) => { let d = 0; while (d < 4 && clear(x0 + (long ? sign * (d + 0.2) : 0), z0 + (long ? 0 : sign * (d + 0.2)))) d += 0.2; return d; };
    const a = reach(-1), b = reach(1); if (a + b < 1.8) continue;
    return { x0: x0 - (long ? a : 0), z0: z0 - (long ? 0 : a), x1: x0 + (long ? b : 0), z1: z0 + (long ? 0 : b), len: a + b };
  }
  return null;
}
function distSeg(s, x, z) {
  const dx = s.x1 - s.x0, dz = s.z1 - s.z0, k = Math.min(1, Math.max(0, ((x - s.x0) * dx + (z - s.z0) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(s.x0 + dx * k - x, s.z0 + dz * k - z);
}
const SHOVEL_REACH = 1.75;
const BLADE = 1.45;                                                                // mũi xẻng vươn xa nhất trước chân người (m)
// cửa lò đang cháy của buồng nồi hơi, toạ độ thế giới
function fireDoors(group) {
  const im = group.getObjectByName('tt-fire-doors'), out = [], m = new THREE.Matrix4(); if (!im) return out;
  for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m); out.push(new THREE.Vector3().setFromMatrixPosition(m.premultiply(im.matrixWorld))); }
  return out;
}
// đặt thợ trước cửa lò gần chỗ theo lịch nhất, mặt quay vào lửa, đứng cách đúng tầm xẻng; hai người cách nhau ít nhất 2 m
function atDoors(people, fits, doors) {
  const done = [];
  for (const p of people) {
    let best = null;
    for (const d of doors) for (const s of [1, -1]) {                             // s: hướng từ chỗ đứng tới cửa theo trục x
      const x = d.x - s * (BLADE * p.sc + 0.05), dist = Math.hypot(x - p.x, d.z - p.z);
      if ((best && dist >= best.dist) || !fits(x, d.z) || done.some((q) => Math.hypot(q.x - x, q.z - d.z) < 2)) continue;
      best = { x, z: d.z, dist, ry: s > 0 ? Math.PI / 2 : -Math.PI / 2 };
    }
    if (best) { Object.assign(p, { x: best.x, z: best.z, ry: best.ry, yaw: best.ry, act: 'shovel' }); done.push(p); } else p.act = 'none';
  }
}
// thợ đốt: mặt về phía lò (nồi hơi nằm hai bên theo trục x), còn chỗ cho xẻng, không quá sát nhau
function stokers(people, fits) {
  const done = [];
  for (const p of people) {
    let best = null;
    for (let ring = 0; ring <= 24 && !best; ring++) {
      const x = p.x + (ring ? (hash(ring * 3 + p.ph) - 0.5) * 7 : 0), z = p.z + (ring ? (hash(ring * 5 + p.ph) - 0.5) * 7 : 0);
      if (!fits(x, z) || done.some((q) => Math.hypot(q.x - x, q.z - z) < 2.1)) continue;
      for (const s of [1, -1]) {
        let wall = 0.3; while (wall < 6 && fits(x + s * wall, z)) wall += 0.2;
        // xẻng vươn khoảng 1,4 m trước người: đứng gần lò quá thì lùi lại cho đủ chỗ
        const back = Math.max(0, SHOVEL_REACH - wall), bx = x - s * back;
        if (wall > 0.85 && fits(bx, z) && (!best || wall < best.wall)) best = { x: bx, z, wall, ry: s > 0 ? Math.PI / 2 : -Math.PI / 2 };
      }
      if (best && best.wall > 2.4 && ring < 20) best = null;                  // ưu tiên đứng ngay trước lò
    }
    if (best) { Object.assign(p, { x: best.x, z: best.z, ry: best.ry, act: 'shovel' }); done.push(p); } else p.act = 'none';
  }
}
function arrange(people, plan, ctx, posts) {
  const fits = (x, z) => (ctx.fits ? ctx.fits(x, z) : true);
  if (plan.kind === 's') {
    const doors = fireDoors(ctx.group); people.forEach((p, i) => (p.sc = 0.97 + hash(i * 3) * 0.05));
    if (doors.length) atDoors(people, fits, doors); else stokers(people, fits); return;
  }
  const open = (x, z) => fits(x, z) && Math.hypot(x - ctx.spawn.x, z - ctx.spawn.z) > 1.6;   // không đi/đứng chắn chỗ người xem đáp xuống
  people.forEach((p) => (p.act = 'idle'));
  seatGuests(people, seatsOf(ctx.group), ctx.zone, ctx.spawn);
  const up = people.filter((p) => !p.seated), all = posts.concat(people), seated = people.filter((p) => p.seated);
  // đứng sát người ngồi thì đụng gối: dời sang chỗ trống cạnh đó
  for (const p of up) for (let t = 0; t < 30 && seated.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.8); t++) {
    const x = p.x + (hash(t * 3 + p.ph) - 0.5) * 3, z = p.z + (hash(t * 5 + p.ph) - 0.5) * 3;
    if (open(x, z) && all.every((q) => q === p || Math.hypot(q.x - x, q.z - z) > 0.85)) Object.assign(p, { x, z });
  }
  let walkers = 0; const target = seated.length ? up.filter((p) => p.kind === 'w').length : Math.max(2, Math.round(people.length * 0.25));
  const rank = (p) => (p.kind === 'w' ? 2 : p.walker ? 1 : 0);                 // phục vụ đi trước, rồi người lịch cũ cho đi
  [...up].sort((a, b) => rank(b) - rank(a)).forEach((p, i) => {
    if (walkers >= target) return; p.path = pathFor(p, all, open, i * 7.7); if (p.path) { p.act = 'walk'; walkers++; } });
  const still = people.filter((p) => p.act === 'idle' && p.kind !== 'w');
  for (let i = 0; i + 1 < still.length; i += 2) {                             // ghép đôi nói chuyện, đứng quay vào nhau
    const a = still[i], b = still[i + 1];
    for (let t = 0; t < 16; t++) {
      const ang = a.a + (t * Math.PI) / 8, x = a.x + Math.sin(ang) * 0.95, z = a.z + Math.cos(ang) * 0.95;
      if (!open(x, z) || !all.every((q) => q === a || q === b || (q.path ? distSeg(q.path, x, z) : Math.hypot(q.x - x, q.z - z)) > 0.8)) continue;
      Object.assign(b, { x, z, y: a.y, ry: ang + Math.PI, act: 'talk' }); a.ry = ang; a.act = 'talk'; break;
    }
  }
}
function shadowMesh(n) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(0.6, 'rgba(0,0,0,.22)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const geo = new THREE.PlaneGeometry(0.85, 0.85).rotateX(-Math.PI / 2), mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
  const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.count = 0; return im;
}
export function createLiveCrowd(plan, ctx) {
  const spots = spotsOf(ctx.group);
  if (ctx.quality === 'off' || ctx.quality === 'low' || !ctx.rects?.length || HIDDEN_ZONES.has(plan.id)) return null;
  // suite B52: phòng ngủ là mô hình nạp sau, không chặn lối → người chỉ ở phòng khách (ô đi phía đuôi)
  const rects = plan.id === 'cabin-b52' ? [...ctx.rects].sort((a, b) => a.x0 - b.x0).slice(0, 1) : ctx.rects;
  let people = placePeople(plan, { ...ctx, rects }) || [];       // ô đi quá hẹp (tổ chim): chỉ còn người trực tại chỗ
  const away = (q, s) => (q.path ? distSeg(q.path, s.x, s.z) : Math.hypot(q.x - s.x, q.z - s.z)) > 0.85 || Math.abs(q.y - s.y) > 1;
  const fixedOne = (s, i, act) => ({ ...s, kind: castSpot(s, i, plan, plan.id, ctx.zone, ctx.hour), act, fixed: true, ph: 0, a: 0, v: i % 3 });
  // chỗ làm việc (người lái, đầu bếp, điện báo viên...): đúng chỗ, đúng động tác; người theo lịch đứng sát đó thì bỏ
  const posts = spots.filter((s) => s.act).map((s, i) => ({ ...fixedOne(s, i, s.act), work: true, seated: s.act === 'sitkey' }));
  people = people.filter((q) => posts.every((s) => away(q, s)));
  cast(people, plan, plan.id, ctx.zone, ctx.hour);
  arrange(people, plan, ctx, posts);
  // chỗ đứng dựng sẵn: luôn có người, trừ khi đã có người đứng sát đó. Thợ đốt dựng sẵn nằm trong thân nồi hơi nên bỏ.
  const furnished = seatsOf(ctx.group).length > 0;                              // khu có ghế: chỗ dựng sẵn lọt vào bàn ghế thì bỏ
  if (plan.kind !== 's') spots.forEach((s, i) => {
    if (!s.act && Math.hypot(s.x - ctx.spawn.x, s.z - ctx.spawn.z) > 1.6 && (!furnished || !ctx.fits || ctx.fits(s.x, s.z)) && people.every((q) => away(q, s))) people.unshift(fixedOne(s, i, 'idle'));
  });
  people.unshift(...posts);
  if (!people.length) return null;
  const grp = new THREE.Group(), off = ctx.group.position; grp.name = 'tt-crowd'; grp.position.set(-off.x, -off.y, -off.z); ctx.group.add(grp);
  const want0 = {}, meshes = {}, shadows = shadowMesh(people.length), nearMax = ctx.mobile ? 2 : 5;
  // mỗi kiểu chỉ nướng động tác mà người kiểu đó trong khu cần
  for (const p of people) {
    const c = (want0[p.kind] ||= new Set());
    (p.work ? [p.act] : p.seated ? [p.act, 'sit'] : p.kind === 'w' ? ['carry', 'carrywalk'] : p.kind === 's' ? ['idle', 'shovel', 'walk'] : ['idle', 'talk', 'walk']).forEach((n) => c.add(n));
  }
  for (const k in want0) want0[k] = [...want0[k]].sort();
  const keyOf = (p) => p.kind + (p.seated && types[p.kind].sit ? '+' : ''), seatH = people.find((p) => p.seated)?.seat || 0.5;
  let types = null, dead = false, want = plan.count;
  grp.add(shadows);
  const ready = loadPeople(want0, seatH).then((t) => {
    if (dead) return releasePeople(t); types = t;
    const n = {}; for (const p of people) if (t[p.kind]) n[keyOf(p)] = (n[keyOf(p)] || 0) + 1;
    for (const k in n) { meshes[k] = [0, 1].map((lod) => peopleMesh(t[k.replace('+', '')], lod, n[k], k.endsWith('+'))); grp.add(...meshes[k]); }
  });
  const fixed = people.filter((p) => p.fixed).length, leave = createFloodExit(plan.id);
  people.forEach((p, i) => Object.assign(p, { dist: hash(i) * 3, dir: 1, wait: 0, w: 0, t: hash(i + 9) * 8, yaw: p.ry, sc: 0.97 + hash(i * 3) * 0.05 }));
  const o = new THREE.Object3D(), frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 1.25), cp = new THREE.Vector3();
  // một người đi: tiến theo quãng đường (pha bước = quãng / sải), tới đầu đoạn thì dừng, quay người rồi đi về
  function walk(p, dt) {
    const s = p.path, v = stride(p.kind) * p.sc * 0.78, face = Math.atan2((s.x1 - s.x0) * p.dir, (s.z1 - s.z0) * p.dir);
    const turn = Math.atan2(Math.sin(face - p.yaw), Math.cos(face - p.yaw));
    p.yaw += Math.sign(turn) * Math.min(Math.abs(turn), dt * 2.4);
    if (p.wait > 0) p.wait -= dt;
    const go = p.wait <= 0 && Math.abs(turn) < 0.25;
    p.w = Math.min(1, Math.max(0, p.w + (go ? dt * 3 : -dt * 3)));
    if (go) p.dist += v * p.w * dt * p.dir;
    if ((p.dir > 0 && p.dist >= s.len) || (p.dir < 0 && p.dist <= 0)) { p.dist = Math.min(s.len, Math.max(0, p.dist)); p.dir *= -1; p.wait = 3 + hash(p.t) * 4; }
    const k = p.dist / s.len; p.x = s.x0 + (s.x1 - s.x0) * k; p.z = s.z0 + (s.z1 - s.z0) * k;
  }
  // chớp mắt: mỗi người một nhịp riêng 3,5-5,5 giây, khép trong 0,18 giây
  const blink = (p) => { const t = p.t % (3.5 + hash(p.sc * 31) * 2); return t < 0.18 ? Math.sin((t / 0.18) * Math.PI) : 0; };
  function frames(p, at, reduce) {
    const rest = p.seated || p.work ? p.act : p.kind === 'w' ? 'carry' : 'idle';
    if (reduce) return [at[rest].row, at[rest].row, 0];
    const row = (c, f) => [at[c].row + (Math.floor(f) % at[c].n), at[c].row + ((Math.floor(f) + 1) % at[c].n), f % 1];
    if (p.seated || p.work) return row(p.act, (p.t / CLIPS[p.act].sec) * at[p.act].n);
    const still = p.kind === 'w' ? 'carry' : p.act === 'talk' && at.talk ? 'talk' : 'idle', go = p.kind === 'w' ? 'carrywalk' : 'walk';
    if (p.act === 'shovel') return row('shovel', (p.t / CLIPS.shovel.sec) * at.shovel.n);
    const idle = row(still, (p.t / CLIPS[still].sec) * at[still].n);
    if (p.act !== 'walk' || p.w <= 0) return idle;
    const s = stride(p.kind) * p.sc, f = (((p.dist * p.dir) / s) % 1 + 1) % 1 * at[go].n;           // đi lui chiều đoạn vẫn bước tới
    return p.w >= 1 ? row(go, f) : [at[go].row + (Math.floor(f) % at[go].n), idle[0], 1 - p.w];
  }
  const api = {
    group: grp, ready, total: people.length, shown: () => (types ? people.filter((p, i) => (want > 0 && (p.fixed || i - fixed < want)) && p.act !== 'none' && p.fade !== 1 && types[p.kind]).length : 0),
    setCount(n) { want = n; },
    debug: () => people.map((p) => ({ kind: p.kind, act: p.act, seated: !!p.seated, x: p.x, y: p.y, z: p.z, ry: p.yaw, fade: p.fade || 0 })),
    update(ts, dt, reduce) {
      if (!types) return;
      const cam = ctx.camera; cam.updateMatrixWorld(); cam.getWorldPosition(cp);
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      Object.values(meshes).forEach((m) => m.forEach((im) => (im.count = 0))); let sh = 0;
      const vis = [], seen = (p) => { ball.center.set(p.x, p.y + 0.9, p.z); ball.radius = 1.25; return frustum.intersectsSphere(ball); };
      leave(people, seen, dt);                                                  // khu sắp ngập: người rời đi trước khi có nước
      people.forEach((p, i) => {
        if (!(want > 0 && (p.fixed || i - fixed < want)) || p.act === 'none' || p.fade >= 1 || !types[p.kind]) return;
        if (!reduce) { p.t += dt; if (p.act === 'walk') walk(p, dt); }
        ball.center.set(p.x, p.y + 0.9, p.z); ball.radius = p.act === 'shovel' ? 1.6 : 1.25;
        o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.yaw, 0); o.scale.setScalar(p.sc); o.updateMatrix(); if (!(p.fade > 0.5)) shadows.setMatrixAt(sh++, o.matrix);
        if (frustum.intersectsSphere(ball)) vis.push([ball.center.distanceTo(cp), p]);
      });
      vis.sort((a, b) => a[0] - b[0]);
      let near = 0;
      for (const [d, p] of vis) {
        const lod = d < 6.5 && near < nearMax ? 0 : 1; if (!lod) near++;
        const im = meshes[keyOf(p)][lod], j = im.count++, at = types[p.kind].baked.at;
        im.geometry.attributes.iVar.setX(j, (p.v || 0) + Math.min(0.99, p.fade || 0));   // phần lẻ: độ tan
        o.position.set(p.x, p.y, p.z); o.rotation.set(0, p.yaw, 0); o.scale.setScalar(p.sc); o.updateMatrix(); im.setMatrixAt(j, o.matrix);
        im.geometry.attributes.iAnim.setXYZW(j, ...frames(p, at, reduce), reduce ? 0 : blink(p));
      }
      shadows.count = sh; shadows.instanceMatrix.needsUpdate = true;
      Object.values(meshes).forEach((m) => m.forEach((im) => { im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true;
        im.geometry.attributes.iAnim.needsUpdate = true; im.geometry.attributes.iVar.needsUpdate = true; }));
    },
    dispose() {
      dead = true; ctx.group.remove(grp); shadows.geometry.dispose(); shadows.material.map.dispose(); shadows.material.dispose(); shadows.dispose();
      Object.values(meshes).forEach((m) => m.forEach((im) => { im.geometry.dispose(); im.material.dispose(); im.dispose(); }));
      releasePeople(types);
    }
  };
  return api;
}
