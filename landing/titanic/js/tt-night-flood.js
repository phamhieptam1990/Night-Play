// Đêm định mệnh: nước tràn từng khoang (mức theo data/flood.json, MINH HOẠ), lớp phủ khoang ngập trên Bản đồ, và nước dâng trong các khu đi bộ thấp
// (nồi hơi, hành lang, phòng chung, cabin hạng ba...): mặt nước nằm ngang trong thế giới, phòng nghiêng theo góc chúi mũi quanh chân người chơi.
import * as THREE from 'three';
import { NOISE } from './tt-glsl.js';

export function levelAt(F, id, T) {                                                // mức nước (m, hệ toạ độ tàu) của một khoang
  const i = F.compartments.findIndex((c) => c.id === id); if (i < 0) return -99;
  const k = (T - F.t0) / (F.step * 1), n = F.levels.length; if (k <= 0) return F.levels[0][i]; if (k >= n - 1) return F.levels[n - 1][i];
  const a = Math.floor(k), f = k - a; return F.levels[a][i] * (1 - f) + F.levels[a + 1][i] * f;
}
// ---- Bản đồ: khoang ngập theo giờ (lớp phủ SVG) ----
const NS = 'http://www.w3.org/2000/svg';
export function mapOverlay(F, sink, getT) {
  return (g, Y) => {
    const T = getT(), mx = (x) => +((134.5 - x) / 0.269).toFixed(1), my = (y) => Y(148 - y / 0.33), mk = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const gone = T >= F.breakup.t + 2;
    F.compartments.forEach((c) => {
      const lv = Math.min(levelAt(F, c.id, T), 15), top = Math.min(lv, 15); if (top <= c.floor + 0.05) return;
      const x0 = mx(c.x1), x1 = mx(c.x0), y0 = my(top), y1 = my(c.floor);
      g.append(mk('rect', { class: 'tt-m-flood', x: x0, y: y0, width: +(x1 - x0).toFixed(1), height: +(y1 - y0).toFixed(1) }));
    });
    const l0 = sink.seaLevel(134.5, T), l1 = sink.seaLevel(-134.5, T);               // đường mực biển nghiêng theo góc chúi
    if (!gone) g.append(mk('line', { class: 'tt-m-sea', x1: 0, y1: my(Math.min(l0, 14)), x2: 1000, y2: my(Math.max(l1, -14)) }));
    if (T >= F.breakup.t) g.append(mk('line', { class: 'tt-m-brk', x1: mx(F.breakup.x), x2: mx(F.breakup.x), y1: my(24), y2: my(-14) }));
  };
}
// ---- nước trong khu đi bộ ----
const VS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const FS = `uniform float uTime, uAmb, uDepth; uniform vec3 uCol; varying vec3 vW;
${NOISE}
void main(){
  vec2 p = vW.xz; float n = fbm(p * 0.9 + vec2(uTime * 0.18, uTime * 0.07)), n2 = fbm(p * 2.3 - vec2(uTime * 0.25, 0.0));
  vec3 V = normalize(cameraPosition - vW); float fr = pow(1.0 - clamp(abs(V.y), 0.0, 1.0), 3.0);
  float glint = smoothstep(0.62, 0.9, n * 0.6 + n2 * 0.5) * (0.5 + 0.5 * sin(uTime * 3.0 + n * 9.0));
  vec3 col = uCol * (0.35 + uAmb * 1.6) + vec3(0.5, 0.65, 0.7) * (fr * 0.35 + glint * 0.35) * (0.25 + uAmb);
  gl_FragColor = vec4(col, clamp(0.8 + fr * 0.15, 0.0, 0.95));
  #include <colorspace_fragment>
}`;
export function createInteriorWater(nav, app, sink, F, overlay) {
  const scene = app.scene;
  const u = { uTime: { value: 0 }, uAmb: { value: 0.3 }, uDepth: { value: 0 }, uCol: { value: new THREE.Color('#0b3a46') } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, defines: { OCT: 3 } });
  let mesh = null, zid = null, zone = null, grp = null, base = null, own = false;
  const clear = () => {
    if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); mesh = null; }
    if (grp && base) { grp.position.copy(base.p); grp.rotation.copy(base.r); }
    grp = base = null; zid = zone = null; overlay(0);
  };
  function attach(id) {
    clear(); zid = id; zone = F.zones.find((z) => z.id === id); const res = nav.host.res(); if (!zone || !res?.group) return;
    const rs = nav.walk.state.rects; if (!rs.length) { zone = null; return; }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; rs.forEach((r) => { x0 = Math.min(x0, r.x0); x1 = Math.max(x1, r.x1); z0 = Math.min(z0, r.z0); z1 = Math.max(z1, r.z1); });
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 0.4, z1 - z0 + 0.4), mat); mesh.rotation.x = -Math.PI / 2; mesh.position.set((x0 + x1) / 2, zone.floor, (z0 + z1) / 2);
    mesh.renderOrder = 20; mesh.visible = false; mesh.frustumCulled = false; scene.add(mesh);
    grp = res.group; base = { p: grp.position.clone(), r: grp.rotation.clone() }; own = typeof grp.userData.setTod === 'function';
  }
  return {
    update(T, time, dt, pw) {
      const id = nav.walk.on() ? nav.host.active() : null;
      if (id !== zid) { if (id && F.zones.some((z) => z.id === id)) attach(id); else clear(); }
      if (!zone || !mesh) { overlay(0); return; }
      const depth = Math.min(zone.h, Math.max(0, levelAt(F, zone.comp, T) - zone.floor)), P = nav.walk.pos(), th = sink.pose(T).th;
      mesh.visible = depth > 0.03; mesh.position.y = zone.floor + depth; u.uTime.value = time; u.uAmb.value = 0.12 + 0.3 * pw; u.uDepth.value = depth;
      const f = -th * 0.9, c = Math.cos(f), s = Math.sin(f), py = P.y;                  // phòng nghiêng quanh chân người chơi
      grp.rotation.z = base.r.z + f; const dx = P.x - base.p.x, dy = py - base.p.y; grp.position.set(P.x - (dx * c - dy * s), py - (dx * s + dy * c), base.p.z);
      const eye = app.cam.position.y;
      overlay(mesh.visible && eye < zone.floor + depth ? Math.min(1, 0.45 + depth * 0.05) : 0);
      const r = nav.host.res(); if (!r || own) return; const fl = 0.82 + 0.18 * Math.sin(time * 23 + Math.sin(time * 5) * 4) * (depth > 0.1 ? 1 : 0.3), k = pw * (depth > 0.2 ? fl : 1);
      (r.lights || []).forEach((l) => { l.intensity *= k; }); (r.emissiveMats || []).forEach((m) => { m.emissiveIntensity *= k; });
    },
    clear, active: () => zid
  };
}
