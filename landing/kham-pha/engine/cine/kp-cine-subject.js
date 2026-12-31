// Chủ thể phim: bản mô hình RIÊNG của loài (không đụng holder của đám sinh vật), đúng chiều dài thật (m), mũi +x, kèm điểm mẫu trên thân để lấy khung.
// opts (của thế giới): { base: thư mục .glb, idOf(sp, plan) → id mô hình, lengthOf(sp, store, plan) → mét, deform?(THREE, model, kind, uni),
//   custom?(sp, plan) → { length (m), make(THREE) → model } cho chủ thể dựng bằng mã (đàn đom đóm…),
//   prepare?(gltf, id tệp) chỉnh clip trước khi phát, dress?(THREE, model, sp), extend?(THREE, subject, sp, plan) → subject, react?(THREE, { parts, box, len }) → đích phản ứng, scaleRef?: { model, length, rot, place(len, box) → [x, y, z] } }
import { loadGLB, dropGLB, makeModel } from '../fauna/kp-gltf.js';
import { BufferAttribute } from '../lib/three.module.min.js';

let seq = 0;

async function one(base, meta, plan, prepare) {
  const url = base + meta.file + '?cine=' + (++seq), gltf = await loadGLB(url);
  dropGLB(url);
  prepare?.(gltf, meta.file.replace('.glb', ''));
  const model = makeModel(gltf, { forward: meta.forward, clip: plan.clip, speed: plan.speed ?? (meta.speciesId === 'ca-voi-xanh' ? 0.6 : 0.85) });
  model.url = url; model.gltf = gltf; return model;
}
// điểm mẫu trên bề mặt (đã qua xương/clip) trong hệ toạ độ của root
function sample(THREE, root, limit = 1500) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), v = new THREE.Vector3(), out = [], meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const total = meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0), step = Math.max(1, Math.floor(total / limit));
  for (const m of meshes) {
    m.skeleton?.update();
    for (let i = 0; i < m.geometry.attributes.position.count; i += step) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).applyMatrix4(inv); out.push(v.x, v.y, v.z); }
  }
  return new Float32Array(out);
}
function bounds(pts) {
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (let i = 0; i < pts.length; i++) { const k = i % 3; if (pts[i] < min[k]) min[k] = pts[i]; if (pts[i] > max[k]) max[k] = pts[i]; }
  return { min, max };
}
// dựng một con: nhóm xoay dáng (plan.rot/pitch) → co về đúng chiều dài thật → đưa tâm về gốc
function fitOne(THREE, model, plan, len) {
  const body = new THREE.Group(), fx = new THREE.Group(), pose = new THREE.Group();   // fx: độ lệch khi phản ứng
  if (plan.pitch) pose.rotation.z = plan.pitch;
  if (plan.rot) pose.rotation.set(...plan.rot);
  pose.add(model.holder); body.add(fx); fx.add(pose); model.update(0, 0);
  let pts = sample(THREE, body), b = bounds(pts);
  const k = len / Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2], 1e-9);
  pose.scale.setScalar(k); pose.position.set(-(b.min[0] + b.max[0]) / 2 * k, -(b.min[1] + b.max[1]) / 2 * k, -(b.min[2] + b.max[2]) / 2 * k);
  pts = sample(THREE, body);
  return { body, fx, pts };
}
// pháp tuyến trơn: cộng pháp tuyến các mặt theo vị trí đỉnh (dùng được cả với thuộc tính lượng tử hoá/đan xen)
function smoothNormals(g) {
  const pos = g.attributes.position, idx = g.index, n = idx ? idx.count : pos.count, sum = new Map(), keys = [];
  for (let i = 0; i < pos.count; i++) { keys[i] = pos.getX(i).toFixed(4) + ',' + pos.getY(i).toFixed(4) + ',' + pos.getZ(i).toFixed(4); if (!sum.has(keys[i])) sum.set(keys[i], [0, 0, 0]); }
  for (let f = 0; f < n; f += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => (idx ? idx.getX(f + k) : f + k));
    const ux = pos.getX(b) - pos.getX(a), uy = pos.getY(b) - pos.getY(a), uz = pos.getZ(b) - pos.getZ(a);
    const vx = pos.getX(c) - pos.getX(a), vy = pos.getY(c) - pos.getY(a), vz = pos.getZ(c) - pos.getZ(a);
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const i of [a, b, c]) { const s = sum.get(keys[i]); s[0] += nx; s[1] += ny; s[2] += nz; }
  }
  const out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const [x, y, z] = sum.get(keys[i]), l = Math.hypot(x, y, z) || 1; out.set([x / l, y / l, z / l], i * 3); }
  g.setAttribute('normal', new BufferAttribute(out, 3));
}
// chỉnh chất liệu riêng cho phim: nhuộm màu, bớt bóng nhựa, làm mịn mặt phẳng cạnh của lưới ít tam giác
function retouch(THREE, model, { tint, rough, smooth }) {
  model.holder.traverse((o) => {
    if (!o.isMesh) return;
    if (smooth) smoothNormals(o.geometry);
    for (const m of [].concat(o.material)) {
      if (tint) { m.color.r *= tint[0]; m.color.g *= tint[1]; m.color.b *= tint[2]; m.metalness = 0; }
      if (rough != null) { m.roughness = rough; m.metalness = 0; }
      if (smooth) { m.flatShading = false; m.needsUpdate = true; }
    }
  });
}

