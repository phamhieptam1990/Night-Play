// Đám động vật trong cảnh: chọn loài đúng độ cao (±5 m quanh máy quay), đúng giờ (active) và đúng khu; mô hình .glb thật nếu đã nạp, không có thì thể tích mềm (rx-fallback).
// Chỗ đứng: bay giữa không trung / đi trên nền rừng / đứng trên cành (PERCHES). Ban đêm loài đêm có mắt phản sáng, đom đóm có quầng sáng nhấp nháy.
import { makeAgent, stepAgent, placeAgent } from '../../kham-pha/engine/fauna/kp-behavior.js';
import { aliasOf, lengthM, displayLen, range, activeNow, stance, motionOf, isNight, FLAT } from './rx-alias.js';
import { fallbackMesh } from './rx-fallback.js';
import { PERCHES } from './rx-trunk.js';

const WIN = 5;   // loài hiện khi khoảng độ cao của nó cách máy quay ≤ WIN mét
export function createCrowd({ THREE, scene, camera, quality, store, species, glowTex }) {
  let creatures = [], used = 0, reserved = 0, empty = false;
  const budget = () => Math.max(20000, quality.maxTris * 0.92 - reserved) * Math.max(0.4, 1 - 0.15 * quality.degrade);
  function clear() {
    for (const c of creatures) { scene.remove(c.obj); c.obj.children.slice().forEach((k) => { if (k.isSprite) { k.material.dispose(); k.removeFromParent(); } });
      if (c.model) c.model.holder.removeFromParent(); else c.obj.material.dispose(); }
    creatures = []; used = 0;
  }
  const glow = (color, size, op, eye) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, depthTest: !eye,
    blending: THREE.AdditiveBlending })); s.scale.setScalar(size); return s; };
  // chọn chỗ đứng cho loài: trả về { kind, ground, bounds }
  function spot(sp, view, perchUse, sc) {
    const st = stance(sp, view.camY), r = range(sp), hw = view.half, zs = sc > 1.4 ? 1.5 : 2.5, lo = Math.max(1.2, view.camY - 5), hi = view.camY + 5;
    if (st === 'fly') {   // làn bay riêng: ở xa sau thú trên cành (z -8…-5) và giữa hai cành (không cùng độ cao với chỗ đứng)
      const gaps = PERCHES.map((y) => y + 2.5).filter((y) => y >= lo - 1 && y <= hi + 1), mid = view.camY,
        g = gaps.length ? gaps.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a)) : Math.min(hi, Math.max(lo, r.min)) + 1;
      return { fly: true, bounds: { min: [-hw * 0.9, g - 0.8, -8], max: [hw * 0.9, g + 0.8, -5] }, ground: 0 };
    }
    if (st === 'floor') return { bounds: { min: [-hw * 0.85, 0, -zs], max: [hw * 0.85, 0, zs] }, ground: 0 };
    let cand = PERCHES.filter((y) => y >= r.min - 2 && y <= r.max + 2 && y > view.camY - 6.5 && y < view.camY + 6.5 && (perchUse[y] || 0) < 2);
    if (!cand.length) cand = PERCHES.filter((y) => y > view.camY - 7 && y < view.camY + 7 && (perchUse[y] || 0) < 2);
    if (!cand.length) cand = [PERCHES.reduce((a, b) => (Math.abs(b - view.camY) < Math.abs(a - view.camY) ? b : a))];
    const y = cand.reduce((a, b) => ((perchUse[a] || 0) <= (perchUse[b] || 0) && Math.abs(a - view.camY) <= Math.abs(b - view.camY) + 3 ? a : b)), side = perchUse[y] || 0; perchUse[y] = side + 1;
    const x0 = view.tx + 2.2, x1 = Math.max(x0 + 2.5, hw * 0.88), mid = (x0 + x1) / 2;
    return { bounds: { min: [side ? mid : x0, y, -0.1], max: [side ? x1 : Math.max(x0 + 1.5, mid), y, 0.6] }, ground: y };
  }
  function add(sp, view, perchUse, night, taken) {
    const al = aliasOf(sp), mid = al.model && !taken.has(al.model) ? al.model : null, model = mid ? store.get(mid) : null, real = lengthM(sp, store.meta[al.model]);
    const L = displayLen(real), fb = model ? null : fallbackMesh(sp.id, Math.random() * 6), tris = model ? model.tris : fb.geometry.attributes.position.count / 3;
    if (used + tris > budget()) { fb?.material.dispose(); return false; }
    const obj = model ? model.holder : fb, sc = model ? L : L / 2, sp0 = spot(sp, view, perchUse, sc), kind = motionOf(sp), fly = sp0.fly || kind === 'fly';
    if (model) taken.add(mid);
    scene.add(obj);
    const agent = makeAgent(fly ? 'fly' : kind === 'swim' ? 'crawl' : kind, sp0.bounds, { speed: fly ? 1.1 : Math.min(0.9, 0.25 + L * 0.14), scale: sc, fleeR: 3, ground: sp0.ground });
    if (!fly) agent.pos.y = sp0.ground; else agent.pos.y = Math.min(sp0.bounds.max[1], Math.max(sp0.bounds.min[1], agent.pos.y));
    const lift = fly ? 0 : model ? (model.size.y * L) / 2 : fb.userData.lift * sc, c = { obj, agent, species: sp, model, L, lift, fly, firefly: sp.id === 'dom-dom' };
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
      const cap = quality.mobile ? 4 : 6, ctr = (s) => { const r = range(s); return Math.abs((r.min + r.max) / 2 - h); };
      const own = (s) => (s.active === 'ca-hai' ? 1 : 0), glb = (s) => (store.get(aliasOf(s).model) ? 0 : 1);   // loài "đúng giờ" (chỉ ngày hoặc chỉ đêm) trước, rồi có .glb
      here.sort((a, b) => own(a) - own(b) || glb(a) - glb(b) || ctr(a) - ctr(b));
      const taken = new Set(), perchUse = {}; let n = 0;
      for (const sp of here) { if (n >= cap) break; if (add(sp, view, perchUse, night, taken)) n++; }
      empty = !creatures.length; return n;
    },
    update(dt, t, threats) {
      for (const c of creatures) {
        stepAgent(c.agent, dt, threats);
        if (c.fly) { c.agent.dir.y = Math.max(-0.35, Math.min(0.35, c.agent.dir.y)); c.agent.dir.normalize(); }
        placeAgent(c.obj, c.agent); c.obj.position.y += c.lift; c.model?.update(dt, t);
        if (c.halo) c.halo.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.6 + c.agent.pos.x));
      }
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
