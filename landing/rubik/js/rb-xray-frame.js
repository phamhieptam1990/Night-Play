/* "Khung trong suốt" của nút con mắt (V9): mặt hướng về camera coi như opacity 0 (thân + nhãn ẩn hẳn), chỉ còn nét: 12 cạnh bao ngoài của cả khối + lưới 3x3 chỉ trên 3 mặt sau
 * (không vẽ cạnh khối con), lớp đang xoay có khung 3x3x1 riêng. Nhãn 3 mặt SAU vẽ lại đủ màu (MeshBasic, không phụ thuộc đèn, DoubleSide) có viền đen, vẽ dưới nét.
 * Chống ảo giác Necker (nhìn vào lòng hộp rỗng, não hay lật lồi/lõm) bằng các tín hiệu chiều sâu, mỗi cái bật/tắt ở sig để so ảnh:
*   dash: 3 cạnh gặp ở góc XA nhất vẽ nét đứt mảnh, 3 cạnh từ góc GẦN nhất (chữ Y) dày + đậm nhất, các cạnh còn lại gần-đậm/xa-nhạt (độ dày theo độ sâu, shader tự dựng dải rộng vì line WebGL
 * luôn 1px)
 *   ao:   nhãn sau tối dần về góc trong cùng (lớp phủ đen mờ)    glass: 3 mặt trước có lớp kính ~5% + vệt sáng chéo    fov: tăng FOV 30 -> 55, kéo camera lại gần cho khối giữ cỡ
 *   sway: khối lắc nhẹ ±7° quanh trục đứng (thị sai chuyển động; bỏ khi Giảm chuyển động).
 * API: createFrame(scene) -> { set(on), isOn(), sig }. Nét theo theme: nền tối trắng, nền sáng gần đen. */
import * as THREE from 'three';

const V3 = THREE.Vector3, FACES = 'URFDLB'.split('');
const _inv = new THREE.Matrix4(), _m = new THREE.Matrix4(), _p = new V3(), _q = new THREE.Quaternion(), _s = new V3(), _n = new V3(), _c = new V3(), _d = new V3(), _f = new V3(),
  _a = new V3(), _o = new V3(), _qi = new THREE.Quaternion();
const FOV_ON = 55, FOV_K = Math.tan(THREE.MathUtils.degToRad(15)) / Math.tan(THREE.MathUtils.degToRad(FOV_ON / 2)), SWAY = THREE.MathUtils.degToRad(7);
const VS = `attribute vec3 aOther; attribute float aSide; attribute float aEnd; attribute float aOuter; 
uniform vec2 uRes; uniform float uNear; uniform float uSpan; uniform vec3 uFar; 
varying float vA; varying float vLen; varying float vCls;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0), cp = projectionMatrix * mv, cq = projectionMatrix * modelViewMatrix * vec4(aOther, 1.0);
    // cạnh chạm góc xa: để nét đứt vẽ
    if (aOuter > 0.5 && aOuter < 1.5 && (distance(position, uFar) < 0.01 || distance(aOther, uFar) < 0.01)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    vec2 np = cp.xy / cp.w, d = (cq.xy / cq.w - np) * uRes; float L = length(d); vec2 dir = L > 1e-4 ? d / L : vec2(1.0, 0.0);
    vec2 dd = dir * (aEnd > 0.5 ? -1.0 : 1.0), nrm = vec2(-dd.y, dd.x);
    float t = clamp((-mv.z - uNear) / uSpan, 0.0, 1.0), w, a;
    if (aOuter > 2.5) { w = 1.6; a = 0.75; } else if (aOuter > 1.5) { w = 4.0; a = 1.0; } else if (aOuter > 0.5) { w = mix(2.8, 1.2, t); a = mix(0.9, 0.35, t); } else { w = mix(1.5, 0.8, t);
      a = mix(0.5, 0.22, t); }
    vA = a; vLen = aEnd > 0.5 ? L : 0.0; vCls = aOuter;
    vec2 off = (nrm * aSide * w * 0.5 - dir * w * 0.5) * 2.0 / uRes;
    gl_Position = vec4((np + off) * cp.w, cp.z, cp.w);
  }`;
