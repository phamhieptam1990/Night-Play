// Hệ Mặt Trời 3D: 28 thiên thể (hành tinh + vệ tinh + tiểu hành tinh + Mặt Trời), quỹ đạo vệt sáng, vành đai đá, chạm chọn (vùng chạm >=24px bán kính).
import * as THREE from 'three';
import { BODIES, SUN_SIZE } from './vt-bodies3d.js';
import * as PL from './vt-planet.js';
import { minorTexture, minorTexture2, rockGeometry } from './vt-minor.js';
import { makeOrbit, ORBIT_U } from './vt-orbits.js';
import { makeBelt } from './vt-belt.js';
import { applyRim } from './vt-rim.js';
import { createSun } from './vt-sun.js';
import { anglesAt } from './vt-ephem.js';

const TAU = Math.PI * 2, BUMPY = new Set(['europa', 'pluto', 'ganymede', 'callisto', 'enceladus', 'charon', 'eris', 'makemake']);
export function buildSystem(loaders) {
  const { loadTex, loadUrl } = loaders, group = new THREE.Group();
  const sun = createSun(SUN_SIZE); group.add(sun.group);
  const light = new THREE.PointLight(0xfff2e0, PL.SUN_I, 0, 0); const amb = new THREE.AmbientLight(0x424866, 0.8); group.add(light, amb);
  const byId = {}, bodies = [], orbitLines = [];
  const ear = { day: loadTex('earth'), normal: loadUrl('img/earth-normal.webp', 'data'), spec: loadUrl('img/earth-spec.webp', 'data'), lights: loadUrl('img/earth-lights.webp'), clouds: loadUrl('img/earth-clouds.webp', 'repeat') };
  const ready = [];
  BODIES.forEach(def => {
    const b = { ...def, holder: new THREE.Group(), pivot: new THREE.Group(), angle: 0 }; byId[b.id] = b; bodies.push(b);
    if (def.kind === 'sun') { b.holder = sun.group; b.hitR = def.size; return; }
    const tilt = new THREE.Group(); tilt.rotation.z = def.tilt * Math.PI / 180; b.holder.add(tilt); b.tilt = tilt;
    let mesh;
    if (def.rock) { mesh = new THREE.Mesh(rockGeometry(def.rock.seed, def.rock.k, def.rock.squash, def.rock.top, def.rock.duck), new THREE.MeshStandardMaterial({ color: def.rock.color, roughness: 1 })); mesh.scale.setScalar(def.size); if (def.rock.stretch) mesh.scale.x *= def.rock.stretch[0]; }
    else {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(def.size, 64, 48), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      const mt = new THREE.MeshStandardMaterial({ color: def.tint || 0xffffff, roughness: 0.92 });
      if (def.minor) { const t = minorTexture(def.minor) || minorTexture2(def.minor); mt.map = t; if (BUMPY.has(def.minor)) { mt.bumpMap = t; mt.bumpScale = 0.6; } }
      mesh.material = mt; if (def.stretch) mesh.scale.set(...def.stretch);
      if (def.tex && !def.earth) ready.push(loadTex(def.tex).then(t => {
        let m = mt; if (def.flow) m = PL.jupiterFlow(mt); mesh.material = m; m.map = t; if (def.bump) { m.bumpMap = t; m.bumpScale = def.bump; } if (def.tint) m.color.setHex(def.tint); if (def.ring && b.ringMesh) m = PL.ringShadowOnPlanet(m, b.ringMesh, def.tilt); mesh.material = m; m.needsUpdate = true; }));
    }
    b.mesh = mesh; tilt.add(mesh);
    if (def.earth) {
      Promise.all([ear.day, ear.normal, ear.spec, ear.lights, ear.clouds]).then(([day, normal, spec, lights, clouds]) => {
        mesh.material = PL.earthMaterial({ day, normal, spec, lights, clouds });
        const cl = new THREE.Mesh(new THREE.SphereGeometry(def.size * 1.01, 64, 48), PL.cloudMaterial(clouds)); tilt.add(cl); b.clouds = cl; b.cloudMap = clouds;
      }); ready.push(ear.day, ear.lights, ear.clouds);
    }
    const ak = def.atm === null ? null : def.earth ? 'trai-dat' : (def.atmKey || def.id);
    if (ak && PL.ATM[ak]) { b.atm = PL.atmosphere(def.size, PL.ATM[ak]); tilt.add(b.atm); }
    if (def.ring) { b.ringMesh = PL.makeRing(def.size * def.ring[0], def.size * def.ring[1], def.size, b.holder); tilt.add(b.ringMesh); }
    b.hitR = def.size * (def.ring ? def.ring[1] : Math.max(1, ...(def.stretch || def.rock?.stretch || [1])));
    if (def.parent) { b.pivot.add(b.holder); b.holder.position.x = def.orbitR; byId[def.parent].holder.add(b.pivot); b.angle = (bodies.length * 1.9) % TAU; }
    else { b.holder.position.x = def.dist; b.pivot.add(b.holder); group.add(b.pivot); b.angle = (bodies.length * 1.7) % TAU;
      if (def.kind === 'planet') { const o = makeOrbit(def.dist, def.id); group.add(o); orbitLines.push(o); b.orbit = o; } }
  });
  const belt = makeBelt(); group.add(belt);
  function applyAngles(d) { const a = anglesAt(d); bodies.forEach(b => { if (a[b.id] != null) b.angle = a[b.id]; if (b.pivot) b.pivot.rotation.y = b.angle; }); }
  applyAngles(new Date());
  const occluders = bodies.filter(b => b.kind !== 'sun').map(b => ({ b, pos: new THREE.Vector3(), r: b.size * (b.kind === 'asteroid' ? 1.1 : 1.0) }));
  let orbVis = 1, orbTarget = 1, mag = 1, magTarget = 1;
  const big = bodies.filter(b => b.kind === 'planet');
  // phóng nhẹ thân hành tinh ở góc tổng quan (dễ chọn); quỹ đạo và vệ tinh giữ nguyên khoảng cách
  function magnify(dt) {
    mag += (magTarget - mag) * Math.min(1, dt * 2.5);
    big.forEach(b => { b.tilt.scale.setScalar(mag); const r = b.ringMesh; if (r) r.material.uniforms.uR.value = b.size * mag; });
  }
  // vật liệu đổi khi ảnh nạp xong -> ghép ánh viền cho vật liệu mới
  const rim = b => { const m = b.mesh && b.mesh.material; if (m && m.isMeshStandardMaterial && !m.userData.rim && !b.rock) applyRim(m, b.id, b.size); };
  function update(dt, t, motion, camera, orbitScale = 1) {
    const k = motion ? 1 : 0, ko = k * orbitScale;
    bodies.forEach(b => {
      if (b.kind === 'sun') return;
      rim(b); b.angle += dt * ko * TAU / b.period; b.pivot.rotation.y = b.angle;
      if (b.mesh) b.mesh.rotation.y = b.lock ? b.angle : b.mesh.rotation.y + dt * k * b.spin;
      if (b.orbit) b.orbit.material.uniforms.uAng.value = ((b.angle % TAU) + TAU) % TAU;
      if (b.cloudMap) b.cloudMap.offset.x = (t * 0.0004) % 1;
      if (b.clouds) b.clouds.rotation.y = 0;
      if (b.ringMesh && b.mesh.material.userData.ringInv) { b.tilt.updateWorldMatrix(true, false); PL.updateRingInv(b.mesh.material, b.tilt); }
    });
    orbVis += (orbTarget - orbVis) * Math.min(1, dt * 3); orbitLines.forEach(o => { o.material.uniforms.uVis.value = orbVis; o.visible = orbVis > 0.01; });
    magnify(dt); belt.rotation.y += dt * k * 0.012; sun.update(t, dt);
    PL.updatePlanetUniforms(camera, t);
  }
  // chỉ giữ thiên thể liên quan (chính nó, mẹ, vệ tinh của nó, anh em); null = hiện hết. Phần tối được rọi nhẹ bằng ánh phản chiếu.
  function showOnly(id) {
    const f = id && byId[id]; bodies.forEach(b => { if (b.kind === 'sun') return;
      b.holder.visible = !f || b.id === id || b.id === f.parent || b.parent === id || (!!f.parent && b.parent === f.parent) || (!!b.parent && b.parent === f.parent); });
    if (f) bodies.forEach(b => { if (b.parent && !(b.id === id || b.parent === id || b.parent === f.parent || b.id === f.parent)) b.holder.visible = false; });
    amb.intensity = f ? (f.earth ? 0.35 : 1.5) : 0.8;
  }
  // hé lộ dần các hành tinh từ trong ra ngoài (k 0..1) trong mở màn: thang tỉ lệ 0 -> 1 theo khoảng cách tới Mặt Trời
  function reveal(k) {
    bodies.forEach(b => { if (b.kind === 'sun' || b.parent || b.id === 'trai-dat') return; const kk = Math.max(0, Math.min(1, (k * 1.9 - b.dist / 40) / 0.45)), v = kk * kk * (3 - 2 * kk);
      b.holder.scale.setScalar(Math.max(0.0001, v)); });
    belt.scale.setScalar(Math.max(0.0001, Math.min(1, k * 1.5 - 0.3))); }
  const worldPos = (id, out) => byId[id].holder.getWorldPosition(out);
  function pickAt(x, y, camera, w, h) { // chạm: ưu tiên thiên thể gần điểm chạm nhất, vùng chạm >= 26px
    const v = new THREE.Vector3(), cp = camera.position, f = 1 / Math.tan(camera.fov * Math.PI / 360); let best = null, bd = 1e9;
    bodies.forEach(b => {
      b.holder.getWorldPosition(v); const d = v.distanceTo(cp); v.project(camera); if (v.z > 1) return;
      const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h, rpx = Math.max(26, b.hitR * (b.kind === 'planet' ? mag : b.kind === 'sun' ? sun.disc : 1) / d * f * h * 0.5),
        dd = Math.hypot(sx - x, sy - y) / rpx;
      const score = dd + b.size * 0.001; if (dd <= 1 && score < bd) { bd = score; best = b.id; } });
    return best;
  }
  function occl() { occluders.forEach(o => o.b.holder.getWorldPosition(o.pos)); return occluders; }
  return { group, sun, bodies, byId, belt, update, worldPos, pickAt, occl, applyAngles, showOnly, reveal, ready: Promise.all(ready.map(p => p.catch(() => 0))),
    setMagnify: (v, now) => { magTarget = v; if (now) mag = v; }, get magnify() { return mag; }, orbitUniforms: ORBIT_U,
    setOrbits: v => { orbTarget = v ? 1 : 0; }, setBeltNear: n => { belt.userData.uNear.value = n; }, setBeltVisible: v => { belt.visible = v; } };
}
export { BODIES, SUN_SIZE };