// không có react của thế giới: chủ thể vẫn đủ giao diện (boost, base) cho update/glow
const still = () => ({ boost: 1, base: 0 });

export async function loadSubject(THREE, store, sp, plan, { mobile }, opts) {
  const own = opts.custom?.(sp, plan), id = own ? sp.id : opts.idOf(sp, plan), meta = own ? { speciesId: sp.id, custom: true } : id && store.meta[id];
  if (!meta) return null;
  const len = (own ? own.length : opts.lengthOf(sp, store, meta)) * (plan.len || 1), root = new THREE.Group(), parts = [], uni = { uT: { value: 0 } };
  const add = async () => {
    const model = own ? own.make(THREE) : await one(opts.base, meta, plan, opts.prepare);
    retouch(THREE, model, plan);
    if (!model.animated) opts.deform?.(THREE, model, plan.wave, uni);
    // chất da theo loài như cảnh chung (gắn SAU khi uốn thân vì nhân bản vật liệu làm hỏng thông số)
    opts.dress?.(THREE, model, sp);
    const f = fitOne(THREE, model, plan, len);
    root.add(f.body); parts.push({ model, body: f.body, fx: f.fx }); return f;
  };
  const lead = await add(), points = lead.pts, box = bounds(points);
  const n = Math.min(plan.school || 0, mobile ? 2 : 3), GAP = [[-2.6, 0.9, -3.1], [-1.2, -0.45, -4.2], [-4.3, 0.3, -2.4]], mates = [];
  for (let i = 0; i < n; i++) {
    const f = await add(); mates.push(f.body); f.body.visible = false; f.body.position.set(GAP[i][0] * len, GAP[i][1] * len * 0.8, GAP[i][2] * len);
    f.body.scale.setScalar(0.82 + 0.08 * i); f.body.userData.home = f.body.position.clone();
  }
  // vật so cỡ (plan.scaleRef) đứng song song, lùi xa phía sau thân (nhìn từ phía máy quay ở +z)
  let ref = null, refPts = null;
  const R = opts.scaleRef;
  if (plan.scaleRef && R && store.meta[R.model]) {
    try {
      const dm = await one(opts.base, store.meta[R.model], {}), f = fitOne(THREE, dm, { rot: R.rot }, R.length);
      f.body.position.set(...R.place(len, box));
      f.body.visible = false; root.add(f.body); ref = f.body; parts.push({ model: dm, body: f.body });
      refPts = f.pts.map((v, i) => v + f.body.position.getComponent(i % 3));
    } catch (e) { console.warn('vật so cỡ:', e.message); }
  }
  const V = (x, y, z) => new THREE.Vector3(x, y, z), sx = box.max[0] - box.min[0], L = Math.max(sx, box.max[1] - box.min[1], box.max[2] - box.min[2]);
  const pick = (keep) => {
    const o = []; for (let i = 0; i < points.length; i += 3) if (keep(points[i])) o.push(points[i], points[i + 1], points[i + 2]);
    return new Float32Array(o.length ? o : points);
  };
  const center = (pts) => { const b = bounds(pts); return V((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2); };
  const headPts = pick((x) => x > box.max[0] - sx * 0.3), whole = { pts: points, center: center(points) }, head = { pts: headPts, center: center(headPts) };
  const withRef = refPts ? Float32Array.from([...points, ...refPts]) : points, rv = { pts: withRef, center: center(withRef) };
  const slabs = new Map(), slab = (q) => {
    if (!slabs.has(q)) {
      const cx = center(points).x + q * sx, pts = pick((x) => Math.abs(x - cx) < sx * 0.27), c = center(pts); c.x = cx;
      slabs.set(q, { pts, center: c });
    }
    return slabs.get(q);
  };
  let side = null, sideKey = '';
  const react = opts.react?.(THREE, { parts: parts.slice(0, 1 + n), box, len }) || still();
  const subject = {
    minDist: plan.minDist,   // máy được vào gần hơn 9 cm khi loài tí hon
    react, root, points, mates, length: L, height: box.max[1] - box.min[1], box, meta, ref,
    // phần thân cần lấy khung; 'slab' trượt theo pan: các lát mẫu cách nhau 1/10 thân (nhớ đệm), tâm và khoảng cách trộn mượt giữa 3 lát kề
    // (làm tròn pan thì máy quay nhảy từng nấc)
    part(name, pan) {
      if (name === 'head') return head;
      if (name === 'ref') return rv;
      if (name === 'slab') {
        const i = Math.round(pan * 10), d = pan * 10 - i, mix = [], c = V(0, 0, 0);
        for (const [k, w] of [[i - 1, 0.5 * (0.5 - d) ** 2], [i, 0.75 - d * d], [i + 1, 0.5 * (0.5 + d) ** 2]]) {
          const s = slab(k / 10); mix.push([s.pts, w]); c.addScaledVector(s.center, w);
        }
        return { pts: mix[1][0], center: c, mix };
      }
      if (pan) return { pts: points, center: whole.center.clone().setX(whole.center.x + pan * sx) };
      return whole;
    },
    // khoảng cách vừa khung khi nhìn ngang (dùng làm mức sàn để lượn quanh không bị giật khi qua đầu/đuôi)
    sideFit(tanH, tanV) {
      const key = tanH.toFixed(3) + '|' + tanV.toFixed(3);
      if (key !== sideKey) { sideKey = key; side = Math.max((box.max[0] - box.min[0]) / 2 / tanH, (box.max[1] - box.min[1]) / 2 / tanV) + (box.max[2] - box.min[2]) / 2; }
      return side;
    },
    toWorld: (p) => p.applyMatrix4(root.matrixWorld),
    update(dt, t, motion) {
      uni.uT.value += dt * motion * react.boost * Math.min(7, 2.4 + 2.2 / Math.sqrt(len + 0.2));
      for (const p of parts) p.model.update(dt * motion * react.boost, t);
      for (let i = 1; i <= n; i++) {
        const b = parts[i].body, h = b.userData.home;
        b.position.y = h.y + Math.sin(t * 0.9 + i * 2) * len * 0.05 * motion; b.position.x = h.x + Math.sin(t * 0.5 + i) * len * 0.08 * motion;
      }
    },
    glow(v) { react.base = v; for (const p of parts) p.model.setGlow(v); },
    dispose() { root.removeFromParent(); for (const p of parts) p.model.dispose(); parts.length = 0; }
  };
  // opts.extend (tuỳ chọn): thế giới bọc thêm hành vi riêng cho một loài (vd quạt đuôi công)
  return opts.extend ? opts.extend(THREE, subject, sp, plan) : subject;
}
