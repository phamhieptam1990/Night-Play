// Đạo diễn cảnh chung: mỗi lần dừng ở một độ sâu chọn một nhóm loài hợp nơi sống (life/cast), bố cục theo lớp chiều sâu (dd-lanes),
// luân phiên nhóm theo thời gian; giữ trong ngân sách tam giác/lệnh vẽ; chạm vào con nào ra đúng loài đó.
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { lengthM } from './dd-alias.js';
import { glowFactor } from './dd-light.js';
import { scenesAt, traitOf, modelId, floorZone, SWARMS } from './life/cast.js';
import { makeActor } from './life/actor.js';
import { makeShoal, makeSwarm } from './life/school.js';
import { makeAnemones } from './life/props.js';
import { makeCloseAmphipods } from './life/amphipod.js';
import { compose, halfW, halfH } from './dd-lanes.js';

const ROTATE = 34;   // giây trước khi đổi nhóm
export function createCrowd({ THREE, scene, camera, quality, store, species, glowTex, floorAt }) {
  let depth = 12, current = null, layout = null, actors = [], extras = [], age = 0, stamp = 0, key = '', side = 1, wantedFloor = false;
  const shown = new Map(), floor = (x, z) => floorAt(x, z);
  const limit = () => ({ tris: (quality.mobile ? 55000 : 170000) * Math.max(0.5, 1 - 0.15 * quality.degrade), calls: quality.mobile ? 19 : 44 });

  function dropExtras() { extras.forEach((e) => e.dispose()); extras = []; }
  function clearAll() { actors.forEach((a) => a.dispose()); actors = []; dropExtras(); current = null; layout = null; }
  // nhóm chưa hiện lâu nhất (hoà thì theo thứ tự trong bảng)
  function choose(list) { return list.slice().sort((a, b) => (shown.get(a.id) || 0) - (shown.get(b.id) || 0))[0] || null; }

  function stage(sc) {
    current = sc; age = 0; side = -side; if (!sc) { actors.forEach((a) => a.leave()); dropExtras(); layout = null; return; }
    shown.set(sc.id, ++stamp);
    actors.forEach((a) => a.leave()); dropExtras();
    build();
  }
  // dựng (hoặc bổ sung khi mô hình vừa tải xong) các diễn viên của nhóm hiện tại
  function build() {
    if (!current) return;
    const lim = limit(), needFloor = floorZone(depth), busy = actors.length > 0, items = [], cast = current.cast;
    let tris = 12000, calls = 3;   // chừa sẵn cho đàn hậu cảnh và đạo cụ
    for (const sp of cast) {
      const swarm = SWARMS.has(sp.id), len = Math.max(0.05, swarm ? sp.size?.len_m || 0.05 : lengthM(sp, store.meta[modelId(sp, store)])), trait = traitOf(sp);
      const model = swarm ? null : store.get(modelId(sp, store));
      if (!swarm && !model) { if (!items.length) return; continue; }
      const cost = swarm ? 4000 : model.tris, meshes = swarm ? 1 : Math.min(6, countMeshes(model));
      if (items.length && (tris + cost > lim.tris || calls + meshes + 1 > lim.calls)) continue;
      tris += cost; calls += meshes + 1;
      let flock = swarm ? 0 : Math.min(quality.mobile ? 1 : 2, trait.flock || 0);   // màn hẹp: một bạn đi cùng là đủ, khỏi chen nhau
      if (flock) flock = Math.max(0, Math.min(items.length ? 1 : flock, Math.floor((lim.tris - tris) / cost), Math.floor((lim.calls - calls) / meshes)));
      tris += cost * flock; calls += meshes * flock;
      const sz = model?.size, k = sz ? len / (trait.ref === 'max' ? Math.max(sz.x, sz.y, sz.z) : sz.x) : len;
      const half = sz ? { x: len / 2, y: Math.min(sz.y * k, len * 1.2) / 2, z: Math.min(sz.z * k, len * 1.2) / 2 } : { x: len / 2, y: len / 2, z: len / 2 };
      const calm = S.kid && !!sp.kidCalm;   // chế độ bé: loài này đứng xa, hiện từ từ
      items.push({ sp, len, trait, model, swarm, flock: calm ? 0 : flock, half, mode: trait.mode, calm });
    }
    if (!items.length) return;
    const anemone = current.id === 'hai-quy' && needFloor;
    const vary = Math.abs(Math.sin(depth * 12.9898 + current.id.length * 4.1) * 43758.5453) % 1;
    const opts = { aspect: camera.aspect, floorAt: floor, needFloor, anemone, side, vary };
    if (!layout) layout = compose(THREE, items, opts);
    else if (items.length > layout.paths.length) layout = compose(THREE, items, opts);
    const have = new Set(actors.filter((a) => !a.leaving).map((a) => a.sp.id)), deep = glowFactor(depth);
    items.forEach((it, i) => {
      const path = { ...layout.paths[i], show: it.trait.show };
      if (it.swarm) {
        if (extras.some((e) => e.sp === it.sp)) return;
        // đàn phụ nép quanh chân chủ thể, không bao giờ đứng giữa máy quay và chủ thể
        const h = layout.hero, c = i ? new THREE.Vector3(h.x - side * 0.5, (floor(h.x, h.z) ?? h.y) + 0.12, h.z - 1.1) : path.C.clone();
        extra(makeSwarm(THREE, { count: quality.mobile ? (i ? 24 : 60) : (i ? 40 : 110), center: c, radius: i ? 0.5 : 0.6, size: it.len, floorAt: floor }), it.sp);
        if (!i) extra(closeUp(it.len), it.sp);
        return;
      }
      if (have.has(it.sp.id)) return;
      const followers = anemone && !i ? (quality.mobile ? 3 : 4) : it.flock;
      const actor = makeActor(THREE, { sp: it.sp, model: it.model, trait: anemone ? { ...it.trait, flock: 0 } : it.trait, len: it.len, path: anemone && !i ? anemonePath(path) : path,
        floorAt: floor, glowTex: deep > 0.3 ? glowTex : null, followers, delay: (busy ? 1 : 0) + i * 0.35, seen: false, calm: it.calm });
      if (anemone && !i) actor.react.hideAt = new THREE.Vector3(layout.hero.x, (floor(layout.hero.x, layout.hero.z) ?? layout.hero.y - 0.2) + 0.17, layout.hero.z);
      actor.addTo(scene); actor.tone(deep, deep * (it.sp.bioluminescent ? 0.14 : it.sp.decor ? 0.25 : 0.025)); actors.push(actor);
    });
    if (anemone && !extras.some((e) => e.kind === 'anemone')) { const a = makeAnemones(THREE, layout.hero, floor, {
       sides: quality.mobile ? 4 : 6, count: quality.mobile ? 340 : 460 }); a.kind = 'anemone'; extra(a); }
    if (depth > 260 && depth <= 1050 && !extras.some((e) => e.kind === 'dim')) deepBackdrop();
    if (depth <= 260 && !anemone && !extras.some((e) => e.kind === 'shoal')) {
      const d = Math.max(layout.far + 4, quality.mobile ? 12 : 13), count = Math.round((quality.mobile ? 190 : 520) * Math.max(0.4, 1 - 0.2 * quality.degrade));
      const center = new THREE.Vector3(-side * halfW(d, camera.aspect) * 0.38, layout.target.y + halfH(d) * 0.34, layout.eye.z - d);
      const s = makeShoal(THREE, { count, center, radius: Math.min(2.8, halfW(d, camera.aspect) * 0.34), size: 0.2, light: depth < 120 ? 1 : 0.45 });
      s.kind = 'shoal'; extra(s);
    }
  }
  // đàn tí hon làm chủ thể: ba con bơi sát máy quay cho đọc được hình dáng (vẫn đúng cỡ thật, to nhờ ở gần)
  function closeUp(len) {
    const { eye, target } = layout, fwd = new THREE.Vector3().subVectors(target, eye).normalize(), rightV = new THREE.Vector3().crossVectors(fwd, camera.up).normalize();
    const upV = new THREE.Vector3().crossVectors(rightV, fwd), size = Math.max(0.05, len) * 1.15;
    const spot = (d, fx, fy, yaw, k) => [...eye.clone().addScaledVector(fwd, d).addScaledVector(rightV, fx * halfW(d, camera.aspect))
      .addScaledVector(upV, fy * halfH(d)).toArray(), yaw, size * k];
    return makeCloseAmphipods(THREE, [spot(0.5, -0.32, -0.02, 0.35, 1.15), spot(0.7, 0.42, 0.22, 2.7, 1), spot(0.9, 0.1, -0.3, -0.5, 0.95)]);
  }
  // vùng chạng vạng: đàn cá đèn mờ phía xa và bóng ngược sáng phía trên, cho khung hình có lớp sau
  function deepBackdrop() {
    const mob = quality.mobile, eye = layout.eye, y = layout.target.y, k = Math.max(0.4, 1 - 0.2 * quality.degrade);
    const at = (d, fx, fy) => new THREE.Vector3(side * halfW(d, camera.aspect) * fx, y + halfH(d) * fy, eye.z - d);
    const far = makeShoal(THREE, { count: Math.round((mob ? 90 : 220) * k), center: at(22, -0.45, -0.34), radius: mob ? 3 : 6.5, size: 0.17, light: 0.2, glow: true });
    far.kind = 'dim'; extra(far);
    const high = makeShoal(THREE, { count: Math.round((mob ? 12 : 22) * k), center: at(14, 0.2, 0.68), radius: mob ? 2.2 : 5, size: 0.4, light: 0, shade: true });
    high.kind = 'shade'; extra(high);
  }
  function extra(e, sp) { e.sp = sp || null; scene.add(e.mesh || e.obj); extras.push(e); }
  // cá hề: vòng nhỏ quanh bụi hải quỳ
  function anemonePath(p) { return { ...p, mode: 'loop', C: p.C.clone().setY(p.C.y + 0.02), ax: 0.2, az: 0.11, ay: 0.045, w: 0.5, u: -1.6 }; }

  const candidates = (d) => scenesAt(species, d, store);
  const api = {
    // model cần tải cho độ sâu này (nhóm sắp hiện đứng trước)
    needs(d) {
      const list = candidates(d), first = choose(list), ids = [];
      for (const sc of [first, ...list].filter(Boolean)) for (const sp of sc.cast) { const id = !SWARMS.has(sp.id) && modelId(sp, store); if (id && !ids.includes(id)) ids.push(id); }
      return ids.slice(0, quality.mobile ? 8 : 12);
    },
    rebuild(d, force = false) {
      const list = candidates(d), k = Math.round(d) + '|' + quality.degrade + '|' + (camera.aspect < 0.9) + '|' + (floorAt(0, 9) != null);
      const moved = k !== key || force; depth = d; wantedFloor = floorZone(d); key = k;
      if (!moved) { build(); return; }                                   // mô hình mới tải: chỉ bổ sung
      // đổi độ sâu: loài ngoài tầng rời ngay, không để lại hình một loài sai độ sâu
      actors.forEach((a) => a.dispose()); actors = []; dropExtras(); layout = null;
      const same = current && list.find((s) => s.id === current.id);
      if (same && list.length < 2) { current = same; build(); } else stage(choose(list));
    },
    setGlow(d) {
      const k = glowFactor(d);
      for (const a of actors) a.tone(k, k * (a.sp.bioluminescent ? 0.14 : a.sp.decor ? 0.25 : 0.025));
    },
    update(dt, t) {
      age += dt;
      if (age > ROTATE && !S.reduceMotion) { const list = candidates(depth).filter((s) => s.id !== current?.id); if (list.length) { layout = null; stage(choose(list)); } else age = 0; }
      // đáy (js/env) dựng xong sau: bố cục lại một lần để vật đáy đứng đúng chỗ
      if (wantedFloor && key.endsWith('false') && floorAt(0, 9) != null) api.rebuild(depth);
      for (const a of actors) a.update(dt, t, S.reduceMotion);
      for (const e of extras) e.update?.(dt, t, S.reduceMotion);
      for (let i = actors.length - 1; i >= 0; i--) if (actors[i].dead) { actors[i].dispose(); actors.splice(i, 1); }
    },
    // kiểm bằng máy/ảnh: ép một nhóm cảnh theo id
    show(id) { const sc = candidates(depth).find((s) => s.id === id); if (sc) { actors.forEach((a) => a.dispose()); actors = []; layout = null; stage(sc); } return !!sc; },
    scenes: (d) => candidates(d).map((s) => s.id),
    // khung hình mong muốn cho máy quay
    view() { const hero = actors.find((a) => !a.leaving); return layout && { eye: layout.eye, target: layout.target, dist: layout.dist, hero: hero ? hero.obj.position : layout.hero }; },
    // sinh vật gần ngón tay nhất (vùng chạm ≥ 48 px, lớn hơn với vật to)
    pick(cx, cy) {
      let best = null, bd = 0;
      const v = new THREE.Vector3(), axis = new THREE.Vector3(), pxAt = (p) => innerHeight / (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.max(0.3, camera.position.distanceTo(p)));
      const test = (p, sp, r) => { v.copy(p).project(camera); if (v.z > 1) return; const d = Math.hypot((v.x * 0.5 + 0.5) * innerWidth - cx, (-v.y * 0.5 + 0.5) * innerHeight - cy),
        in_ = d - Math.max(48, r);
        if (in_ < bd) { bd = in_; best = sp; } };
      for (const a of actors) if (!a.decor && !a.leaving) for (const m of a.members) {
        if (!m.body.obj.visible) continue; axis.set(1, 0, 0).applyQuaternion(m.body.obj.quaternion);
        const r = m.half.y * pxAt(m.body.obj.position);
        for (const f of [-0.7, 0, 0.7]) test(new THREE.Vector3().copy(m.body.obj.position).addScaledVector(axis, f * m.half.x), a.sp, r);
      }
      for (const e of extras) if (e.sp) for (let i = 0; i < e.pos.length; i += 4) test(e.pos[i], e.sp, 0);
      return best;
    },
    // đích phản ứng của loài vừa chạm: diễn viên, hoặc đàn tí hon (né ngón tay)
    target(sp, cx, cy) {
      const a = actors.find((x) => x.sp === sp && !x.leaving); if (!a) return null;
      // cả đàn cùng phản ứng, con gần ngón tay nhất đi đầu (hạt, quầng sáng bám con đó)
      const v = new THREE.Vector3(), far = a.members.map((m) => { v.copy(m.body.obj.position).project(camera);
        return Math.hypot((v.x * 0.5 + 0.5) * innerWidth - cx, (-v.y * 0.5 + 0.5) * innerHeight - cy); });
      a.react.lead = far.indexOf(Math.min(...far));
      return a.react;
    },
    swarm: (sp) => extras.find((e) => e.sp === sp) || null,
    // đàn cá hậu cảnh (không gắn loài nào): chạm trúng khi có cá cách ngón tay dưới 30 px
    shoal(cx, cy) {
      const s = extras.find((e) => e.kind === 'shoal'); if (!s) return null;
      const v = new THREE.Vector3();
      for (let i = 0; i < s.mesh.count; i++) {
        v.fromArray(s.mesh.instanceMatrix.array, i * 16 + 12).project(camera);
        if (v.z < 1 && Math.hypot((v.x * 0.5 + 0.5) * innerWidth - cx, (-v.y * 0.5 + 0.5) * innerHeight - cy) < 30) return s;
      }
      return null;
    },
    stats() {
      let tris = 0, calls = 0;
      for (const a of actors) { tris += a.tris; calls += a.calls; }
      for (const e of extras) { tris += e.tris; calls += e.calls; }
      return { tris: Math.round(tris), calls, scene: current?.id || null };
    },
    boxes() {
      const out = [];
      for (const a of actors) a.members.forEach((m, i) => {
        if (!m.body.obj.visible || a.leaving) return;
        const h = m.body.size.clone().multiplyScalar(m.body.obj.scale.x / 2), e = m.body.obj.matrixWorld.compose(m.body.obj.position, m.body.obj.quaternion,
          m.body.obj.scale.clone().setScalar(1)).elements;
        const half = [0, 1, 2].map((r) => Math.abs(e[r]) * h.x + Math.abs(e[4 + r]) * h.y + Math.abs(e[8 + r]) * h.z);
        out.push({ id: a.sp.id, i, len: a.len, decor: a.decor, c: m.body.obj.position.toArray(), half, mode: a.path.mode });
      });
      for (const e of extras) if (e.sp) out.push({ id: e.sp.id, swarm: true, c: e.center.toArray(), half: [0, 0, 0], len: 0.05 });
      return out;
    },
    get tris() { return api.stats().tris; }, count: () => actors.filter((a) => !a.leaving).length + extras.filter((e) => e.sp).length
  };
  return api;
}
function countMeshes(model) { let n = 0; model.holder.traverse((o) => { if (o.isMesh) n++; }); return n || 1; }
