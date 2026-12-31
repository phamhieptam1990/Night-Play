// Thân một con vật trong cảnh chung: mô hình có xương thì dùng nguyên; mô hình tĩnh (hoặc quá nhiều mảnh) được "nướng" thành hình học phẳng
// trong hệ toạ độ chuẩn (mũi +x) rồi uốn thân bằng shader. Có mờ dần, hạ sáng ở vùng sâu, bản sao cho đàn.
import { applyLook } from './looks.js';
import { liftHead } from './head-lift.js';
import { smoothNormals } from '../env/assets.js';
import { mergeByMaterial } from './merge.js';

const MAX_PARTS = 6;   // mô hình có xương mà nhiều mảnh hơn thì nướng lại cho đỡ lệnh vẽ
const BEND = {
  z: 'float w = clamp(0.5 - position.x, 0.0, 1.0); transformed.z += sin(uPh + position.x * 6.0) * uAmp * w * w * 1.6;',
  y: 'float w = clamp(0.5 - position.x, 0.0, 1.0); transformed.y += sin(uPh + position.x * 5.0) * uAmp * w * w * 1.4;',
  // sứa: chuông co bóp, xúc tu phía dưới đung đưa mềm, trễ pha theo độ dài
  jelly: 'float h = max(0.1 - position.y, 0.0), pulse = sin(uPh); transformed.xz *= 1.0 + pulse * 0.09 * step(0.1 - position.y, 0.2);'
    + 'transformed.x += sin(uPh * 0.6 + position.y * 9.0 + position.z * 4.0) * h * uAmp * 3.0;'
    + 'transformed.z += cos(uPh * 0.5 + position.y * 7.0 + position.x * 4.0) * h * uAmp * 3.0;',
  flap: 'float w = abs(position.z); transformed.y += sin(uPh - w * 3.0 + position.x) * uAmp * w * w * 3.2;'
};
const meshesOf = (o) => { const out = []; o.traverse((m) => { if (m.isMesh) out.push(m); }); return out; };

// nướng từng mảnh về hệ của model.holder (đã chuẩn hoá mũi +x, cạnh dài nhất = 1)
function bake(THREE, model) {
  if (model.ddBake) return model.ddBake;
  const h = model.holder, parent = h.parent, keep = [h.position.clone(), h.quaternion.clone(), h.scale.clone()];
  parent?.remove(h); h.position.set(0, 0, 0); h.quaternion.identity(); h.scale.setScalar(1); h.updateMatrixWorld(true);
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  const out = meshesOf(h).map((m) => {
    m.skeleton?.update();
    const src = m.geometry, count = src.attributes.position.count, pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), g = new THREE.BufferGeometry();
    nm.getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < count; i++) {
      m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); pos.set([v.x, v.y, v.z], i * 3);
      if (src.attributes.normal) { n.fromBufferAttribute(src.attributes.normal, i).applyMatrix3(nm).normalize(); nor.set([n.x, n.y, n.z], i * 3); }
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    for (const k of ['uv', 'color']) if (src.attributes[k]) g.setAttribute(k, src.attributes[k].clone());
    if (src.index) g.setIndex(src.index.clone()); g.groups = src.groups.map((x) => ({ ...x }));
    if (!src.attributes.normal) g.computeVertexNormals();
    else if (model.ddSmooth) smoothNormals(THREE, g);   // mô hình ít mặt: pháp tuyến mịn để da không lộ cạnh
    return { geometry: g, material: m.material };
  });
  for (const x of out) liftHead(THREE, x.geometry, model.id);
  h.position.copy(keep[0]); h.quaternion.copy(keep[1]); h.scale.copy(keep[2]); parent?.add(h);
  return (model.ddBake = mergeByMaterial(THREE, out));
}
// mô hình xuất kiểu "không chiếu sáng" (unlit) trông như giấy dán: đổi sang vật liệu có khối
const litClone = (THREE, s) => (s.isMeshBasicMaterial ? new THREE.MeshStandardMaterial({ map: s.map, color: s.color, side: s.side, transparent: s.transparent,
  opacity: s.opacity, alphaTest: s.alphaTest, vertexColors: s.vertexColors, roughness: 0.6, metalness: 0 }) : s.clone());
