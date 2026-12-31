// Đám động vật trong cảnh: chọn loài đúng độ cao (±5 m), đúng giờ (active) và đúng khu; CHỈ loài có mô hình .glb đúng (riêng đom đóm là đốm sáng).
// Loài chưa có mô hình không vào cảnh: thẻ dùng ảnh thật (rx-photos). Đêm ở tầng cao: chim ngày đậu ngủ yên.
// Dàn cảnh: MỘT chủ thể chính đứng gần máy (hero), còn lại lùi sâu hoặc ở cành khác. Đứng trên đất/cành thật có bóng tiếp xúc; loài bay ở làn riêng.
// Ban đêm loài đêm có mắt phản sáng, đom đóm có quầng sáng nhấp nháy.
import { makeAgent, stepAgent, placeAgent } from '../../kham-pha/engine/fauna/kp-behavior.js';
import { aliasOf, lengthM, spanM, displayLen, range, stance, motionOf, isNight, presentAt } from './rx-alias.js';
import { fallbackMesh } from './rx-fallback.js';
import { PERCHES } from './env/perch.js';
import { createShadows } from './rx-shadow.js';
import { forestPeacock } from './peacock/rx-peacock-forest.js';

const HANG = new Set(['luoi-ba-ngon']);   // mô hình treo hai tay: thân ở DƯỚI cành
export function createCrowd({ THREE, scene, camera, quality, store, species, glowTex }) {
  let creatures = [], used = 0, reserved = 0, empty = false, roost = false;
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
  // Không chồng nhau: cành đã có con to thì không thêm ai; con sau đứng cách con trước ít nhất nửa tổng chiều dài; nền rừng chia hàng theo chiều sâu.
  function spot(sp, view, perchUse, hero, n, L) {
    const st = roost || (hero && rests(sp)) ? 'perch' : stance(sp, view.camY), r = range(sp), hw = view.half, side = n % 2 ? 1 : -1, stage = view.camY - 1.5;
    if (st === 'fly') {
      if (hero) { const y = view.camY - 0.6; return { fly: true, ground: 0, bounds: { min: [-1.6, y - 0.4, -0.6], max: [1.8, y + 0.5, 0.6] } }; }
      const y = Math.min(view.camY + 4, Math.max(1.6, view.camY + side * 1.8));
      return { fly: true, ground: 0, bounds: { min: [-hw * 0.9, y - 0.6, -10], max: [hw * 0.9, y + 0.8, -6] } };
    }
    if (st === 'floor') {
      if (hero) return { bounds: { min: [-0.5, 0, 0.4], max: [1.4, 0, 1.3] }, ground: 0 };
      const x = side * Math.max(hw * 0.65, L * 0.9), back = Math.floor((n - 1) / 2) * 4.5 + Math.max(0, L - 1.8) * 2.5;   // con to (voi, bò tót) lùi xa để không che
      return { bounds: { min: [x - 0.8, 0, -6 - back], max: [x + 0.8, 0, -4 - back] }, ground: 0 };
    }
    const big = L > 1.4, free = (y) => { const u = perchUse[y]; return !u || (!hero && !big && u.n < 2 && u.L <= 1.4); };
    let cand = PERCHES.filter((y) => y >= r.min - 3 && y <= r.max + 3 && free(y));
    if (!cand.length) cand = PERCHES.filter((y) => free(y) && Math.abs(y - stage) < 9);
    if (!cand.length) return null;
    const want = hero ? stage : stage + side * 4.5, y = cand.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a)), u = perchUse[y];
    const x0 = view.tx + 2.4;
    let a = hero ? Math.max(x0, -0.6) : u ? u.right + L / 2 + 0.3 : Math.max(x0 + 0.4, hw * 0.3);
    const wide = hero && !roost ? 1.3 : 0.4;
    perchUse[y] = { n: (u?.n || 0) + 1, L: Math.max(u?.L || 0, L), right: a + wide + L / 2 };
    return { bounds: { min: [a, y, -0.05], max: [a + wide, y, -0.05] }, ground: y };
  }
  function add(sp, view, perchUse, night) {
    const hero = !creatures.length, al = aliasOf(sp), model = al.model ? store.get(al.model) : null;
    if (!model && sp.id !== 'dom-dom') return false;   // chưa nạp xong: nạp xong thì cảnh dựng lại
    const L = displayLen(spanM(sp, store.meta[al.model])), fb = model ? null : fallbackMesh(sp.id, Math.random() * 6), tris = model ? model.tris : fb.geometry.attributes.position.count / 3;
    const sp0 = used + tris > budget() ? null : spot(sp, view, perchUse, hero, creatures.length, L);
    if (!sp0) { fb?.material.dispose(); return false; }
    const obj = model ? model.holder : fb, sc = model ? L : L / 2, kind = motionOf(sp), rest = roost || (hero && rests(sp)), fly = !rest && (sp0.fly || kind === 'fly');
    scene.add(obj);
    const agent = makeAgent(fly ? 'fly' : kind === 'swim' ? 'crawl' : rest ? 'walk4' : kind, sp0.bounds, { speed: (fly ? (hero ? 0.55 : 1.1) : Math.min(0.9,
      0.25 + L * 0.14)) * (hero ? 0.6 : 1), scale: sc, fleeR: roost ? 0 : 3, ground: sp0.ground });
    if (rest) { agent.speed = 0.02; agent.pick = () => agent.target.set(agent.pos.x + 3, sp0.ground, agent.pos.z + 1.2); agent.pick(); }
    if (roost) { agent.speed = 0; agent.dir.set(1, 0, 0.6).normalize(); }
    if (HANG.has(sp.id)) { agent.speed = 0; agent.dir.set(0.25, 0, 1).normalize(); agent.pos.z = 0.45; }   // treo yên trước cành, quay mặt ra
    if (!fly) {
      agent.pos.y = sp0.ground; agent.wait = hero ? 3 + Math.random() * 4 : 0; if (hero && !HANG.has(sp.id)) agent.dir.set(1, 0, 0.45).normalize();
    } else agent.pos.y = Math.min(sp0.bounds.max[1], Math.max(sp0.bounds.min[1], agent.pos.y));
    const m = store.meta[al.model], sink = model && m?.sink ? (m.sink * L) / spanM(sp, m) : 0;   // đuôi rủ dưới chân không tính là chỗ đứng
    const half = model ? (model.size.y * L) / 2 : fb.userData.lift * sc, lift = fly ? 0 : HANG.has(sp.id) ? -half * 0.92 : half - sink;
    const c = { obj, agent, species: sp, model, L, lift, fly, hero, still: roost || HANG.has(sp.id), hang: HANG.has(sp.id), firefly: sp.id === 'dom-dom' };
    if (c.firefly) { c.halo = glow(0xd9ff5a, 2.2, 0.85); obj.add(c.halo); }
    if (night && isNight(sp) && !c.firefly) {
      const big = /^cu-li/.test(sp.id) ? 1.6 : 1, e = { x: 0.42, y: model.size.y * 0.2, z: 0.07, s: 0.1 };
      for (const k of [1, -1]) { const s = glow(0xfff0a0, e.s * big, 0.95, true); s.position.set(e.x, e.y, e.z * k * big); obj.add(s); }
    }
    if (sp.id === 'cong-xanh' && model && !roost) { c.fan = model.fan ||= forestPeacock(THREE, model); used += c.fan.tris;
      if (camera.aspect < 1) { sp0.bounds.min[0] = -0.1; sp0.bounds.max[0] = 0.5; agent.pos.x = 0.2; } }   // điện thoại dọc: đi quanh giữa màn để quạt không bị cắt
    used += tris; creatures.push(c); return true;
  }
  const api = {
    // view: { camY, half (nửa bề rộng cảnh tại z=0), tx (x thân cây) }; allow(sp): khu đang chọn
    rebuild(h, night, allow, view, reservedTris) {
      clear(); reserved = reservedTris || 0;
      const now = presentAt(species, h, night, allow); roost = now.roost;
      const here = now.list.filter((sp) => {
        if (sp.id !== 'dom-dom' && !store.has(aliasOf(sp).model)) return false;
        // rắn bò nền: lên cao không cuộn thành vòng trên cành
        return !(sp.move === 'crawl' && stance(sp, view.camY) !== 'floor' && range(sp).max < view.camY - 1);
      });
      const cap = roost ? 2 : quality.mobile ? 3 : 5, ctr = (s) => { const r = range(s); return Math.abs((r.min + r.max) / 2 - h); };
      const own = (s) => (s.active === 'ca-hai' ? 1 : 0);   // loài "đúng giờ" (chỉ ngày hoặc chỉ đêm) trước
      const air = (s) => (h < 35 && stance(s, view.camY) === 'fly' ? 1 : 0);   // chủ thể nên là con đứng được trên đất/cành
      const tiny = (s) => (lengthM(s, store.meta[aliasOf(s).model]) < 0.045 ? 1 : 0);   // con quá nhỏ (dế…) khó làm chủ thể
      here.sort((a, b) => air(a) - air(b) || tiny(a) - tiny(b) || own(a) - own(b) || ctr(a) - ctr(b));
      const perchUse = {}; let n = 0;
      for (const sp of here) { if (n >= cap) break; if (add(sp, view, perchUse, night)) n++; }
      empty = !creatures.length; return n;
    },
    // chủ thể chính (để máy quay đóng khung): { x, y (tâm thân), z, L, fly }
    hero() { const c = creatures.find((k) => k.hero); return c ? { x: c.agent.pos.x, y: c.agent.pos.y + c.lift, z: c.agent.pos.z, L: c.fan && camera.aspect < 1 ? c.L * 1.4 : c.L, fly: c.fly } : null; },
    update(dt, t, threats) {
      shadows.begin();
      for (const c of creatures) {
        const show = c.fan?.update(dt, c.agent);
        if (!c.still && !show) stepAgent(c.agent, dt, threats);
        if (c.fly) { c.agent.dir.y = Math.max(-0.35, Math.min(0.35, c.agent.dir.y)); c.agent.dir.normalize(); }
        placeAgent(c.obj, c.agent); c.obj.position.y += c.lift; if (!c.still) c.model?.update(dt, t);
        if (c.halo) c.halo.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.6 + c.agent.pos.x));
        if (!c.fly && !c.hang) shadows.add(c.agent.pos.x, c.agent.ground, c.agent.pos.z, c.L * 1.15, c.agent.ground > 0 ? Math.min(0.8, c.L * 0.6) : c.L * 0.7);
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
    get tris() { return used; }, get roost() { return roost; }, get empty() { return empty; }, count: () => creatures.length, names: () => creatures.map((c) => c.species.id), list: () => creatures
  };
  return api;
}
