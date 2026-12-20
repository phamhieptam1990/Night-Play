// Lớp phủ địa cầu: đường biên mảnh phát sáng (1 LineSegments), tô sáng nước chọn (canvas equirect trên vỏ cầu), viền nước chọn bằng dữ liệu chi tiết.
import * as THREE from 'three';
import { geomPolys, topoGeoms } from './vt-countries-data.js';

const D = Math.PI / 180;
export const ll2v = (lon, lat, r, out = new THREE.Vector3()) => { const la = lat * D, lo = lon * D; return out.set(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r); };
export const v2ll = (v) => ({ lon: Math.atan2(-v.z, v.x) / D, lat: Math.asin(Math.max(-1, Math.min(1, v.y / v.length()))) / D });

const A = new THREE.Vector3(), B = new THREE.Vector3();
// thêm các đoạn thẳng của một đường (chia nhỏ để ôm mặt cầu)
function addLine(out, pts, r, closed) {
  const n = pts.length;
  for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    const p = pts[i], q = pts[(i + 1) % n]; if (Math.abs(p[0] - q[0]) > 180) continue;
    const steps = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.2));
    for (let s = 0; s < steps; s++) {
      ll2v(p[0] + (q[0] - p[0]) * s / steps, p[1] + (q[1] - p[1]) * s / steps, r, A); ll2v(p[0] + (q[0] - p[0]) * (s + 1) / steps, p[1] + (q[1] - p[1]) * (s + 1) / steps, r, B);
      out.push(A.x, A.y, A.z, B.x, B.y, B.z);
    }
  }
}
function lineObj(arr, color, opacity) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const o = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  o.renderOrder = 6; o.frustumCulled = false; return o;
}

export function createGlobeLayers(mesh, size, world) {
  const root = new THREE.Group(); mesh.add(root);
  const swap = (st, key, obj) => { const old = st[key]; if (old) { root.remove(old); old.geometry.dispose(); old.material.dispose(); } st[key] = obj; if (obj) root.add(obj); };
  const R = size * 1.013, st = { group: root };
  // biên giới: mọi cung topo của 110m, cạnh chung chỉ vẽ một lần
  const all = []; world.arcs.forEach((a) => addLine(all, a, R, false));
  root.add(st.borders = lineObj(all, 0x7fd0ff, 0.35));
  // nước chọn: tô bằng canvas 2048x1024 phủ vỏ cầu
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const cx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 });
  const fill = new THREE.Mesh(new THREE.SphereGeometry(size, 96, 64), mat); fill.renderOrder = 5; fill.scale.setScalar(1.0115); fill.visible = false; root.add(fill);
  let lift = 0, want = 0;
  const trace = (polys) => polys.forEach((poly) => poly.forEach((r) => { r.forEach(([x, y], i) => { const px = (x + 180) / 360 * 2048, py = (90 - y) / 180 * 1024; if (i) cx.lineTo(px, py); else cx.moveTo(px, py); }); cx.closePath(); }));
  st.paint = (polys, extra) => {
    cx.clearRect(0, 0, 2048, 1024); cx.fillStyle = 'rgba(120,205,255,.5)'; cx.beginPath(); trace(polys); cx.fill('evenodd');
    if (extra && extra.length) { cx.beginPath(); trace(extra); cx.fill('evenodd'); cx.strokeStyle = 'rgba(120,205,255,.9)'; cx.lineWidth = 3; cx.stroke(); } // đảo nhỏ: tô + viền dày
    tex.needsUpdate = true;
  };
  // Quần đảo (Hoàng Sa, Trường Sa): viền mảnh luôn hiện như các đảo khác
  st.islands = (polys) => { const arr = []; polys.forEach((p) => p.forEach((r) => addLine(arr, r, R * 1.0006, true))); swap(st, 'isl', lineObj(arr, 0xd6f1ff, 0.8)); };
  st.select = (polys, extra) => { // polys: đa giác nước chọn; extra: đa giác đảo xa bờ thuộc nước đó
    if (!polys) { want = 0; swap(st, 'outline', null); return; }
    st.paint(polys, extra); fill.visible = true; want = 1; hasSel = true;
    const arr = []; polys.concat(extra || []).forEach((p) => p.forEach((r) => addLine(arr, r, R * 1.0015, true))); swap(st, 'outline', lineObj(arr, 0xd6f1ff, 0.95));
    st.borders.material.opacity = 0.3;
  };
  st.detail = (polys) => { const arr = []; if (polys) polys.forEach((p) => p.forEach((r) => addLine(arr, r, R * 1.0004, true))); swap(st, 'dline', polys ? lineObj(arr, 0xa8dcff, 0.4) : null); };
  let zk = 0, hasSel = false; // zk 0..1: càng zoom gần biên giới càng sáng; toàn cầu mảnh và mờ
  st.zoom = (k) => { zk = k; st.borders.material.opacity = hasSel ? 0.3 : 0.35 + 0.3 * k; };
  st.clear = () => { st.select(null); st.detail(null); hasSel = false; st.borders.material.opacity = 0.35 + 0.3 * zk; };
  st.update = (dt, t) => {
    lift += (want - lift) * Math.min(1, dt * 5); mat.opacity = lift * (0.78 + 0.12 * Math.sin(t * 2.2)); fill.scale.setScalar(1.0115 + 0.007 * lift);
    if (lift < 0.01 && !want) fill.visible = false;
    if (st.outline) st.outline.scale.setScalar(1 + 0.006 * lift);
  };
  st.setVisible = (v) => { root.visible = v; };
  st.dispose = () => { mesh.remove(root); };
  st.polysOf = (id) => { const g = topoGeoms(world).find((x) => x.id === id); return g ? geomPolys(world, g) : null; };
  return st;
}
