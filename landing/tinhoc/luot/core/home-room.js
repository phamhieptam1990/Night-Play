/* Căn phòng và đồ thật trong đó (b02): cửa, quạt, đèn, loa, camera, lịch, cân, hộp mạng, người về nhà, dây mạng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, tween, ease, fit, round } from "./kit-nha-may.js";
import { person } from "./career-people.js";
import { dayMaterial, dark } from "./home-kit.js";

/* vị trí đặt nhãn và đầu dây của từng món */
export const AT = {
  camera: [-1.75, 3.35, -1.35], calendar: [0.05, 2.55, -1.45], door: [1.6, 1.5, -1.45], speaker: [-1.8, 1.15, -0.8],
  fan: [1.75, 1.35, 0.35], lamp: [-0.55, 4.0, -0.3], scale: [-0.85, 0.3, 1.3], router: [0.0, 1.25, -1.2],
};
export const ROOM_BOX = [-2.45, -0.1, -1.8, 2.4, 4.45, 1.9];
const PORT = { camera: [-1.75, 3.45, -1.5], speaker: [-1.8, 1.05, -1.0], fan: [1.75, 0.15, 0.3], lamp: [-0.55, 4.35, -0.45], door: [1.0, 0.3, -1.5] };

export function makeRoom(group, tick) {
  const mat = dayMaterial();
  const add = (fn) => { const o = built(mat, fn); group.add(o); return o; };
  const d = dark();
  /* sàn, hai tường, thảm, tủ, bàn */
  add((b) => {
    b.box(0, -0.2, 0.1, 5.4, 0.3, 3.9, "#f2b56b", { r: 0.08 });
    for (let i = -2; i <= 2; i++) b.box(i * 1.06, -0.04, 0.1, 0.03, 0.02, 3.8, "#d9964c", { r: 0.005 });
    b.box(0, 2.25, -1.85, 5.4, 4.6, 0.2, "#9fdcea", { r: 0.05 });
    b.box(0, 0.45, -1.73, 5.4, 0.9, 0.04, "#ffe1a8", { r: 0.01 });
    b.box(-2.72, 2.25, 0.1, 0.16, 4.6, 3.9, "#c3ecf4", { r: 0.05 });
    b.box(0.35, 0.02, 0.55, 2.5, 0.05, 1.7, "#ff8f9f", { r: 0.02 });
    b.box(0.35, 0.05, 0.55, 2.0, 0.02, 1.25, "#ffd3da", { r: 0.008 });
    b.box(-1.8, 0.4, -1.15, 1.1, 0.8, 0.85, "#8a6cf0", { r: 0.08 });
    b.box(0, 0.45, -1.35, 1.0, 0.9, 0.55, "#2fb6a8", { r: 0.07 });
  });
  /* cửa sổ: trời sáng/tối */
  const sky = add((b) => b.box(-2.6, 2.6, 0.3, 0.05, 1.5, 1.5, "#ffffff", { r: 0.02, glow: 1 }));
  const skyColor = new THREE.MeshBasicMaterial({ color: d ? "#34418f" : "#7fd0ff" });
  sky.material = skyColor;
  add((b) => { for (const y of [1.85, 2.6, 3.35]) b.box(-2.55, y, 0.3, 0.06, 0.09, 1.6, "#ffffff");
    for (const z of [-0.45, 0.3, 1.05]) b.box(-2.55, 2.6, z, 0.06, 1.55, 0.09, "#ffffff"); });
  /* cửa ra vào, cánh mở được */
  add((b) => b.box(1.6, 1.4, -1.74, 1.3, 2.8, 0.06, "#1d2a55", { r: 0.02 }));
  const leaf = new THREE.Group();
  leaf.add(built(mat, (b) => { b.box(0.58, 1.38, 0, 1.14, 2.68, 0.09, "#c2703d", { r: 0.03 }); b.box(0.58, 1.9, 0.06, 0.72, 0.9, 0.02, "#d98a52"); b.ball(1.0, 1.3, 0.09, 0.08, "#ffd54a", { glow: 0.5 }); }));
  leaf.position.set(1.02, 0, -1.66);
  group.add(leaf);
  /* đèn treo */
  add((b) => { b.cyl(-0.55, 4.4, -0.45, 0.02, 0.02, 0.5, "#31406e"); b.cone(-0.55, 4.05, -0.45, 0.42, 0.38, "#ff7a59", { seg: 18 }); });
  const bulbMat = new THREE.MeshBasicMaterial({ color: "#8c93a8" });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), bulbMat);
  bulb.position.set(-0.55, 3.84, -0.45);
  group.add(bulb);
  const haloMat = new THREE.MeshBasicMaterial({ color: "#ffd23f", transparent: true, opacity: 0, depthWrite: false });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12), haloMat);
  halo.position.copy(bulb.position);
  group.add(halo);
  /* quạt đứng */
  add((b) => { b.cyl(1.75, 0.06, 0.35, 0.34, 0.38, 0.12, "#31406e"); b.cyl(1.75, 0.65, 0.35, 0.06, 0.06, 1.15, "#31406e"); b.ball(1.75, 1.35, 0.35, 0.18, "#3b4a86"); });
  add((b) => b.torus(1.75, 1.35, 0.58, 0.55, 0.035, "#ffffff", { seg: 26 }));
  const blades = built(mat, (b) => {
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; b.ball(Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0, 0.19, "#4aa8ff", { kz: 0.12, kx: 1.25, rz: a, glow: 0.25 }); }
    b.ball(0, 0, 0.04, 0.09, "#ffcf3d", { glow: 0.4 });
  });
  blades.position.set(1.75, 1.35, 0.55);
  group.add(blades);
  /* loa */
  add((b) => { b.cyl(-1.8, 1.14, -0.95, 0.3, 0.34, 0.66, "#31406e", { seg: 18 }); b.torus(-1.8, 1.47, -0.95, 0.24, 0.035, "#8fe6ff", { rx: Math.PI / 2, glow: 0.9 }); });
  const waveMat = new THREE.MeshBasicMaterial({ color: "#1668d0", transparent: true, opacity: 0, depthWrite: false });
  const waves = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 6, 28), waveMat.clone()); m.position.set(-1.8, 1.14, -0.55); group.add(m); return m; });
  /* camera trên góc tường */
  add((b) => {
    b.box(-1.75, 3.6, -1.7, 0.22, 0.3, 0.12, "#31406e");
    b.ball(-1.75, 3.4, -1.45, 0.27, "#ffffff", { glow: 0.3 });
    b.cyl(-1.75, 3.36, -1.2, 0.13, 0.13, 0.12, "#1d2a55", { rx: Math.PI / 2 });
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: "#8c93a8" }));
  led.position.set(-1.57, 3.56, -1.22);
  group.add(led);
  /* lịch treo tường và cân dưới sàn: chỉ làm một việc riêng */
  const cal = panel(0.95, 1.05, (g, W, H) => {
    round(g, 4, 4, W - 8, H - 8, 22, "#ffffff");
    round(g, 4, 4, W - 8, H * 0.27, 22, "#d23b63");
    fit(g, "LỊCH", W / 2, H * 0.15, W * 0.8, H * 0.15, "#fff");
    fit(g, "THỨ", W / 2, H * 0.47, W * 0.8, H * 0.15, "#14243f");
    fit(g, "BẢY", W / 2, H * 0.72, W * 0.85, H * 0.3, "#14243f");
  }, { alpha: true });
  cal.position.set(0.05, 2.75, -1.7);
  group.add(cal);
  add((b) => { b.box(-0.85, 0.12, 1.3, 0.85, 0.16, 0.72, "#e8eefc", { r: 0.08, glow: 0.25 }); });
  const dial = panel(0.5, 0.24, (g, W, H) => { round(g, 0, 0, W, H, 10, "#123a43"); fit(g, "0.0 kg", W / 2, H / 2, W * 0.86, H * 0.66, "#8fffd0", 900, true); });
  dial.rotation.x = -Math.PI / 2;
  dial.position.set(-0.85, 0.215, 1.45);
  group.add(dial);
  /* hộp mạng (router) */
  add((b) => { b.box(0, 1.02, -1.25, 0.66, 0.2, 0.36, "#1d2a55", { r: 0.05 });
    for (const x of [-0.24, 0.24]) b.cyl(x, 1.33, -1.35, 0.025, 0.025, 0.44, "#1d2a55");
    for (const x of [-0.16, 0, 0.16]) b.ball(x, 1.02, -1.06, 0.035, "#7dffb0", { glow: 1 }); });
  /* người về nhà */
  const me = person(mat, { shirt: "#ffcf3d", pants: "#2f5f9e", hair: "#2b2f55", style: "spike" });
  me.group.scale.setScalar(0.95);
  me.group.visible = false;
  group.add(me.group);

  /* dây mạng: từ hộp mạng tới món, sát tường */
  const cables = {};
  function cable(id) {
    if (cables[id]) return cables[id];
    const a = new THREE.Vector3(0, 1.0, -1.15), b = new THREE.Vector3(...PORT[id]);
    const low = id === "fan" ? 0.12 : Math.min(a.y, b.y) - 0.35;
    const curve = new THREE.CatmullRomCurve3([a, new THREE.Vector3(a.x + (b.x - a.x) * 0.2, low + 0.1, -1.15),
      new THREE.Vector3(a.x + (b.x - a.x) * 0.75, id === "lamp" || id === "camera" ? (a.y + b.y) / 2 : low, id === "fan" ? 0.1 : -1.45), b]);
    const geo = new THREE.TubeGeometry(curve, 48, 0.045, 7, false);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#e8622c" }));
    m.visible = false;
    group.add(m);
    return (cables[id] = { m, total: geo.index.count, k: 0 });
  }
  /* dựng sẵn mọi dây (đang ẩn): sổ tay gán lớp vẽ một lần lúc dựng cảnh, dây tạo sau sẽ không hiện */
  Object.keys(PORT).forEach(cable);
  const state = { lamp: false, fan: false, talk: false, shot: 0 };
  let spin = 0;
  tick((dt, t) => {
    spin += ((state.fan ? 13 : 0) - spin) * Math.min(1, dt * 3);
    blades.rotation.z -= spin * dt;
    bulbMat.color.set(state.lamp ? "#fff3b0" : "#8c93a8");
    haloMat.opacity += ((state.lamp ? 0.34 : 0) - haloMat.opacity) * Math.min(1, dt * 6);
    waves.forEach((w, i) => {
      const k = (t * 0.9 + i / 3) % 1;
      w.scale.setScalar(0.6 + k * 1.1);
      w.material.opacity = state.talk ? (1 - k) * 0.95 : 0;
    });
    led.material.color.set(state.shot > 0 || state.live ? "#ff4466" : "#8c93a8");
    if (state.shot > 0) state.shot -= dt;
    me.tick(t, dt, false);
  });
  return {
    lamp: (on) => (state.lamp = !!on),
    fan: (on) => (state.fan = !!on),
    speak: (on) => (state.talk = !!on),
    look: (on) => (state.live = !!on),
    night(on) { skyColor.color.set(on ? "#1b2466" : d ? "#34418f" : "#7fd0ff"); mat.uniforms.uDim.value = on ? 0.72 : 1; },
    wire(id, on, snap) {
      const c = cable(id);
      if (!on) { c.m.visible = false; c.k = 0; return; }
      c.m.visible = true;
      if (snap || c.k === 1) { c.k = 1; c.m.geometry.setDrawRange(0, c.total); return; }
      c.k = 1;
      tween(600, (k) => c.m.geometry.setDrawRange(0, Math.floor((c.total * k) / 3) * 3), ease.out);
    },
    /* cửa mở, người bước vào; on=false thì ra khỏi phòng */
    home(on, snap) {
      if (on === me.group.visible) return;
      me.group.visible = on;
      me.mood("happy");
      const to = () => { leaf.rotation.y = -1.25 * (on ? 1 : 0); me.group.position.set(on ? 0.75 : 1.6, 0, on ? 0.35 : -1.5); };
      if (snap || !on) return to();
      tween(380, (k) => (leaf.rotation.y = -1.25 * k));
      tween(900, (k) => me.group.position.set(1.6 - 0.85 * k, 0, -1.5 + 1.85 * k), ease.io);
    },
    mood: (m) => me.mood(m),
  };
}