const FS = 'uniform vec3 uColor; varying float vA; varying float vLen; varying float vCls; void main() { if (vCls > 2.5 && mod(vLen, 10.0) > 5.0) discard; gl_FragColor = vec4(uColor, vA); }';
const GVS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const GFS = 'uniform vec3 uColor; varying vec2 vUv; void main() { float s = exp(-pow((vUv.x + vUv.y - 1.15) * 5.0, 2.0)); gl_FragColor = vec4(uColor, 0.015 + 0.035 * s); }';

function segGeo(segs) {   // [[A, B, lớp]] -> dải 2 tam giác/đoạn; lớp 0 lưới mặt, 1 cạnh bao, 2 ba cạnh góc gần, 3 ba cạnh góc xa (đứt)
  const P = [], O = [], S = [], E = [], U = [], I = []; let n = 0;
  segs.forEach(([A, B, cls]) => {
    [[A, B, 0], [A, B, 0], [B, A, 1], [B, A, 1]].forEach((q, v) => { P.push(...q[0]); O.push(...q[1]); S.push(v % 2 ? 1 : -1); E.push(q[2]); U.push(cls); });
    I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4;
  });
  const g = new THREE.BufferGeometry(), at = (k, v, c) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, c));
  at('position', P, 3); at('aOther', O, 3); at('aSide', S, 1); at('aEnd', E, 1); at('aOuter', U, 1); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new V3(), 9); return g;
}
const box = (h, cls) => { const out = [];
  for (let k = 0; k < 3; k++) for (const a of [-1, 1]) for (const b of [-1, 1]) { const i = (k + 1) % 3, j = (k + 2) % 3, A = [0, 0, 0], B = [0, 0, 0]; A[k] = -h[k]; B[k] = h[k];
    A[i] = B[i] = a * h[i]; A[j] = B[j] = b * h[j]; out.push([A, B, cls]); }
  return out; };
const gridFace = (k, f, N = 3) => { const out = [];   // một mặt ngoài (trục k, toạ độ f=±1.5): (N-1) đường dọc + (N-1) ngang chia lưới NxN
  for (let q = 1; q < N; q++) for (let w = 0; w < 2; w++) { const c = -1.5 + q * 3 / N;
    const i = (k + 1) % 3, j = (k + 2) % 3, A = [0, 0, 0], B = [0, 0, 0]; A[k] = B[k] = f; const [u, v] = w ? [i, j] : [j, i]; A[u] = B[u] = c; A[v] = -1.5; B[v] = 1.5; out.push([A, B, 0]);
  }
  return out; };
const corner3 = (cls) => [0, 1, 2].map((k) => { const A = [1.5, 1.5, 1.5], B = [1.5, 1.5, 1.5]; B[k] = -1.5; return [A, B, cls]; });   // 3 cạnh từ góc (+,+,+); lật dấu bằng scale

