// Đám chim/dơi/côn trùng trong cảnh: chọn loài đúng độ cao (cửa sổ ±30 m quanh máy), đúng giờ và khu; mỗi loài một làn xa-gần, bay theo kiểu `flight` (bt-paths).
// Có .glb thì dùng mô hình thật (một bản mỗi tệp), không thì khối mềm có đổ bóng (bt-fallback). Loài đi đàn: InstancedMesh chữ V hoặc đàn lỏng.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { basis } from '../../kham-pha/engine/fauna/kp-behavior.js';
import { makePath, vOffset, cloudOffset } from './bt-paths.js';
import { fallbackMesh, fallbackFlock, colorOf } from './bt-fallback.js';
import { range, wingM, displayLen, activeNow, modelId, FLOCKS, FLOCK_MODEL } from './bt-data.js';
import { keepClear, clampTop } from './bt-guard.js';
import { comp } from './bt-zones.js';

const WIN = 30, LANES = [-13, -10.5, -8, -5.5, -3, -0.5, 1.5, -12, -7];
const rnd = (a, b) => a + Math.random() * (b - a), wrap = (v, c, r) => ((((v - c + r) % (r * 2)) + r * 2) % (r * 2)) - r + c;
const _p = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qr = new THREE.Quaternion(), _s = new THREE.Vector3(), _d = new THREE.Vector3(),
  _X = new THREE.Vector3(1, 0, 0);
const SPEED = { 'bo-nhao': 3, luon: 2.3, 'lo-lung': 1.7, luot: 3 };
export const speedOf = (sp) => (sp.group === 'con-trung' ? 1.3 : sp.group === 'doi' ? 2 : SPEED[sp.flight] || 2.5);
export function createCrowd({ root, camera, quality, store, species }) {
  const geoCache = {}, birdGeo = (id) => (id in geoCache ? geoCache[id] : (geoCache[id] = store.flockGeo(id)));
  let list = [], used = 0, reserved = 0, empty = false, held = new Set();
  const budget = () => Math.max(20000, quality.maxTris * 0.9 - reserved) * Math.max(0.4, 1 - 0.15 * quality.degrade);
  const halfW = (z) => Math.tan((camera.fov * Math.PI) / 360) * Math.max(4, camera.position.z - z) * camera.aspect + 1;
  function clear() { for (const e of list) { root.remove(e.obj); if (!e.model) { e.obj.geometry?.dispose?.(); e.obj.material?.dispose?.();
    } } list = []; used = 0; }
  function make(sp, lane, a, taken) {
    const id = modelId(sp), fl = FLOCKS[sp.id], flight = fl?.f === 'v' ? 'transit' : sp.flight, e = { sp, a, lane, glb: false };
    e.path = makePath(flight, { z: lane, halfW, speed: speedOf(sp) * (fl?.f === 'v' ? 1.25 : 1), y: rnd(-2.2, 2.2) }); e.unit = displayLen(wingM(sp));
    const model = id && !taken.has(id) && !fl ? store.get(id) : null;
    if (fl) {
      const n = Math.max(2, Math.round((quality.mobile ? fl.n[0] : fl.n[1]) * Math.max(0.5, 1 - 0.12 * quality.degrade))), fid = fl.f === 'v' || sp.group === 'chim' ? id || FLOCK_MODEL : null, g = fid ? birdGeo(fid) : null;
      const useGlb = g && g.tris * n < 40000;
      e.flock = { n, f: fl.f, mesh: fallbackFlock(sp, n, useGlb ? { geometry: g.geometry, color: colorOf(sp) } : {}) }; e.obj = e.flock.mesh; used += n * (useGlb ? g.tris : 380);
    } else if (model && used + model.tris < budget()) { e.model = model; e.glb = true; e.obj = model.holder; taken.add(id); used += model.tris; }
    else { const g = sp.group === 'chim' ? birdGeo(FLOCK_MODEL) : null; e.obj = fallbackMesh(sp, g?.geometry); used += g ? g.tris : 320; }   // chim chưa có .glb: dùng hình chim thật, không dùng tấm phẳng
    root.add(e.obj); return e;
  }
  return {
    // h = độ cao mục tiêu (m); trả số loài đang hiện
    rebuild(h, night, allow, extraTris = 0, max = quality.mobile ? 6 : 10) {
      clear(); reserved = extraTris; const lo = h - WIN, hi = h + WIN, taken = new Set(held);
      const pool = species.filter((sp) => { const r = range(sp); return allow(sp) && activeNow(sp, night) && r.max >= lo && r.min <= hi; }).sort(() => Math.random() - 0.5);
      const pick = pool.slice(0, Math.max(2, Math.round(max * Math.max(0.5, 1 - 0.12 * quality.degrade)))).sort((a, b) => wingM(b) - wingM(a));
      pick.forEach((sp, i) => { const r = range(sp), a = rnd(Math.max(r.min, lo), Math.min(r.max, hi)); list.push(make(sp, LANES[i % LANES.length], a, taken)); });
      empty = list.length === 0; return list.length;
    },
    // dt, t = thời gian; h = độ cao đã hiện; fly = { anchor:{x,z} } khi chế độ bay (lặp thế giới quanh người bay)
    update(dt, t, h, anchor = null, threats = []) {
      for (const e of list) {
        const p = e.path; p.step(dt); e.obj.visible = p.visible; if (!p.visible) continue;
        _p.copy(p.pos); _p.y += comp(e.a - h);
        if (anchor) { _p.x = wrap(_p.x, anchor.x, 60); _p.z = wrap(_p.z, anchor.z, 50); }
        keepClear(_p, camera, anchor, e.flock ? e.obj.userData.unit * 3 : e.unit);
        e.world = e.world || new THREE.Vector3(); e.world.copy(_p);
        if (e.flock) {
          const F = e.flock, u = e.obj.userData.unit * 0.62;
          basis(p.dir, _p, 1, _m); _q.setFromRotationMatrix(_m);
          for (let i = 0; i < F.n; i++) {
            const o = F.f === 'v' ? vOffset(i, e.unit * 0.6) : cloudOffset(i, e.unit * 0.6, t); _d.set(o[0], o[1], o[2]).applyQuaternion(_q).add(_p); clampTop(_d, camera, e.unit);
            _s.set(u, u, u); _m.compose(_d, _q, _s); F.mesh.setMatrixAt(i, _m);
          }
          F.mesh.instanceMatrix.needsUpdate = true; continue;
        }
        basis(p.dir, _p, 1, _m); _q.setFromRotationMatrix(_m); _qr.setFromAxisAngle(_X, p.roll); _q.multiply(_qr);
        e.obj.position.copy(_p); e.obj.quaternion.copy(_q);
        if (e.model) { e.obj.scale.setScalar(e.unit); e.model.update(dt, t); }
      }
    },
    // loài nằm gần điểm chạm nhất trên màn hình (px), hoặc null
    pick(cx, cy) {
      let best = null, bd = 1e9;
      for (const e of list) {
        if (!e.obj.visible || !e.world) continue; _p.copy(e.world).project(camera);
        const sx = (_p.x * 0.5 + 0.5) * innerWidth, sy = (-_p.y * 0.5 + 0.5) * innerHeight, d = Math.hypot(sx - cx, sy - cy), r = Math.max(44, e.unit * 20);
        if (_p.z < 1 && d < r && d < bd) { bd = d; best = e.sp; }
      }
      return best;
    },
    hold: (ids) => { held = new Set(ids); },
    count: () => list.length, get empty() { return empty; }, get tris() { return used; }, clear
  };
}