function bendMaterial(THREE, src, kind, uni) {
  const m = litClone(THREE, src); m.userData = {};
  if (!kind) return m;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'uniform float uPh, uAmp;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3(position);\n' + BEND[kind]);
  };
  m.customProgramCacheKey = () => 'dd-bend-' + kind;
  return m;
}
// hộp bao của dáng hiện tại (lấy mẫu đỉnh), trong hệ của root
function boundsOf(THREE, root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), box = new THREE.Box3(), v = new THREE.Vector3();
  for (const m of meshesOf(root)) {
    m.skeleton?.update();
    const n = m.geometry.attributes.position.count, step = Math.max(1, Math.floor(n / 500));
    for (let i = 0; i < n; i += step) box.expandByPoint(m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).applyMatrix4(inv));
  }
  return box;
}
// copy = true: luôn nướng (bản sao đi theo đàn, không đụng holder gốc)
export function makeBody(THREE, model, trait, { copy = false, id = null } = {}) {
  if (trait.smooth) model.ddSmooth = true;
  const alpha = trait.alpha ?? 1;
  const obj = new THREE.Group(), fx = new THREE.Group(), pose = new THREE.Group(); obj.add(fx); fx.add(pose); obj.rotation.order = 'YZX';   // fx: độ lệch khi phản ứng (kp-react)
  const live = !copy && !trait.still && model.animated && meshesOf(model.holder).length <= MAX_PARTS;
  const uni = { uPh: { value: Math.random() * 6.28 }, uAmp: { value: 0 } }, kind = live ? null : trait.mode === 'still' ? null : trait.bend || 'z';
  let mats = [];
  if (live) {
    model.holder.position.set(0, 0, 0); model.holder.quaternion.identity(); model.holder.scale.setScalar(1); pose.add(model.holder); model.update(0.3, 0.3);
    for (const m of meshesOf(model.holder)) for (const x of [].concat(m.material)) if (!mats.includes(x)) mats.push(x);
  } else {
    for (const b of bake(THREE, model)) {
      const list = [].concat(b.material).map((x) => bendMaterial(THREE, x, kind, uni));
      const mesh = new THREE.Mesh(b.geometry, Array.isArray(b.material) ? list : list[0]); mesh.frustumCulled = false; pose.add(mesh); mats.push(...list);
    }
  }
  mats.forEach((m) => applyLook(THREE, m, id));
  if (trait.rot) pose.rotation.set(...trait.rot);
  const box = boundsOf(THREE, obj), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  pose.position.copy(c).negate();
  const orig = mats.map((m) => ({ color: m.color?.clone(), transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite, emis: m.emissiveIntensity }));
  let fade = -1, boost = 1, gone = false;
  // tông màu đang dùng + phần cộng thêm khi phản ứng (đổi màu, loang, nháy sáng)
  const last = [0, 0, 1], add = { rgb: [1, 1, 1], mottle: 0, glow: 0 }, spot = mats.map((m) => m.userData.ddLook?.fx.y || 0);
  function paint() {
    if (gone) return;
    const [deep, glow, dim] = last, g = glow + add.glow * 0.75, lift = 1 + add.glow * 0.7;
    mats.forEach((m, i) => {
      const o = orig[i]; if (o.color) { m.color.copy(o.color).multiplyScalar((1 - 0.35 * deep) * dim * lift); m.color.r *= add.rgb[0]; m.color.g *= add.rgb[1]; m.color.b *= add.rgb[2]; }
      if (m.emissive) { if (!!m.emissiveMap !== !!m.map) m.needsUpdate = true; m.emissiveMap = m.map || null; m.emissive.setScalar(g > 0 ? 1 : 0); m.emissiveIntensity = g; }
      if (m.userData.ddLook) m.userData.ddLook.fx.y = spot[i] + add.mottle * 0.55;
    });
  }
  const tris = meshesOf(obj).reduce((s, m) => s + (m.geometry.index?.count || m.geometry.attributes.position.count) / 3, 0);
  uni.uAmp.value = trait.amp ?? (kind ? 0.075 : 0);
  return {
    obj, fx, size, tris, calls: meshesOf(obj).length, live,
    swim(k) { boost = k; },
    tint(r, g, b, mottle = 0) { add.rgb = [r, g, b]; add.mottle = mottle; paint(); },
    glow(k) { if (k !== add.glow) { add.glow = k; paint(); } },
    ref: trait.ref === 'max' ? Math.max(size.x, size.y, size.z) : size.x,
    // rate: nhịp quẫy (con lớn chậm), effort 0..1: lúc lướt gần như không quẫy
    update(dt, t, rate, effort) {
      uni.uPh.value += dt * rate * 5 * (0.35 + 0.65 * effort) * boost;
      if (live) model.update(dt * rate * (0.3 + 0.9 * effort) * boost, t);
    },
    setFade(k) {
      if (k === fade) return; fade = k;
      mats.forEach((m, i) => {
        const o = orig[i], solid = k >= 1 && alpha >= 1;
        if (m.transparent !== (solid ? o.transparent : true)) { m.transparent = solid ? o.transparent : true; m.needsUpdate = true; }
        m.forceSinglePass = true;   // lúc mờ dần không vẽ hai lượt (khỏi gấp đôi tam giác)
        m.opacity = o.opacity * k * alpha; m.depthWrite = solid ? o.depthWrite : k > 0.5;
      });
    },
    // deep 0..1: dịu màu dưới đèn tàu; glow: phát sáng nhẹ theo ảnh mô hình
    tone(deep, glow, dim = 1) { last[0] = deep; last[1] = glow; last[2] = dim; paint(); },
    dispose() {
      this.tint(1, 1, 1, 0); gone = true; obj.removeFromParent();
      mats.forEach((m, i) => { const o = orig[i]; if (o.color) m.color.copy(o.color); m.transparent = o.transparent; m.opacity = o.opacity; m.depthWrite = o.depthWrite;
        if (m.emissive) { m.emissive.setScalar(0); m.emissiveIntensity = 0; } m.needsUpdate = true; });
      if (live) pose.remove(model.holder); else mats.forEach((m) => m.dispose());
    }
  };
}