export function createFrame(scene) {
  const cam = scene.camera, rdr = scene.renderer, mats = scene.mats, pivot = scene.pivot, cubies = () => scene.cube.cubies;
  const sig = { dash: true, ao: true, glass: true, fov: true, sway: true };
  const basic = (o) => new THREE.MeshBasicMaterial(Object.assign({ side: THREE.DoubleSide, transparent: true, toneMapped: false, depthTest: false, depthWrite: false }, o));
  const hm = {}; FACES.forEach((f) => { hm[f] = basic(); }); const hmOf = new Map(FACES.map((f) => [mats.stickers[f], hm[f]])), ink = basic({ color: 0x000000 });
  const lineMat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uRes: { value: new THREE.Vector2(1, 1) }, uNear: { value: 8 }, uSpan: { value: 5.2 }, uFar: { value: new V3(99, 99, 99) }, uColor: { value: new THREE.Color(1, 1, 1) } } });
  const glassMat = new THREE.ShaderMaterial({ vertexShader: GVS, fragmentShader: GFS, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { uColor: {
    value: new THREE.Color(1, 1, 1) } } });
  const grp = new THREE.Group(); grp.name = 'xray-frame'; grp.visible = false; pivot.add(grp);
  let backs = null, E = null, glass = null, unTick = null, on = false, lastSway = 0, base = 0, applied = 0;
  function build() {
    const g = cubies()[0].stickers[0].mesh.geometry, NN = scene.cube.N; backs = [];
    cubies().forEach((cb) => cb.stickers.forEach((s) => {
      const h = new THREE.Mesh(g, hm[s.face]), o = new THREE.Mesh(g, ink), d = new THREE.Mesh(g, basic({ color: 0x000000, opacity: 0 })); h.renderOrder = 11; o.renderOrder = 10;
        d.renderOrder = 12;
      [h, o, d].forEach((m) => { m.raycast = () => {}; m.visible = false; grp.add(m); }); backs.push({ h, o, d, s });
    }));
    const mk = (geo, ro) => { const l = new THREE.Mesh(geo, lineMat); l.frustumCulled = false; l.raycast = () => {}; l.renderOrder = ro; grp.add(l); return l; };
    const grids = []; for (let k = 0; k < 3; k++) for (const f of [1.5, -1.5]) { const n = [0, 0, 0]; n[k] = Math.sign(f); grids.push({ m: mk(segGeo(gridFace(k, f, NN)), 20), n: new V3(...n) });
      }
    E = { grids, outer: mk(segGeo(box([1.5, 1.5, 1.5], 1)), 21), layer: mk(segGeo(box([1, 1, 1], 1)), 21), near: mk(segGeo(corner3(2)), 22), far: mk(segGeo(corner3(3)), 21) };
      E.layer.visible = false;
    glass = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((n) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), glassMat); m.position.set(n[0] * 1.5,
      n[1] * 1.5, n[2] * 1.5);
      m.quaternion.setFromUnitVectors(new V3(0, 0, 1), new V3(...n)); m.renderOrder = 15; m.raycast = () => {}; grp.add(m); return { m, n: new V3(...n) }; });
  }
  function layerFrame() {   // lớp đang xoay (cubie lệch khỏi tư thế gốc): khung bao riêng 3x3x1 quay theo lớp
    const moving = cubies().filter((cb) => { cb.group.updateWorldMatrix(true, false); _m.multiplyMatrices(_inv, cb.group.matrixWorld).decompose(_p, _qi, _s); return 2 * Math.acos(Math.min(1,
      Math.abs(_qi.w))) > .02; });
    const L = E.layer; if (!moving.length || moving.length > 3 * scene.cube.N * scene.cube.N) { L.visible = false; return; }
    const cb = moving[0]; cb.group.updateWorldMatrix(true, false); _m.multiplyMatrices(_inv, cb.group.matrixWorld).decompose(_p, _qi, _s);
    const sn = Math.sqrt(Math.max(1e-9, 1 - _qi.w * _qi.w)); _a.set(_qi.x / sn, _qi.y / sn, _qi.z / sn);
    const ax = Math.abs(_a.x) > Math.abs(_a.y) && Math.abs(_a.x) > Math.abs(_a.z) ? 0 : Math.abs(_a.y) > Math.abs(_a.z) ? 1 : 2, c = cb.group.position.getComponent(ax), th = 1.5 / scene.cube.N;
    L.scale.set(1.5, 1.5, 1.5); L.scale.setComponent(ax, th); L.visible = true; L.quaternion.copy(_qi); _o.set(0, 0, 0); _o.setComponent(ax, c); L.position.copy(_o.applyQuaternion(_qi));
  }
  function camera() {   // FOV rộng hơn + sway: tín hiệu chiều sâu (phối cảnh mạnh, thị sai chuyển động)
    if (sig.fov) {
      if (cam.fov !== FOV_ON) { cam.fov = FOV_ON; cam.updateProjectionMatrix(); }
      const len = cam.position.length(); if (Math.abs(len - applied) > .02) base = len; applied = base * FOV_K; cam.position.setLength(applied); cam.lookAt(0, 0, 0);
        cam.updateMatrixWorld(true);
    }
  }
  function update(dt, ts) {
    camera();
    const sw = sig.sway && !scene.reduce ? SWAY * Math.sin(ts / 1000 * 2 * Math.PI / 2.5) : 0; scene.tilt.y += sw - lastSway; lastSway = sw;
    pivot.updateWorldMatrix(true, false); _inv.copy(pivot.matrixWorld).invert(); _c.copy(cam.position).applyMatrix4(_inv);
    const dark = mats.mode !== 'light', U = lineMat.uniforms, sx = Math.sign(_c.x) || 1, sy = Math.sign(_c.y) || 1, sz = Math.sign(_c.z) || 1;
    U.uColor.value.set(dark ? 0xffffff : 0x07070c); glassMat.uniforms.uColor.value.set(dark ? 0xffffff : 0x6a7280); rdr.getSize(U.uRes.value); U.uNear.value = cam.position.length() - 2.6;
    U.uFar.value.set(sig.dash ? -sx * 1.5 : 99, sig.dash ? -sy * 1.5 : 99, sig.dash ? -sz * 1.5 : 99); _f.set(-sx * 1.5, -sy * 1.5, -sz * 1.5);
    E.near.scale.set(sx, sy, sz); E.far.scale.set(-sx, -sy, -sz); E.far.visible = sig.dash; E.near.visible = true;
    layerFrame(); E.grids.forEach((x) => { x.m.visible = x.n.dot(_c) < 0; });   // lưới chỉ trên 3 mặt SAU (lưới mặt trước chồng chéo lên làm rối, mất cảm giác lòng hộp)
    glass.forEach((x) => { x.m.visible = sig.glass && x.n.dot(_c) > 0; });
    const g = cubies()[0].stickers[0].mesh.geometry; if (backs[0].h.geometry !== g) backs.forEach((x) => { x.h.geometry = g; x.o.geometry = g; x.d.geometry = g; });
    backs.forEach((x) => {
      const m = x.s.mesh; m.updateWorldMatrix(true, false); _m.multiplyMatrices(_inv, m.matrixWorld).decompose(_p, _q, _s);
      _n.set(0, 0, 1).applyQuaternion(_q); const hidden = _n.dot(_d.copy(_c).sub(_p)) < .02;   // quay lưng camera = mặt khuất
      m.visible = false; x.h.visible = x.o.visible = x.d.visible = hidden; if (!hidden) return;
      x.h.material = hmOf.get(m.material) || x.h.material;   // màu theo state hiện tại (nhãn đổi vật liệu sau mỗi nước)
      [x.h, x.o, x.d].forEach((q) => { q.position.copy(_p); q.quaternion.copy(_q); }); x.h.scale.setScalar(.88); x.d.scale.setScalar(.88); x.o.scale.setScalar(.98);
      x.d.material.opacity = sig.ao ? .1 * (1 - Math.min(1, _p.distanceTo(_f) / 3.2)) : 0;
    });
    FACES.forEach((f) => { hm[f].color.copy(mats.stickers[f].color).multiplyScalar(1.06 + (mats.stickers[f].emissive.getHex() ? .7 * mats.stickers[f].emissiveIntensity : 0));
      if (hm[f].map !== mats.stickers[f].map) { hm[f].map = mats.stickers[f].map; hm[f].needsUpdate = true; } });
    return false;
  }
  function set(v) {
    if (on === v) return; on = v; if (!backs) build();
    grp.visible = v; E.layer.visible = false;
    if (scene.cube.core) scene.cube.core.visible = !v;
    cubies().forEach((cb) => { cb.group.children[0].visible = !v; if (!v) cb.stickers.forEach((s) => { s.mesh.visible = true; }); });
    if (v) { base = cam.position.length(); applied = 0; unTick = scene.addTicker(update); update(0, performance.now()); } else {
      backs.forEach((x) => { x.h.visible = x.o.visible = x.d.visible = false; }); if (unTick) { unTick(); unTick = null; }
      scene.tilt.y -= lastSway; lastSway = 0;
      if (sig.fov) { cam.fov = 30; cam.updateProjectionMatrix(); cam.position.setLength(base); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true); }
    }
    scene.hold(300); scene.frame();
  }
  function rebuild() {   // đổi cỡ khối: bỏ phần đã dựng, dựng lại theo khối mới (khi đang bật thì ẩn thân/nhãn mảnh mới)
    if (!backs) return;
    while (grp.children.length) { const o = grp.children[0]; grp.remove(o); if (o.geometry && !o.geometry.isShapeGeometry && o.material === lineMat) o.geometry.dispose(); }
    backs = null; build(); if (scene.cube.core) scene.cube.core.visible = !on;
    cubies().forEach((cb) => { cb.group.children[0].visible = !on; });
  }
  return { set, isOn: () => on, sig, rebuild };
}
