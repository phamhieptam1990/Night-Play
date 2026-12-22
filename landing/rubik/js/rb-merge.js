/* rb-merge.js - gộp hình khối N×N (N >= 4) để giảm draw call: mọi mảnh KHÔNG nằm trong lớp đang xoay được gộp thành vài mesh theo vật liệu (thân + 6 màu nhãn), mảnh đang xoay vẫn vẽ riêng.
 * 5×5: ~250 draw call -> ~80 khi xoay, ~8 khi đứng yên; hình không đổi (dùng chung đúng các vật liệu gốc nên đổi màu/chủ đề tự áp). 3×3 và 2×2 không gộp.
 * Tắt tự động khi khung trong suốt (x-ray) hoặc khối nổ đang bật. API: createMerge(scene, cube, getMoving) -> { sync(moving), settle(), dirty(), reset(), calls() }.
 * rb-anim.js gọi: sync(lớp bắt đầu xoay), settle() khi hết hàng đợi, dirty() khi đổi trạng thái/kiểu khối, reset() khi dựng lại khối. Mesh gộp không nhận raycast. */
import * as THREE from 'three';

export function createMerge(scene, cube, getMoving) {
  const out = new THREE.Group(); out.name = 'merged'; cube.group.add(out);
  let timer = 0, raf = 0;
  const RB = window.RB, M = new THREE.Matrix4(), NM = new THREE.Matrix3(), V = new THREE.Vector3();
  const enabled = () => cube.N >= 4 && !(RB.xray && RB.xray.active && RB.xray.active()) && !(RB.explode && RB.explode.isOn && RB.explode.isOn());
  function clear() { out.children.slice().forEach((m) => { m.geometry.dispose(); out.remove(m); }); }
  function showAll() { cube.cubies.forEach((cb) => { cb.group.visible = true; }); }
  function collect(skip) {   // [{ geo, m: ma trận vào khung khối, mat }] của mọi thân + nhãn các mảnh không bị bỏ qua
    const items = [];
    cube.cubies.forEach((cb) => {
      if (skip.has(cb)) { cb.group.visible = true; return; }
      cb.group.visible = false; cb.group.updateMatrix();
      cb.group.children.forEach((mesh) => { mesh.updateMatrix(); items.push({ geo: mesh.geometry, m: new THREE.Matrix4().multiplyMatrices(cb.group.matrix, mesh.matrix), mat: mesh.material }); });
    });
    return items;
  }
  function build(items) {
    const by = new Map();
    items.forEach((it) => { if (!by.has(it.mat)) by.set(it.mat, []); by.get(it.mat).push(it); });
    by.forEach((list, mat) => {
      let n = 0; list.forEach((it) => { n += it.geo.index ? it.geo.index.count : it.geo.attributes.position.count; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      list.forEach((it) => {
        const g = it.geo, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, ix = g.index, cnt = ix ? ix.count : pa.count; NM.getNormalMatrix(it.m);
        for (let k = 0; k < cnt; k++, o++) {
          const i = ix ? ix.getX(k) : k;
          V.fromBufferAttribute(pa, i).applyMatrix4(it.m); pos[o * 3] = V.x; pos[o * 3 + 1] = V.y; pos[o * 3 + 2] = V.z;
          V.fromBufferAttribute(na, i).applyMatrix3(NM).normalize(); nor[o * 3] = V.x; nor[o * 3 + 1] = V.y; nor[o * 3 + 2] = V.z;
          if (ua) { uv[o * 2] = ua.getX(i); uv[o * 2 + 1] = ua.getY(i); }
        }
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.raycast = () => {}; out.add(mesh);
    });
  }
  function sync(moving) {
    clearTimeout(timer); clear();
    if (!enabled()) { showAll(); return; }
    build(collect(new Set(moving || [])));
  }
  function settle() { clearTimeout(timer); timer = setTimeout(() => { if (!getMoving().length) sync([]); }, 140); }
  function dirty() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; sync(getMoving()); }); }
  function reset() { clearTimeout(timer); clear(); showAll(); }
  const onMode = () => { clearTimeout(timer); if (!enabled()) sync(getMoving()); else timer = setTimeout(() => { if (!getMoving().length) sync([]); }, 900); };
  addEventListener('rb:xray', onMode); addEventListener('rb:explode', onMode);
  return { sync, settle, dirty, reset, calls: () => out.children.length };
}
