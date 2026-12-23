// Đám sinh vật trong cảnh: chọn loài có khoảng độ sâu giao với cửa sổ quanh máy quay, mỗi loài một làn xa-gần; đi/bò/bơi/bay ngang qua màn hình (hoá thạch đứng yên, xoay nhẹ như trưng bày).
// Có .glb thì dùng mô hình thật (một bản mỗi tệp), không thì khối mềm (ld-fallback). Chế độ tổ: loài của tổ nằm trong buồng cắt ngang (anchors).
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { fallbackMesh } from './ld-fallback.js';
import { displayLen, lenM, modelId } from './ld-data.js';
import { clampTop } from './ld-guard.js';

const WIN = 8,
  LANES = [-6, -3.5, -1, 1.2, -4.5, 0, -2.2],
  rnd = (a, b) => a + Math.random() * (b - a);
const SPEED = { worm: 0.28, crawl: 0.5, walk4: 0.65, hop: 0.7, burrow: 0.4, swim: 0.85, fly: 1.7, fossil: 0 };
const _p = new THREE.Vector3(),
  _e = new THREE.Vector3();
export function createCrowd({ root, camera, quality, store, species }) {
  let list = [],
    used = 0,
    reserved = 0,
    empty = false;
  const budget = () => Math.max(20000, quality.maxTris * 0.9 - reserved) * Math.max(0.4, 1 - 0.15 * quality.degrade);
  const halfW = (z) => Math.tan((camera.fov * Math.PI) / 360) * Math.max(4, camera.position.z - z) * camera.aspect;
  function clear() {
    for (const e of list) {
      root.remove(e.obj);
      if (!e.model) {
        e.obj.geometry?.dispose?.();
        e.obj.material?.dispose?.();
      }
    }
    list = [];
    used = 0;
  }
  function make(sp, i, n, y, taken, anchor) {
    const id = modelId(sp),
      z = anchor ? -4.6 : lenM(sp) > 3 ? -6 : LANES[i % LANES.length],
      hw = halfW(z),
      cap = anchor ? 1.5 : 9,
      unit = anchor ? Math.max(1.1, Math.min(cap, displayLen(lenM(sp)))) : Math.min(cap, displayLen(lenM(sp)));
    const e = {
      sp,
      z,
      y0: y,
      unit,
      hw,
      dir: Math.random() < 0.5 ? 1 : -1,
      speed: (SPEED[sp.move] ?? 0.5) * rnd(0.8, 1.2),
      ph: Math.random() * 6,
      face: 0,
      anchor,
      glb: false
    };
    e.x = anchor ? anchor.x : sp.fossil ? ((i + 0.5) / n - 0.5) * hw * 1.5 : rnd(-hw, hw);
    const model = id && !taken.has(id) ? store.get(id) : null;
    if (model && used + model.tris < budget()) {
      e.model = model;
      e.glb = true;
      e.obj = model.holder;
      taken.add(id);
      used += model.tris;
    } else {
      e.obj = fallbackMesh(sp);
      used += 600;
    }
    e.obj.scale.setScalar(e.glb ? unit : e.obj.userData.k * (unit / displayLen(lenM(sp))));
    e.obj.visible = true;
    root.add(e.obj);
    return e;
  }
  return {
    // y = toạ độ y máy quay; anchors = [{x,y}] buồng tổ (chỉ ở chế độ tổ); trả số loài đang hiện
    rebuild(y, allow, extraTris = 0, anchors = null, max = quality.mobile ? 5 : 8) {
      clear();
      reserved = extraTris;
      const taken = new Set(),
        lo = y - WIN,
        hi = y + WIN;
      const pool = species.filter((sp) => allow(sp) && sp._y[1] <= hi && sp._y[0] >= lo).sort(() => Math.random() - 0.5);
      const pick = pool.slice(0, Math.max(2, Math.round(max * Math.max(0.5, 1 - 0.12 * quality.degrade)))).sort((a, b) => lenM(b) - lenM(a));
      pick.forEach((sp, i) => {
        const anchor = anchors ? anchors[i % anchors.length] : null,
          top = Math.min(sp._y[0], y + 3.4),
          bot = Math.max(sp._y[1], y - 4.2),
          pt = Math.max(bot, Math.min(top, y));
        const yy = anchor ? anchor.y : sp.fossil ? sp._yMid : top >= bot ? rnd(bot, top) : pt;
        list.push(make(sp, i, pick.length, yy, taken, anchor));
      });
      empty = list.length === 0;
      return list.length;
    },
    update(dt, t, camY) {
      for (const e of list) {
        const sp = e.sp,
          fossil = sp.fossil;
        if (!e.anchor && !fossil) {
          e.x += e.dir * e.speed * dt;
          if (Math.abs(e.x) > e.hw + e.unit) {
            e.dir = -e.dir;
            e.x = Math.sign(e.x) * (e.hw + e.unit);
          }
        } else if (e.anchor) {
          e.x = e.anchor.x + Math.sin(t * 0.5 + e.ph) * 0.7;
          e.dir = Math.cos(t * 0.5 + e.ph) > 0 ? 1 : -1;
        }
        const bob =
          sp.move === 'fly'
            ? Math.sin(t * 0.9 + e.ph) * 0.6
            : sp.move === 'swim'
              ? Math.sin(t * 0.7 + e.ph) * 0.25
              : fossil
                ? Math.sin(t * 0.5 + e.ph) * 0.05
                : 0;
        _p.set(e.x, e.y0 + bob + (sp.move === 'fly' ? Math.sin(t * 0.37 + e.ph) * 0.8 : 0), e.z);
        clampTop(_p, camera, e.unit);
        const goal = fossil ? Math.sin(t * 0.4 + e.ph) * 0.55 : e.dir > 0 ? 0 : Math.PI;
        e.face += (goal - e.face) * Math.min(1, dt * 4);
        e.obj.position.copy(_p);
        e.obj.rotation.y = e.face;
        if (sp.move === 'swim' || sp.move === 'fly') e.obj.rotation.z = Math.sin(t * 1.1 + e.ph) * 0.08;
        e.world = e.world || new THREE.Vector3();
        e.world.copy(_p);
        if (e.model) e.model.update(dt, t);
      }
    },
    // vị trí đầu con vật trên màn hình (px), dùng cho mắt phản sáng
    eyeScreens() {
      const out = [];
      for (const e of list) {
        if (!e.sp.eyes || !e.world) continue;
        _e.copy(e.world);
        _e.x += (e.dir > 0 ? 1 : -1) * e.unit * 0.38;
        _e.y += e.unit * 0.06;
        _e.project(camera);
        if (_e.z < 1)
          out.push({ id: e.sp.id, x: (_e.x * 0.5 + 0.5) * innerWidth, y: (-_e.y * 0.5 + 0.5) * innerHeight, r: Math.max(4, e.unit * 6), dir: e.dir });
      }
      return out;
    },
    // loài gần điểm chạm nhất (px); gate(sx, sy) = có được đèn pin rọi tới không
    pick(cx, cy, gate = () => true) {
      let best = null,
        bd = 1e9;
      for (const e of list) {
        if (!e.world) continue;
        _p.copy(e.world).project(camera);
        const sx = (_p.x * 0.5 + 0.5) * innerWidth,
          sy = (-_p.y * 0.5 + 0.5) * innerHeight,
          d = Math.hypot(sx - cx, sy - cy),
          r = Math.max(48, e.unit * 24);
        if (_p.z < 1 && d < r && d < bd && gate(sx, sy)) {
          bd = d;
          best = e.sp;
        }
      }
      return best;
    },
    positions() {
      const o = {};
      for (const e of list)
        if (e.world) {
          _p.copy(e.world).project(camera);
          o[e.sp.id] = { x: (_p.x * 0.5 + 0.5) * innerWidth, y: (-_p.y * 0.5 + 0.5) * innerHeight };
        }
      return o;
    },
    count: () => list.length,
    get empty() {
      return empty;
    },
    get tris() {
      return used;
    },
    clear
  };
}
