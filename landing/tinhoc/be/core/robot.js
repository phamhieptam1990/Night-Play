/* Bạn robot của sân vườn (b10-b13): tròn, màu cam, mắt to, ăng ten; khác hẳn Bit. Gốc ở mặt đất, mặt quay ra +z. */
import { THREE, shape, group, at, blob } from "./world.js";

const ORANGE = "#ff8a4c", DEEP = "#e5602b", FACE = "#2b3558", MINT = "#6ff2c4";

export function robotModel() {
  const body = group(shape((b) => {
    b.ball(0, 0.46, 0, 0.36, ORANGE, { seg: 28, seg2: 20 });
    b.torus(0, 0.34, 0, 0.345, 0.035, "#fff3e6", { rx: Math.PI / 2, seg: 30 });
    b.ball(0, 0.53, 0.2, 0.24, FACE, { kz: 0.78, ky: 0.82, seg: 24, seg2: 16 });
    b.cyl(0, 0.88, 0, 0.022, 0.022, 0.18, FACE, { seg: 8 });
    b.ball(0, 1.0, 0, 0.085, MINT, { glow: 0.9 });
    for (const s of [-1, 1]) {
      b.cyl(s * 0.37, 0.52, 0, 0.1, 0.1, 0.09, DEEP, { rz: Math.PI / 2, seg: 16 });
      b.ball(s * 0.39, 0.33, 0.06, 0.085, "#ffffff");
    }
  }));
  const eyes = group(shape((b) => {
    for (const s of [-1, 1]) {
      b.ball(s * 0.09, 0.56, 0.4, 0.052, MINT, { ky: 1.25, kz: 0.5, glow: 1 });
    }
    b.torus(0, 0.47, 0.39, 0.055, 0.017, MINT, { arc: Math.PI, rz: Math.PI });
  }));
  body.add(eyes);
  const feet = shape((b) => {
    for (const s of [-1, 1]) b.ball(s * 0.17, 0.09, 0.05, 0.13, DEEP, { ky: 0.68, kz: 1.3 });
  });
  const shade = blob(0.66, 0.5, 0.3);
  shade.position.y = 0.012;
  const g = group(shade, feet, body);
  g.userData = { body, eyes };
  return g;
}

/* robot trong cảnh: hop(tới) nhảy từng bước, bump(hướng) vấp vui rồi đứng lại, spin/jump/shake để nhảy múa */
export function makeRobot(ctx, at0, size = 1) {
  const g = robotModel();
  g.scale.setScalar(size);
  ctx.add(g, ...at0);
  const body = g.userData.body;
  let joy = 0;
  ctx.tick((dt, t) => {
    joy = Math.max(0, joy - dt);
    body.position.y = joy > 0 ? Math.abs(Math.sin(joy * 12)) * 0.16 : Math.sin(t * 2.4) * 0.012;
    g.userData.eyes.scale.y = t % 3.6 < 0.12 ? 0.2 : 1;
    g.userData.eyes.position.y = t % 3.6 < 0.12 ? 0.44 : 0;
  });
  const hop = (to, ms = 460, up = 0.34) => {
    const a = g.position.clone(), b = new THREE.Vector3(...to);
    return ctx.tween(ms, (k, raw) => { g.position.lerpVectors(a, b, k); g.position.y += Math.sin(Math.PI * raw) * up; });
  };
  return {
    g,
    hop,
    put: (p) => g.position.set(...p),
    cheer() { joy = 1.3; },
    async bump(to) {
      const a = g.position.clone(), m = a.clone().lerp(new THREE.Vector3(...to), 0.55);
      await hop([m.x, m.y, m.z], 320, 0.22);
      await ctx.tween(520, (k, raw) => (g.rotation.z = Math.sin(raw * Math.PI * 6) * (1 - raw) * 0.4));
      await hop([a.x, a.y, a.z], 420, 0.4);
    },
    spin: (ms = 600) => ctx.tween(ms, (k) => (g.rotation.y = k * Math.PI * 2)),
    jump: (ms = 500) => hop([g.position.x, g.position.y, g.position.z], ms, 0.62),
    shake: (ms = 600) => ctx.tween(ms, (k, raw) => (g.rotation.z = Math.sin(raw * Math.PI * 4) * 0.32), (x) => x),
  };
}
