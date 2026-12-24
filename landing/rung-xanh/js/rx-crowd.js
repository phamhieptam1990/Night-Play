// Đám động vật trong cảnh: chọn loài đúng độ cao (±5 m quanh máy quay), đúng giờ (active) và đúng khu; mô hình .glb thật nếu đã nạp, không có thì thể tích mềm (rx-fallback).
// Dàn cảnh: MỘT chủ thể chính đứng gần máy (hero), còn lại lùi sâu hoặc ở cành khác. Đứng trên đất/cành thật có bóng tiếp xúc; loài bay ở làn riêng.
// Ban đêm loài đêm có mắt phản sáng, đom đóm có quầng sáng nhấp nháy.
import { makeAgent, stepAgent, placeAgent } from '../../kham-pha/engine/fauna/kp-behavior.js';
import { aliasOf, lengthM, displayLen, range, activeNow, stance, motionOf, isNight, FLAT } from './rx-alias.js';
import { fallbackMesh } from './rx-fallback.js';
import { PERCHES } from './env/perch.js';
import { createShadows } from './rx-shadow.js';

const WIN = 5;   // loài hiện khi khoảng độ cao của nó cách máy quay ≤ WIN mét
export function createCrowd({ THREE, scene, camera, quality, store, species, glowTex }) {
  let creatures = [], used = 0, reserved = 0, empty = false;
  const shadows = createShadows(THREE, scene);
  const budget = () => Math.max(20000, quality.maxTris * 0.92 - reserved) * Math.max(0.4, 1 - 0.15 * quality.degrade);
  function clear() {
    for (const c of creatures) { scene.remove(c.obj); c.obj.children.slice().forEach((k) => { if (k.isSprite) { k.material.dispose(); k.removeFromParent(); } });
      if (c.model) c.model.holder.removeFromParent(); else c.obj.material.dispose(); }
    creatures = []; used = 0;
  }
  const glow = (color, size, op, eye) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, depthTest: !eye,
    blending: THREE.AdditiveBlending })); s.scale.setScalar(size); return s; };
  const rests = (sp) => sp.id === 'dai-bang-harpy';   // mô hình dáng đậu: làm chủ thể thì cho đậu trên cành
  // chọn chỗ đứng cho loài: trả về { fly, ground, bounds }; hero = chủ thể chính (giữa khung, gần máy)
  function spot(sp, view, perchUse, hero, n) {
    const st = hero && rests(sp) ? 'perch' : stance(sp, view.camY), r = range(sp), hw = view.half, side = n % 2 ? 1 : -1, stage = view.camY - 1.5;
    if (st === 'fly') {
      if (hero) { const y = view.camY - 0.6; return { fly: true, ground: 0, bounds: { min: [-1.6, y - 0.4, -0.6], max: [1.8, y + 0.5, 0.6] } }; }
      const y = Math.min(view.camY + 4, Math.max(1.6, view.camY + side * 1.8));
      return { fly: true, ground: 0, bounds: { min: [-hw * 0.9, y - 0.6, -10], max: [hw * 0.9, y + 0.8, -6] } };
    }
    if (st === 'floor') {
      if (hero) return { bounds: { min: [-0.5, 0, 0.4], max: [1.4, 0, 1.3] }, ground: 0 };
      const x = side * hw * 0.6; return { bounds: { min: [x - 1.2, 0, -6.5], max: [x + 1.2, 0, -3] }, ground: 0 };
    }
    let cand = PERCHES.filter((y) => y >= r.min - 3 && y <= r.max + 3 && (perchUse[y] || 0) < (hero ? 1 : 2));
    if (!cand.length) cand = PERCHES.filter((y) => (perchUse[y] || 0) < 2);
    if (!cand.length) cand = PERCHES;
    const want = hero ? stage : stage + side * 4.5, y = cand.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a)), used2 = perchUse[y] || 0; perchUse[y] = used2 + 1;
    const x0 = view.tx + 2.4;
    if (hero) { const a = Math.max(x0, -0.6); return { bounds: { min: [a, y, -0.05], max: [a + 1.3, y, -0.05] }, ground: y }; }
    const a = used2 ? Math.max(x0 + 3.2, hw * 0.55) : Math.max(x0 + 0.4, hw * 0.3);
    return { bounds: { min: [a, y, -0.05], max: [a + 1, y, -0.05] }, ground: y };
  }
  function add(sp, view, perchUse, night, taken) {
    const hero = !creatures.length;
    const al = aliasOf(sp), mid = al.model && !taken.has(al.model) ? al.model : null, model = mid ? store.get(mid) : null, real = lengthM(sp, store.meta[al.model]);
    const L = displayLen(real), fb = model ? null : fallbackMesh(sp.id, Math.random() * 6), tris = model ? model.tris : fb.geometry.attributes.position.count / 3;
    if (used + tris > budget()) { fb?.material.dispose(); return false; }
    const obj = model ? model.holder : fb, sc = model ? L : L / 2, sp0 = spot(sp, view, perchUse, hero, creatures.length), kind = motionOf(sp), rest = hero && rests(sp),
      fly = !rest && (sp0.fly || kind === 'fly');
    if (model) taken.add(mid);
    scene.add(obj);
    const agent = makeAgent(fly ? 'fly' : kind === 'swim' ? 'crawl' : rest ? 'walk4' : kind, sp0.bounds, { speed: (fly ? (hero ? 0.55 : 1.1) : Math.min(0.9,
      0.25 + L * 0.14)) * (hero ? 0.6 : 1), scale: sc, fleeR: 3, ground: sp0.ground });
    if (rest) { agent.speed = 0.02; agent.pick = () => agent.target.set(agent.pos.x + 3, sp0.ground, agent.pos.z + 1.2); agent.pick(); }
    if (!fly) {
      agent.pos.y = sp0.ground; agent.wait = hero ? 3 + Math.random() * 4 : 0; if (hero) agent.dir.set(1, 0, 0.45).normalize();
    } else agent.pos.y = Math.min(sp0.bounds.max[1], Math.max(sp0.bounds.min[1], agent.pos.y));
    const lift = fly ? 0 : model ? (model.size.y * L) / 2 : fb.userData.lift * sc, c = { obj, agent, species: sp, model, L, lift, fly, hero, firefly: sp.id === 'dom-dom' };
    if (c.firefly) { c.halo = glow(0xd9ff5a, model ? 1.2 : 5, 0.9); obj.add(c.halo); }
    if (night && isNight(sp) && !c.firefly) {
      const big = /^cu-li/.test(sp.id) ? 1.6 : 1, e = model ? { x: 0.42, y: model.size.y * 0.2, z: 0.07, s: 0.1 } : { x: 0.9, y: 0.3, z: 0.14, s: 0.2 };
      for (const k of [1, -1]) { const s = glow(0xfff0a0, e.s * big, 0.95, true); s.position.set(e.x, e.y, e.z * k * big); obj.add(s); }
    }
    used += tris; creatures.push(c); return true;
  }
  const api = {
    // view: { camY, half (nửa bề rộng cảnh tại z=0), tx (x thân cây) }; allow(sp): khu đang chọn
    rebuild(h, night, allow, view, reservedTris) {
      clear(); reserved = reservedTris || 0;
      const here = species.filter((sp) => {
        const r = range(sp);
        // rắn bò nền: lên cao không cuộn thành vòng trên cành
        if (sp.move === 'crawl' && stance(sp, view.camY) !== 'floor' && r.max < view.camY - 1) return false;
        return allow(sp) && activeNow(sp, night) && r.max >= view.camY - 3 - WIN && r.min <= view.camY - 3 + WIN;
      });
      const cap = quality.mobile ? 3 : 5, ctr = (s) => { const r = range(s); return Math.abs((r.min + r.max) / 2 - h); };
      const own = (s) => (s.active === 'ca-hai' ? 1 : 0), glb = (s) => (store.get(aliasOf(s).model) ? 0 : 1);   // loài "đúng giờ" (chỉ ngày hoặc chỉ đêm) trước, rồi có .glb
      const air = (s) => (h < 35 && (stance(s, view.camY) === 'fly' || s.id === 'ga-loi-trang') ? 1 : 0);   // chủ thể nên là con đứng được trên đất/cành
      const tiny = (s) => (lengthM(s, store.meta[aliasOf(s).model]) < 0.045 ? 1 : 0);   // con quá nhỏ (dế…) khó làm chủ thể
      here.sort((a, b) => air(a) - air(b) || glb(a) - glb(b) || tiny(a) - tiny(b) || own(a) - own(b) || ctr(a) - ctr(b));
      const taken = new Set(), perchUse = {}; let n = 0;
      for (const sp of here) { if (n >= cap) break; if (add(sp, view, perchUse, night, taken)) n++; }
      empty = !creatures.length; return n;
    },
    // chủ thể chính (để máy quay đóng khung): { x, y (tâm thân), z, L, fly }
    hero() { const c = creatures.find((k) => k.hero); return c ? { x: c.agent.pos.x, y: c.agent.pos.y + c.lift, z: c.agent.pos.z, L: c.L, fly: c.fly } : null; },
    update(dt, t, threats) {
      shadows.begin();
      for (const c of creatures) {
        stepAgent(c.agent, dt, threats);
        if (c.fly) { c.agent.dir.y = Math.max(-0.35, Math.min(0.35, c.agent.dir.y)); c.agent.dir.normalize(); }
        placeAgent(c.obj, c.agent); c.obj.position.y += c.lift; c.model?.update(dt, t);
        if (c.halo) c.halo.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.6 + c.agent.pos.x));
        if (!c.fly) shadows.add(c.agent.pos.x, c.agent.ground, c.agent.pos.z, c.L * 1.15, c.agent.ground > 0 ? Math.min(0.8, c.L * 0.6) : c.L * 0.7);
      }
      shadows.end();
    },
    // loài gần ngón tay nhất (bán kính ≥ 48 px, lớn hơn với vật to)
    pick(cx, cy) {
      let best = null, bd = 48; const q = new THREE.Vector3();
      const px = (L, z) => (L * 0.5 * innerHeight) / (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.max(4, camera.position.z - z));
      for (const c of creatures) { q.copy(c.obj.position).project(camera);
        const d = Math.hypot((q.x * 0.5 + 0.5) * innerWidth - cx, (-q.y * 0.5 + 0.5) * innerHeight - cy) - px(c.L, c.agent.pos.z) * 0.6; if (d < bd) { bd = d; best = c.species; } }
      return best;
    },
    get tris() { return used; }, get empty() { return empty; }, count: () => creatures.length, names: () => creatures.map((c) => c.species.id)
  };
  return api;
}
