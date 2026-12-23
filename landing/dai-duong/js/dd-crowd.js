// Đám sinh vật trong cảnh: chọn loài đúng tầng (inDepth), mô hình .glb thật nếu đã nạp (kích thước theo chiều dài thật), không có thì low-poly;
// đàn cá instanced; cảnh rạn ở vùng sáng; hạ số lượng theo ngân sách tam giác (quality.maxTris) và theo số lần tự hạ bậc.
import { makeMesh } from '../../kham-pha/engine/fauna/kp-motion.js';
import { makeSchool } from '../../kham-pha/engine/fauna/kp-boids.js';
import { makeAgent, stepAgent, placeAgent } from '../../kham-pha/engine/fauna/kp-behavior.js';
import { inDepth, depthRange } from '../../kham-pha/engine/fauna/kp-species.js';
import { aliasOf, isBlueWhale, lengthM, displayLen } from './dd-alias.js';
import { glowFactor } from './dd-light.js';
import { slotBounds, laneBounds, makePasser, view, PASS_M } from './dd-lanes.js';
import { softFish, softFishGeo, softFishMaterial, FALLBACK_TRIS } from './dd-fallback.js';

const GROUND = -3.6, LOWPOLY_TRIS = FALLBACK_TRIS;
const hue = (id) => { let n = 0; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 360; return n; };
export function createCrowd({ THREE, scene, camera, quality, store, species, bounds, glowTex }) {
  let creatures = [], schools = [], decor = [], depth = 12, used = 0;
  const geoCache = {}, colorOf = (sp, l) => (sp.color ? new THREE.Color(sp.color) : new THREE.Color().setHSL(hue(sp.id) / 360, 0.42, l));
  const budget = () => quality.maxTris * 0.8 * Math.max(0.35, 1 - 0.15 * quality.degrade);
  function clear() {
    for (const c of creatures) { scene.remove(c.obj); c.halo?.removeFromParent(); if (!c.model) c.obj.material.dispose(); else c.model.holder.removeFromParent(); }
    for (const s of schools) { scene.remove(s.mesh); s.mesh.material.dispose(); }
    for (const d of decor) d.holder.removeFromParent();
    creatures = []; schools = []; decor = []; used = 0;
  }
  function schoolGeo(id) {
    if (id in geoCache) return geoCache[id];
    geoCache[id] = null; store.schoolGeo(id).then((g) => { geoCache[id] = g || false; api.rebuild(depth); });
    return null;
  }
  // đàn: ở gần rạn (cá rạn) hoặc giữa nước ở làn xa; nhỏ đúng tỉ lệ (≈ 0,6 đơn vị), z ≤ -3 nên không bao giờ sát camera
  function addSchool(sp, share, deep) {
    const a = sp ? aliasOf(sp) : { model: 'ca-he' }, reef = a.model === 'ca-he', g = reef ? schoolGeo(a.model) : null, col = sp ? colorOf(sp, 0.6) : new THREE.Color(0xffa23a);
    const v = view(camera, -4), cx = reef ? Math.min(v.x * 0.3, 3) : 0, hw = Math.min(4.2, v.x * 0.7), sb = reef ? { min: [cx - hw, GROUND + 0.4, -6.4], max: [cx + hw, GROUND + 4.4, -3.4] }
      : { min: [-v.x * 0.8, v.y0 * 0.6, -8], max: [v.x * 0.8, v.y1 * 0.5, -4.5] };
    let n = Math.min(quality.fish, reef ? 16 : 40), geo = null, scale = reef ? 0.22 : 0.3, per = 190;
    if (g && g.tris * 8 <= share) { n = Math.min(n, quality.mobile ? 10 : 16, Math.floor(share / g.tris)); geo = g; per = g.tris; scale = 0.15; }   // cá hề glb thật: ít hơn + nhỏ hơn cá phẳng cho vừa ngân sách
    const sc = makeSchool('school', { count: n, bounds: sb, scale, colors: geo ? [0xffffff, 0xffe9d0, 0xfff3e0] : [col.getHex()], speed: 1.3, sep: reef ? 2.2 : 0.35, sepK: reef ? 1.6 : 0.5, coh: reef ? 0.05 : 0.6, geometry: geo?.geometry || softFishGeo(true), map: geo?.map });
    if (!geo) { sc.mesh.material.vertexColors = true; sc.mesh.material.flatShading = false; sc.mesh.material.needsUpdate = true; sc.mesh.material.emissive.copy(col); sc.mesh.material.emissiveIntensity = deep ? 0.5 : 0.18; }
    else { sc.mesh.material.emissive.set(0xffffff); sc.mesh.material.emissiveMap = geo.map; sc.mesh.material.emissiveIntensity = deep ? 0.5 : 0.08; }
    sc.species = sp || null; sc.tris = n * per; used += sc.tris; scene.add(sc.mesh); schools.push(sc);
  }
  // lane: số thứ tự làn (nhỏ = gần hơn). Vật lớn ≥ PASS_M mét bơi ngang theo lượt (dd-lanes), vật nhỏ lang thang trong làn hẹp riêng.
  function addCreature(sp, deep, taken, lane, slot) {
    const al = aliasOf(sp), model = al.model && !taken.has(al.model) ? store.get(al.model) : null, flat = ['walk4', 'crawl', 'hop'].includes(sp.move);
    const real = lengthM(sp, store.meta[al.model]), L = displayLen(real) * (depth > 400 ? 1.8 : 1),   // tối + thưa: phóng đều mọi loài để thấy rõ (vẫn đúng thứ tự lớn bé)
       tris = model ? model.tris : LOWPOLY_TRIS;
    if (used + tris > budget()) return false;
    const col = colorOf(sp, 0.62), soft = !model && !flat && sp.move !== 'fly'; let obj, halo = null;
    if (model) { taken.add(al.model); obj = model.holder; scene.add(obj); model.setGlow(deep ? glowFactor(depth) * (sp.bioluminescent ? 0.9 : 0.4) : 0); }
    else if (soft) { obj = softFish(col.getHex(), col.clone().multiplyScalar(deep ? 0.5 : 0.2).getHex(), Math.random() * 6); scene.add(obj); }
    else { obj = makeMesh(sp.move, { color: col.getHex(), phase: Math.random() * 6, emissive: col.clone().multiplyScalar(deep ? 0.55 : 0.22).getHex() }); scene.add(obj); }
    // quầng phát quang: loài phát quang có glb hoặc không; loài dự phòng ở vùng tối cũng có quầng nhẹ để không bị đen kịt
    if (deep && glowTex && (sp.bioluminescent || !model)) { halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col.clone().lerp(new THREE.Color(0x66ffee), 0.45), transparent: true,
      opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar((model ? 1 : 2.6) * (model ? 0.9 : 1)); halo.position.set(model ? 0.5 : 0, 0.05, 0); halo.userData.soft = !model; obj.add(halo); }
    const sc = model ? L : L / 2, big = real >= PASS_M && !flat;
    const a = big ? makePasser(camera, lane, sc, Math.min(1.6, 0.8 + L * 0.12)) : makeAgent(sp.move, slotBounds(camera, slot.k, slot.n, sc, GROUND, depth < 450 ? 0.5 : 1), { speed: Math.min(1.4, 0.5 + L * 0.12), scale: sc, fleeR: 3, ground: GROUND });
    if (!big) a.scale = sc;
    if (big) { a.scale = sc; obj.visible = false; }
    if (flat) a.pos.y = GROUND;
    used += tris; creatures.push({ obj, agent: a, species: sp, model, halo, L, big }); return true;
  }
  const lanes = (i) => laneBounds(camera, i, GROUND);
  // sứa trôi trang trí (sua.glb không gắn loài nào) ở vùng chạng vạng: không chạm được
  function addJelly(taken, slot) {
    const model = !taken.has('sua') && store.get('sua'); if (!model || used + model.tris > budget()) return;
    taken.add('sua'); scene.add(model.holder); model.setGlow(0.25);
    const a = makeAgent('swim', slotBounds(camera, slot.k, slot.n, 1.1, GROUND), { speed: 0.25, scale: 1.1, fleeR: 2, ground: GROUND });
    used += model.tris; creatures.push({ obj: model.holder, agent: a, species: { id: '' }, model, halo: null, L: 1.1, decor: true });
  }
  function addDecor() {
    const list = quality.mobile ? ['san-ho'] : ['san-ho', 'hai-quy'], spots = [[0.55, 4.6, -4], [-0.45, 3.2, -3]];
    list.forEach((id, i) => {
      const m = store.get(id); if (!m || used + m.tris > budget() * 0.45) return;
      const [fx, s, z] = spots[i], y = GROUND + (s * m.size.y) / 2 - 0.3 + (id === 'hai-quy' ? 0.3 : 0);
      m.holder.scale.setScalar(s); m.holder.position.set(bounds.max[0] * fx, y, z); m.holder.rotation.set(0, i * 1.4, 0); scene.add(m.holder);
      used += m.tris; decor.push(m);
    });
  }
  const api = {
    rebuild(d) {
      depth = d; clear();
      const deep = d > 1000, here = species.filter((s) => inDepth(s, d) && !isBlueWhale(s));
      if (d < 200) addDecor();
      const len = (s) => lengthM(s, store.meta[aliasOf(s).model]), isSchool = (s) => (s.move === 'school' && len(s) < 1) || aliasOf(s).model === 'ca-he';
      const sch = here.filter(isSchool).slice(0, 2), taken = new Set();
      for (const sp of sch) addSchool(sp, (budget() * 0.35) / sch.length, deep);
      if (!sch.length && d < 150) addSchool(null, budget() * 0.3, false);      // đàn cá rạn trang trí (không phải một loài cụ thể)
      const rank = (s) => (store.get(aliasOf(s).model) ? 0 : 1), width = (s) => { const r = depthRange(s); return r.max - r.min; };
      const others = here.filter((s) => !isSchool(s) && s.group !== 'tao').sort((a, b) => rank(a) - rank(b) || width(a) - width(b));
      const jelly = d >= 120 && d <= 1100 && !!store.get('sua');
      // chọn ≤ cap loài (ưu tiên có glb), rồi xếp làn: nhỏ gần hơn, lớn xa hơn; loài lớn bơi qua lần lượt
      const cap = quality.mobile ? 4 : 6, pickd = []; for (const sp of others) { if (pickd.length >= cap) break; if (used + (store.get(aliasOf(sp).model)?.tris || LOWPOLY_TRIS) <= budget()) pickd.push(sp); }
      pickd.sort((x, y) => lengthM(x, store.meta[aliasOf(x).model]) - lengthM(y, store.meta[aliasOf(y).model]));
      const nBig = (s) => lengthM(s, store.meta[aliasOf(s).model]) >= PASS_M && !['walk4', 'crawl', 'hop'].includes(s.move), small = pickd.filter((s) => !nBig(s)).length + (jelly ? 1 : 0); let k = 0;
      pickd.forEach((sp, i) => addCreature(sp, deep, taken, i, { k: nBig(sp) ? 0 : k++, n: small }));
      if (jelly) addJelly(taken, { k: small - 1, n: small }); api.setGlow(d);
    },
    setGlow(d) {
      depth = d; const k = glowFactor(d);
      for (const c of creatures) { c.model?.setGlow(k * (c.species.bioluminescent ? 0.9 : 0.4)); if (!c.model && c.obj.material?.userData.rim) c.obj.material.userData.rim.value = 0.5 + k * 1.1; if (c.halo) c.halo.material.opacity = (c.halo.userData.soft ? 0.12 : 0.15) + k * (c.halo.userData.soft ? 0.5 : 0.7); }
    },
    update(dt, t, threats, hold) {
      const passing = creatures.some((c) => c.big && c.agent.on);
      for (const c of creatures) {
        if (c.big) { const was = c.agent.on, on = c.agent.step(dt, !hold && !passing); c.obj.visible = on; if (!on) { c.model?.update(0, t); continue; } if (!was) c.model?.update(0, t); }
        else { stepAgent(c.agent, dt, threats); if (!c.agent.flat) { c.agent.dir.y = Math.max(-0.3, Math.min(0.3, c.agent.dir.y)); c.agent.dir.normalize(); } }
        placeAgent(c.obj, c.agent); c.model?.update(dt, t);
      }
      for (const s of schools) s.update(dt, threats);
    },
    // sinh vật gần ngón tay nhất (bán kính ≥ 48 px, lớn hơn với vật to)
    pick(cx, cy) {
      let best = null, bd = 48; const q = new THREE.Vector3();
      const px = (L, z) => (L * 0.5 * innerHeight) / (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.max(4, camera.position.z - z));
      const test = (pos, sp, r) => { q.copy(pos).project(camera); const d = Math.hypot((q.x * 0.5 + 0.5) * innerWidth - cx, (-q.y * 0.5 + 0.5) * innerHeight - cy) - r; if (d < bd) { bd = d;
        best = sp; } };
      for (const c of creatures) if (!c.decor && c.obj.visible) test(c.agent.pos, c.species, px(c.L, c.agent.pos.z) * 0.6);
      for (const s of schools) if (s.species) for (const p of s.pos) test(p, s.species, 0);
      return best;
    },
    get tris() { return used; }, count: () => creatures.length + schools.length
  };
  return api;
}
