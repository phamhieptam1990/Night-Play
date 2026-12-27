/* Bit 3D: chim cánh cụt đeo tai nghe xanh (dựng theo assets/rp/cyber-fox.svg). Đứng bám màn hình (con của máy ảnh), nhìn theo ngón tay. */
import { THREE, shape, group, at, blob } from "./world.js";

const NAVY = "#24628c", NAVY2 = "#1b4a6b", WHITE = "#f4fbff", ORANGE = "#ff9f2e", BLUE = "#4cb2fa", DARK = "#20143a";

export function bitModel() {
  const root = new THREE.Group(), body = new THREE.Group();
  body.add(shape((b) => {
    b.ball(0, 1.3, 0, 1, NAVY, { ky: 1.17, kz: 0.88, seg: 30, seg2: 22 });
    b.ball(0, 0.92, 0.36, 0.74, WHITE, { ky: 1.02, kz: 0.76, seg: 24, seg2: 18 });
    for (const x of [-0.31, 0.31]) b.ball(x, 1.66, 0.55, 0.45, WHITE, { ky: 1.08, kz: 0.66, seg: 22, seg2: 16 });
    b.ball(0, 1.42, 0.55, 0.5, WHITE, { ky: 0.8, kz: 0.66, seg: 22, seg2: 16 });
    for (const x of [-0.56, 0.56]) b.ball(x, 1.4, 0.8, 0.13, "#ff8fb3", { ky: 0.65, kz: 0.35, ry: x * 0.8, glow: 0.3 });
    /* hình </> trên bụng */
    for (const s of [-1, 1]) {
      b.box(s * 0.22, 0.8, 1.0, 0.17, 0.06, 0.05, BLUE, { rz: s * -0.75, r: 0.02 });
      b.box(s * 0.22, 0.66, 0.98, 0.17, 0.06, 0.05, BLUE, { rz: s * 0.75, r: 0.02 });
    }
    b.box(0, 0.73, 1.02, 0.055, 0.3, 0.05, BLUE, { rz: -0.35, r: 0.02 });
    b.torus(0, 1.66, 0, 1.03, 0.09, BLUE, { arc: Math.PI, seg: 36 });
    for (const x of [-1.01, 1.01]) {
      b.cyl(x, 1.62, 0, 0.3, 0.3, 0.24, BLUE, { rz: Math.PI / 2, seg: 20 });
      b.cyl(x * 1.14, 1.62, 0, 0.17, 0.17, 0.08, "#bfe6ff", { rz: Math.PI / 2, seg: 16 });
    }
    b.cone(0, 2.55, 0, 0.09, 0.22, NAVY2, { rz: -0.4 });
  }));
  for (const x of [-0.42, 0.42]) root.add(shape((b) => b.ball(x, 0.12, 0.35, 0.3, ORANGE, { ky: 0.42, kz: 1.3 })));
  /* mỏ trên và mỏ dưới (mỏ dưới há khi nói) */
  const beak = group(shape((b) => b.cone(0, 0, 0, 0.2, 0.34, ORANGE, { rx: Math.PI / 2, ky: 0.62, seg: 16 })));
  at(beak, 0, 1.47, 1.04);
  const jaw = group(shape((b) => b.cone(0, -0.05, -0.02, 0.14, 0.24, "#e8791a", { rx: Math.PI / 2, ky: 0.5, seg: 14 })));
  at(jaw, 0, 1.41, 1.0);
  const inside = shape((b) => b.ball(0, 0, 0, 0.12, "#5a1c3c", { kz: 0.4 }));
  at(inside, 0, 1.38, 0.98);
  body.add(inside, beak, jaw);
  const eyes = [-0.33, 0.33].map((x) => {
    const open = group(shape((b) => {
      b.ball(0, 0, 0, 0.17, DARK, { ky: 1.15, kz: 0.5, seg: 18 });
      b.ball(0.055, 0.075, 0.085, 0.058, "#ffffff", { glow: 1 });
      b.ball(-0.055, -0.07, 0.082, 0.028, "#ffffff", { glow: 1 });
    }));
    const happy = shape((b) => b.torus(0, -0.05, 0.02, 0.15, 0.04, DARK, { arc: Math.PI }));
    const sleepy = shape((b) => b.torus(0, 0.03, 0.02, 0.15, 0.035, DARK, { arc: Math.PI, rz: Math.PI }));
    const e = at(group(open, happy, sleepy), x, 1.73, 0.89);
    happy.visible = sleepy.visible = false;
    body.add(e);
    return { e, open, happy, sleepy, x };
  });
  const flips = [-1, 1].map((s) => {
    const p = at(new THREE.Group(), s * 0.9, 1.35, 0.05);
    p.add(shape((b) => b.ball(s * 0.13, -0.4, 0, 0.24, NAVY2, { ky: 2.3, kz: 0.8, rz: s * 0.28, seg: 18 })));
    p.rotation.z = s * 0.12;
    body.add(p);
    return p;
  });
  const shade = blob(1.7, 0.9, 0.26);
  shade.position.y = 0.02;
  root.add(shade, body);
  return { root, body, eyes, flips, jaw, inside };
}

