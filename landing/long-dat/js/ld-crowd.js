// Con vật trong hang: MỘT chủ thể đứng/bò/bơi/bay ở giữa (cộng tối đa một con phụ ở xa). Chỉ loài có mô hình đạt mới vào cảnh; không có thì dùng ảnh thật ở thẻ.
// Hoá thạch nằm nổi khối trong vách đá. Chế độ tổ: chủ thể nằm trong buồng cắt ngang.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { displayLen, lenM, modelId } from './ld-data.js';
import { wallZ, WL } from './env/shape.js';
import { LIVE, PHOTO_ONLY, FOSSIL, ORDER } from './ld-cast.js';
import { dressFish, fishTime } from './ld-fish.js';
import { dotTexture } from './env/era-kit.js';

// số cố định theo loài: dựng lại cảnh (đổi cỡ màn) không làm con vật nhảy chỗ
const seed = (id) => [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
const WIN = 8, _p = new THREE.Vector3();
export function createCrowd({ root, camera, quality, store, species, env }) {
  let list = [], used = 0, empty = false, focus = null;
  const inScene = (sp) => !PHOTO_ONLY.has(sp.id) && (sp.fossil ? sp.id in FOSSIL : store.has(LIVE[sp.id] || modelId(sp)));
  let shade = null;
  // bóng tiếp đất: con đi/bò không lơ lửng
  function makeShadow() {
    shade ||= { geo: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat: new THREE.MeshBasicMaterial({ map: dotTexture(THREE), color: 0x000000, transparent: true, opacity: 0.6,
      depthWrite: false }) };
    return new THREE.Mesh(shade.geo, shade.mat);
  }
  // kích thước thật (đỉnh đã biến đổi) ở tỉ lệ 1: đáy để đặt chân chạm đất
  function measure(model) {
    if (model.box) return model.box;
    const h = model.holder;
    h.position.set(0, 0, 0);
    h.rotation.set(0, 0, 0);
    h.scale.setScalar(1);
    h.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(h, true);
    return (model.box = { foot: -b.min.y, h: b.max.y - b.min.y, mid: (b.max.y + b.min.y) / 2, L: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) });
  }
  function clear() {
    for (const e of list) root.remove(e.obj, ...[e.bed, e.shadow].filter(Boolean));
    list = [];
    used = 0;
  }
  // tảng đá nền quanh hoá thạch: đĩa gồ ghề tối hơn vách để bộ xương nổi lên
  let bedGeo = null;
  function makeBed() {
    if (!bedGeo) {
      bedGeo = new THREE.IcosahedronGeometry(1, 3);
      const p = bedGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = 1 + (Math.sin(p.getX(i) * 5.3) * Math.sin(p.getY(i) * 4.1 + 1) + Math.sin(p.getX(i) * 11 + p.getY(i) * 9) * 0.4) * 0.09;
        p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * 0.16 * k);
      }
      bedGeo.computeVertexNormals();
    }
    const a = env?.assets.tang;
    return new THREE.Mesh(bedGeo, new THREE.MeshStandardMaterial({ map: a?.map, normalMap: a?.nor, color: 0xd8c4ac, roughness: 1 }));
  }
  function make(sp, y, anchor, secondary) {
    const id = sp.fossil ? modelId(sp) : LIVE[sp.id] || modelId(sp), model = store.get(id);
    if (!model) return null;
    const unit = sp.fossil ? FOSSIL[sp.id].size : anchor ? Math.min(1.8, Math.max(1.3, displayLen(lenM(sp)))) : displayLen(lenM(sp)) * (sp.move === 'fly' ? 1.4 : 1);
    const e = { sp, model, obj: model.holder, unit, y0: y, anchor, ph: seed(sp.id) % 6, dir: seed(sp.id) % 2 ? 1 : -1, x: 0, z: -2.6 };
    const box = measure(model);
    e.h = box.h * unit;
    e.foot = box.foot * unit;
    e.fish = sp.id === 'ca-hang-nam';
    if (e.fish) dressFish(model);
    if (anchor && !model.lit) {
      model.lit = true;
      model.setGlow(0.35);
    }
    if (sp.move === 'fly' && !model.lit) {
      // dơi nâu sẫm trên nền tối: phát sáng rất nhẹ theo chính màu da để đọc được dáng
      model.lit = true;
      model.setGlow(0.22);
    }
    if (sp.fossil) {
      e.z = wallZ(0, y) + 0.55;
      e.bed = makeBed();
      const w = Math.max(model.size.x, model.size.z) * unit;
      e.bed.scale.set(w * 0.6, Math.max(e.h * 0.68, w * 0.36), w * 0.6);
      e.bed.position.set(0, y, e.z - w * 0.1 - 0.15);
      root.add(e.bed);
      if (!model.stone) {
        model.stone = true;
        model.holder.traverse((o) => {
          if (o.isMesh) for (const m of [].concat(o.material)) {
            // bản quét/bộ xương màu gần đen thì bỏ ảnh, tô thẳng màu xương trong đá
            if (FOSSIL[sp.id].bone) {
              m.map = null;
              m.color?.set(FOSSIL[sp.id].tint);
              m.needsUpdate = true;
            } else m.color?.multiply(new THREE.Color(FOSSIL[sp.id].tint));
            if ('roughness' in m) m.roughness = 0.85;
            if ('metalness' in m) m.metalness = 0;
          }
        });
      }
    } else if (anchor) {
      e.z = anchor.z;
      e.x = anchor.x;
    } else if (secondary) {
      e.z = -4.4;
      e.x = (seed(sp.id) % 2 ? -1 : 1) * 3.1;
    }
    e.cx = e.x;
    if (!sp.fossil && sp.move !== 'fly' && sp.move !== 'swim' && !anchor) {
      e.shadow = makeShadow();
      e.shadow.scale.set(unit * box.L * 1.15, 1, unit * box.L * 0.55);
      root.add(e.shadow);
    }
    used += model.tris;
    e.obj.scale.setScalar(unit);
    e.obj.rotation.set(0, 0, 0);
    e.obj.visible = true;
    root.add(e.obj);
    return e;
  }
  // chỗ đứng theo kiểu chuyển động
  function baseY(sp, camY, secondary) {
    if (sp.fossil) return sp._yMid - 0.7;
    if (sp.move === 'fly') return (env ? env.ledgeNear(camY) : camY - 2) + (secondary ? 3.6 : 2.2);
    // bơi lơ lửng giữa làn nước, không nằm đáy
    if (sp.move === 'swim') return Math.max(Math.min(camY - 0.6, WL - 1.3), env ? env.ledgeNear(camY) + 2.1 : -1e9) - (secondary ? 1.2 : 0);
    return env ? env.ledgeNear(camY) : camY - 2;
  }
  return {
    inScene,
    setFocus(id) {
      focus = id;
    },
    // y = toạ độ y máy quay; anchors = [{x,y,z}] buồng tổ; trả số loài CÓ trong tầm (kể cả loài chỉ xem ảnh)
    rebuild(y, allow, extraTris = 0, anchors = null) {
      clear();
      used = 0;
      const lo = y - WIN, hi = y + WIN;
      const near = species.filter((sp) => allow(sp) && sp._y[1] <= hi && sp._y[0] >= lo);
      let pool = near.filter(inScene);
      // điểm khoảng cách: loài được chọn trước, rồi loài có khoảng sâu bao máy quay
      const score = (sp) => {
        if (sp.id === focus) return -100;
        if (sp.fossil) return Math.abs(sp._yMid - y) * 4 + (ORDER[sp.id] ?? 9) * 0.1;
        return Math.max(0, sp._y[1] - y, y - sp._y[0]) * 4 + (ORDER[sp.id] ?? 9);
      };
      pool.sort((a, b) => score(a) - score(b));
      // đang đứng ở loài được chọn mà loài đó không có mô hình đạt: để trống cảnh, không đưa con khác vào thay
      const wanted = near.find((sp) => sp.id === focus);
      if (!wanted) focus = null;
      else if (!inScene(wanted) && !anchors) pool = [];
      if (anchors) pool = pool.filter((sp) => sp.nest);
      const max = quality.mobile || quality.degrade > 1 || anchors || pool[0]?.fossil ? 1 : 2;
      pool.slice(0, max).forEach((sp, i) => {
        const anchor = anchors ? [...anchors].sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0] : null;
        const e = make(sp, anchor ? anchor.y : baseY(sp, y, i > 0), anchor, i > 0);
        if (e) list.push(e);
      });
      empty = near.length === 0;
      return near.length;
    },
    update(dt, t, still) {
      const k = still ? 0 : 1;
      for (const e of list) {
        const sp = e.sp, o = e.obj;
        let x = e.cx, y = e.y0, rot = e.dir > 0 ? -0.35 : Math.PI + 0.35, rz = 0;
        if (sp.fossil) {
          rot = FOSSIL[sp.id].yaw;
          rz = FOSSIL[sp.id].roll || 0;
        } else if (sp.move === 'fly') {
          const a = t * 0.55 * k + e.ph;
          x = e.cx + Math.sin(a) * (camera.aspect < 1 ? 0.25 : 1.8) * k;
          y += Math.sin(a * 2) * 0.35 * k;
          // bay chếch về phía máy để thấy rõ đôi cánh dang
          rot = -Math.PI / 2 + Math.cos(a) * 0.7;
          rz = Math.cos(a) * 0.15;
        } else {
          const a = t * (e.anchor ? 0.25 : 0.16) * k + e.ph, turn = Math.cos(a);
          x = e.cx + Math.sin(a) * (e.anchor ? 0.45 : Math.min(1.1, e.unit * 0.3));
          // cá quay đầu nhanh để gần như luôn thấy mặt bên
          const face = Math.max(-1, Math.min(1, turn * (sp.move === 'swim' ? 14 : 4)));
          rot = -Math.PI / 2 + face * (Math.PI / 2 - 0.4);
          if (sp.move === 'swim') {
            y += Math.sin(t * 0.7 + e.ph) * 0.22 * k;
            rz = Math.cos(t * 0.7 + e.ph) * 0.08;
          } else y += e.foot - e.h * 0.02;
        }
        o.position.set(x, y, e.z);
        o.rotation.set(0, rot, 0);
        // đang bay đi tầng khác: con vật ngoài khung thì ẩn (mô hình không tự loại theo khung nhìn)
        const seen = Math.abs(y - camera.position.y) < 11;
        o.visible = seen;
        if (e.bed) e.bed.visible = seen;
        if (e.shadow) e.shadow.visible = seen;
        if (rz) o.rotateZ(rz);
        e.world = e.world || new THREE.Vector3();
        e.world.copy(o.position);
        if (e.shadow) {
          e.shadow.position.set(o.position.x, e.y0 + 0.02, o.position.z);
          e.shadow.rotation.y = rot;
        }
        if (e.fish) fishTime.value = t * k;
        if (!sp.fossil && k) e.model.update(dt, t);
      }
    },
    hero() {
      const e = list[0];
      if (!e) return null;
      return { x: e.cx, y: e.sp.fossil || e.sp.move === 'fly' || e.sp.move === 'swim' ? e.y0 : e.y0 + e.h * 0.5, z: e.z, L: e.unit, h: e.h, sp: e.sp, world: e.world, fly: e.sp.move === 'fly' };
    },
    // loài gần điểm chạm nhất (px)
    pick(cx, cy) {
      let best = null, bd = 1e9;
      for (const e of list) {
        if (!e.world) continue;
        _p.copy(e.world).project(camera);
        const sx = (_p.x * 0.5 + 0.5) * innerWidth, sy = (-_p.y * 0.5 + 0.5) * innerHeight, d = Math.hypot(sx - cx, sy - cy);
        const r = Math.max(56, ((e.unit * 0.55) / ((camera.position.z - e.z) * Math.tan((camera.fov * Math.PI) / 360))) * innerHeight * 0.5);
        if (_p.z < 1 && d < r && d < bd) {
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
