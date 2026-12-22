// Đêm định mệnh: dáng tàu theo giờ (chúi mũi, chìm, gãy thân, ống khói đổ, điện tắt). Số liệu từ data/flood.json (MINH HOẠ/ƯỚC TÍNH, ghi nguồn ở tệp đó).
// Gãy thân + ống khói đổ làm trong vertex shader của chính mô hình (không nhân đôi tam giác): nửa mũi xoay quanh điểm gãy rồi rơi xuống dưới mặt biển.
import * as THREE from 'three';

const DEG = Math.PI / 180;
// nội suy Hermite đơn điệu nhẹ qua các khoá [t, giá trị]
export function curve(pts, T) {
  const n = pts.length; if (T <= pts[0][0]) return pts[0][1]; if (T >= pts[n - 1][0]) return pts[n - 1][1];
  let i = 0; while (T > pts[i + 1][0]) i++;
  const sl = (j) => (pts[j + 1][1] - pts[j][1]) / (pts[j + 1][0] - pts[j][0]);
  const m = (j) => (j <= 0 ? sl(0) : j >= n - 1 ? sl(n - 2) : sl(j - 1) * sl(j) <= 0 ? 0 : (sl(j - 1) + sl(j)) / 2);
  const h = pts[i + 1][0] - pts[i][0], u = (T - pts[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * pts[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * pts[i + 1][1] + (u3 - u2) * h * m(i + 1);
}
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const FUN_MAT = /^funnel/;
const BODY = `
#ifdef TT_FUN
if (uFun.w > 0.5 && abs(transformed.x - uFun.x) < 12.0 && transformed.y > uFun.y) {
  float c = cos(uFun.z), s = sin(uFun.z); vec3 d = transformed - vec3(uFun.x, uFun.y, 0.0);
  transformed = vec3(uFun.x, uFun.y, 0.0) + vec3(d.x, d.y * c - d.z * s, d.y * s + d.z * c);
}
#endif
if (uBrk.y != 0.0 || uBrk.z != 0.0 || uBrk.w != 0.0) { if (transformed.x > uBrk.x) {
  float ca = cos(uBrk.y), sa = sin(uBrk.y); vec2 d = transformed.xy - vec2(uBrk.x, 0.0);
  transformed.xy = vec2(uBrk.x + d.x * ca + d.y * sa + uBrk.w, -d.x * sa + d.y * ca - uBrk.z); } }
`;
const NORM = 'if (uBrk.y != 0.0 && position.x > uBrk.x) { float ca = cos(uBrk.y), sa = sin(uBrk.y); objectNormal.xy = vec2(objectNormal.x * ca + objectNormal.y * sa, -objectNormal.x * sa + objectNormal.y * ca); }';

export function createSink(scene, F) {
  const grp = scene.ship.ship, pv = F.pivotX, bk = F.breakup;
  const u = { uBrk: { value: new THREE.Vector4(pv, 0, 0, 0) }, uFun: { value: new THREE.Vector4(63.92, 19, 0, 0) } };
  let done = false;
  fetch('models/ship-meta.json').then((r) => r.json()).then((m) => { u.uFun.value.x = m.funnelTops?.[F.funnel.index || 0]?.[0] ?? 63.92; }).catch(() => {});
  function patch() {                                                              // gắn shader vào mọi vật liệu của mô hình thật (chỉ làm một lần khi mô hình đã nạp)
    if (done) return true; const model = grp.getObjectByName('titanic-model'); if (!model) return false;
    const seen = new Set(), geos = new Set(); model.updateMatrixWorld(true);
    model.traverse((o) => {
      if (o.isMesh && o.geometry?.attributes?.position) {                          // đưa toạ độ nút glTF vào thẳng hình học để shader làm việc trong toạ độ tàu (gốc 1 đơn vị = 1 m)
        if (geos.has(o.geometry)) o.geometry = o.geometry.clone(); geos.add(o.geometry);
        const pa = o.geometry.attributes.position;                                  // vị trí lượng tử hoá (int16 chuẩn hoá) → float32 trước khi nhân ma trận
        if (pa.normalized || !(pa.array instanceof Float32Array)) { const f = new Float32Array(pa.count * 3); for (let i = 0; i < pa.count; i++) { f[i * 3] = pa.getX(i); f[i * 3 + 1] = pa.getY(i); f[i * 3 + 2] = pa.getZ(i); } o.geometry.setAttribute('position', new THREE.BufferAttribute(f, 3)); }
        o.geometry.applyMatrix4(o.matrix); o.matrix.identity(); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); o.frustumCulled = false;
      }
      const mats = o.isMesh ? [].concat(o.material) : [];
      mats.forEach((mat) => {
        if (!mat || seen.has(mat)) return; seen.add(mat); const fun = FUN_MAT.test(mat.name || '');
        mat.onBeforeCompile = (sh) => {
          sh.uniforms.uBrk = u.uBrk; sh.uniforms.uFun = u.uFun;
          sh.vertexShader = (fun ? '#define TT_FUN\n' : '') + 'uniform vec4 uBrk; uniform vec4 uFun;\n' + sh.vertexShader
            .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + NORM).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + BODY);
        };
        mat.customProgramCacheKey = () => 'ttn' + (fun ? 'f' : 'h'); mat.needsUpdate = true;
      });
    });
    return (done = true);
  }
  const broken = (T) => T >= bk.t;
  function pose(T) {                                                              // dáng của phần đuôi/toàn tàu: góc chúi mũi (rad, mũi chìm dương) + độ chìm tại điểm xoay
    if (!broken(T)) return { th: curve(F.trim, T) * DEG, s: curve(F.sink, T) };
    return { th: curve(bk.stern.ang, T) * DEG, s: curve(F.sink, bk.t) + curve(bk.stern.drop, T) };
  }
  const bow = (T) => (broken(T) ? { a: curve(bk.bow.ang, T) * DEG, drop: curve(bk.bow.drop, T), gap: curve(bk.bow.gap, T) } : { a: 0, drop: 0, gap: 0 });
  // toạ độ cục bộ của tàu -> toạ độ thế giới tại giờ T
  function toWorld(p, T, out = new THREE.Vector3()) {
    const { th, s } = pose(T); let x = p.x, y = p.y;
    if (broken(T) && x > pv) { const b = bow(T), dx = x - pv, ca = Math.cos(b.a), sa = Math.sin(b.a); x = pv + dx * ca + y * sa + b.gap; y = -dx * sa + y * ca - b.drop; }
    const f = -th, c = Math.cos(f), sn = Math.sin(f), dx = x - pv;
    return out.set(pv + dx * c - y * sn, -s + dx * sn + y * c, p.z);
  }
  const seaLevel = (x, T) => { const { th, s } = pose(T); return s + (x - pv) * Math.tan(th); };      // mực biển trong hệ toạ độ tàu tại x
  const power = (T) => (T < F.power.flicker ? 1 : T >= F.power.out ? 0 : hash(Math.round(T * 40)) > 0.35 + (T - F.power.flicker) * 0.25 ? 1 : 0.15 + 0.5 * hash(Math.round(T * 40) + 9));
  function apply(T) {
    if (!patch()) { /* mô hình chưa nạp: vẫn nghiêng/chìm được */ }
    const { th, s } = pose(T), f = -th, b = bow(T), fn = F.funnel;
    grp.rotation.set(0, 0, f); grp.position.set(pv - pv * Math.cos(f), -s - pv * Math.sin(f), 0);
    u.uBrk.value.set(pv, b.a, b.drop, b.gap); scene.smoke.object.position.copy(grp.position); scene.smoke.object.rotation.copy(grp.rotation);
    const k = Math.min(1, Math.max(0, (T - fn.t0) / (fn.t1 - fn.t0))); u.uFun.value.z = k * k * 78 * DEG; u.uFun.value.w = k > 0 ? 1 : 0;
  }
  function reset() { grp.rotation.set(0, 0, 0); grp.position.set(0, 0, 0); scene.smoke.object.position.set(0, 0, 0); scene.smoke.object.rotation.set(0, 0, 0); u.uBrk.value.set(pv, 0, 0, 0); u.uFun.value.w = 0; }
  return { apply, reset, pose, toWorld, seaLevel, power, broken, patched: () => done, pivot: pv };
}