export function createBit(world) {
  const m = bitModel();
  const anchor = new THREE.Group();
  anchor.add(m.root);
  world.camera.add(anchor);
  const D = 9, v = new THREE.Vector3();
  let mood = "", until = 0, now = 0, blink = 0, waveT = 0, jumpT = -1, talking = () => false, px = null, py = null, spot = null;
  addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
  addEventListener("pointerdown", (e) => { px = e.clientX; py = e.clientY; }, { passive: true, capture: true });

  function place() {
    const L = world.layout(), t = spot || L.bit, cam = world.camera;
    cam.updateMatrixWorld();
    v.set((t.x / L.W) * 2 - 1, -(t.y / L.H) * 2 + 1, 0.5).applyMatrix4(cam.projectionMatrixInverse);
    v.multiplyScalar(-D / v.z);
    anchor.position.copy(v);
    const wpp = (2 * D * Math.tan((cam.fov * Math.PI) / 360)) / L.H;
    anchor.scale.setScalar((t.s * wpp) / 2.75);
    return { x: t.x, y: t.y - t.s * 0.62, s: t.s };
  }
  const setEyes = (kind) => m.eyes.forEach((o) => {
    o.happy.visible = kind === "happy";
    o.sleepy.visible = kind === "sleepy" || kind === "rub";
    o.open.visible = kind !== "happy" && !o.sleepy.visible;
  });
  world.stage.onTick((dt, t) => {
    now = t;
    const head = place();
    if (mood && t > until) { mood = ""; setEyes(""); }
    const calm = world.reduce;
    /* thở, nghiêng đầu theo ngón tay */
    const dx = px === null ? 0 : Math.max(-1, Math.min(1, (px - head.x) / 320));
    const dy = py === null ? 0 : Math.max(-1, Math.min(1, (py - head.y) / 320));
    m.body.rotation.y += (dx * 0.34 - m.body.rotation.y) * Math.min(1, dt * 6);
    m.body.rotation.x += (dy * 0.12 - m.body.rotation.x) * Math.min(1, dt * 6);
    m.body.scale.y = 1 + (calm ? 0 : Math.sin(t * 2.2) * 0.012);
    blink -= dt;
    if (blink < -0.13) blink = 2 + Math.random() * 3;
    const big = mood === "wow" ? 1.28 : 1;
    m.eyes.forEach((o) => {
      o.e.position.x = o.x + dx * 0.045;
      o.e.position.y = 1.73 - dy * 0.035;
      o.e.scale.set(big, (mood === "squint" ? 0.28 : blink < 0 && !mood ? 0.12 : 1) * big, 1);
    });
    const open = mood === "wow" ? 0.55 : talking() ? 0.18 + Math.abs(Math.sin(t * 13)) * 0.35 : 0;
    m.jaw.rotation.x += (open - m.jaw.rotation.x) * Math.min(1, dt * 18);
    m.inside.scale.setScalar(0.5 + m.jaw.rotation.x * 2);
    waveT = Math.max(0, waveT - dt);
    const w = waveT > 0 ? 2.4 + Math.sin(t * 11) * 0.45 : 0.12;
    const rub = mood === "rub";
    m.flips[1].rotation.z += ((rub ? 2.0 + Math.sin(t * 9) * 0.18 : w) - m.flips[1].rotation.z) * Math.min(1, dt * 12);
    m.flips[0].rotation.z = rub ? -2.0 - Math.sin(t * 9) * 0.18 : mood === "happy" && !calm ? -0.6 - Math.abs(Math.sin(t * 9)) * 0.9 : -0.12;
    m.flips.forEach((f) => (f.position.z = rub ? 0.75 : 0.05));
    let y = 0;
    if (jumpT >= 0) {
      jumpT += dt / 0.55;
      y = Math.sin(Math.PI * Math.min(1, jumpT)) * 0.55;
      if (jumpT >= 1) jumpT = -1;
    }
    m.root.position.y = calm ? 0 : y;
  });
  return {
    /* happy | wow | sleepy | squint | rub | "" */
    mood(kind, ms = 1600) {
      mood = kind;
      until = now + ms / 1000;
      setEyes(kind);
    },
    cheer() { this.mood("happy", 1800); jumpT = 0; },
    wave(ms = 2200) { waveT = ms / 1000; },
    jump() { jumpT = 0; },
    talks: (f) => (talking = f),
    moveTo: (s) => (spot = s),
    set visible(on) { anchor.visible = on; },
    get shown() { return anchor.visible; },
  };
}
