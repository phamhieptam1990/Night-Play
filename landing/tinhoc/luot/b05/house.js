/* Vỏ nhà ống (mỗi tầng một phòng cắt mặt trước), khu phố đêm, trăng sao. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../core/geo.js";
import { nightMaterial } from "../core/mat.js";
import { glow, stars } from "../core/fx.js";

export const FH = 4.3;
export const ROOM = [-3.2, -0.3, -2.7, 3.1, 3.45, 2.3];

const clamp = (v) => Math.max(0, Math.min(1, v));
/* phòng: sàn + tường sau + tường trái, góc tối mềm; spots = chân đồ đạc đổ bóng [x,z,rx,rz] */
export function shell(b, { wall, floor, trim, spots = [], wallH = 3.4, stripes = 0 }) {
  b.grid(6.2, 5.1, 22, 18, floor, (u, v) => [u, 0, v, 0, 1, 0], (u, v) => {
    let k = 0.62 + 0.38 * clamp((u + 3.1) / 0.9) * 1;
    k = Math.min(k, 0.6 + 0.4 * clamp((v + 2.55) / 0.9));
    for (const [x, z, rx, rz] of spots) {
      const d = Math.hypot((u - x) / rx, (v - z) / rz);
      k *= 0.45 + 0.55 * clamp(d - 0.55);
    }
    return k * (1 + 0.07 * (Math.floor((u + 9) / 0.62) % 2));
  });
  const shade = (u, v) => (0.6 + 0.4 * clamp((v + wallH / 2) / 0.8)) * (stripes ? 1 + 0.06 * (Math.floor((u + 9) / stripes) % 2) : 1);
  b.grid(6.2, wallH, 24, 10, wall, (u, v) => [u, v + wallH / 2, -2.55, 0, 0, 1],
    (u, v) => shade(u, v) * (0.68 + 0.32 * clamp((u + 3.1) / 0.8)));
  b.grid(5.1, wallH, 18, 10, wall, (u, v) => [-3.1, v + wallH / 2, -u, 1, 0, 0],
    (u, v) => shade(u, v) * (0.68 + 0.32 * clamp((2.55 - u) / 0.8)) * 0.92);
  b.box(0, -0.17, 0, 6.5, 0.32, 5.35, trim, { r: 0.08 });
  b.box(0, 0.09, -2.5, 6.2, 0.18, 0.09, trim);
  b.box(-3.05, 0.09, 0, 0.09, 0.18, 5.1, trim);
  b.box(0, wallH + 0.04, -2.62, 6.5, 0.14, 0.24, trim);
  b.box(-3.17, wallH + 0.04, 0, 0.24, 0.14, 5.3, trim);
  b.box(-3.2, wallH / 2, -2.65, 0.3, wallH, 0.3, trim);
}

/* cửa sổ nhìn ra đêm (trên tường trái hoặc sau) */
export function windowAt(b, x, y, z, side, trim, w = 1.3, h = 1.2) {
  const s = side === "left";
  const bx = (dx, dy, sw, sh, col, o, t = 0.08) =>
    b.box(s ? x : x + dx, y + dy, s ? z - dx : z, s ? t : sw, sh, s ? sw : t, col, o);
  bx(0, 0, w, h, "#27407c", { r: 0, glow: 0.55 }, 0.04);
  bx(0, h / 2, w + 0.16, 0.1, trim); bx(0, -h / 2, w + 0.26, 0.13, trim);
  bx(-w / 2, 0, 0.1, h, trim); bx(w / 2, 0, 0.1, h, trim); bx(0, 0, 0.06, h, trim);
  bx(w * 0.24, h * 0.22, 0.14, 0.14, "#fff3c4", { glow: 1 }, 0.1);
}

export function neighborhood(floors) {
  const root = new THREE.Group(), b = new Builder(), lights = [];
  const right = [0.864, -0.503], bottom = -(floors - 1) * FH - 1.2;
  let seed = 11;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const tones = ["#46508a", "#3d477c", "#525a96", "#3a4474", "#4a4f88"];
  [[-9.6, -2], [9.4, -3], [-14, -12], [-7, -15], [0, -17], [7, -14], [14, -11], [-20, -8], [20, -9]].forEach(([s, back], n) => {
    const x = right[0] * s + 0.5 * back, z = right[1] * s + 0.86 * back;
    const top = n < 2 ? 2 - n * 3 : 5 - rnd() * (n % 2 ? 30 : 14), h = top - bottom, w = n < 2 ? 3.6 : 4 + rnd() * 2;
    b.box(x, bottom + h / 2, z, w, h, 2.4, tones[n % 5], { r: 0.12 });
    b.box(x, top + 0.12, z, w + 0.3, 0.24, 2.7, "#2c335c", { r: 0.08 });
    b.box(x + w * 0.2, top + 0.6, z, 0.9, 0.75, 0.9, "#38416e", { r: 0.2 });
    for (let y = top - 1.1; y > bottom + 0.6; y -= 1.75)
      for (let k = -1; k <= 1; k += 2) lights.push([x + k * w * 0.22, y, z + 1.23]);
  });
  b.box(0, bottom - 0.6, 0, 44, 0.8, 30, "#272d55", { r: 0 });
  const mat = nightMaterial();
  root.add(b.mesh(mat));
  const win = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshBasicMaterial(), lights.length);
  const m = new THREE.Matrix4(), off = new THREE.Color("#1a2148"), warm = new THREE.Color("#b7925f"), c = new THREE.Color();
  const order = lights.map((_, i) => i).sort(() => rnd() - 0.5);
  lights.forEach((p, i) => { win.setMatrixAt(i, m.makeTranslation(...p)); win.setColorAt(i, off); });
  root.add(win);

  const sky = new THREE.Group();
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.85, 28), new THREE.MeshBasicMaterial({ color: 0xfff1c9 }));
  const halo = glow(0x9fb8ff, 6.5, 0.45);
  moon.position.set(3.6, 6.4, -15);
  halo.position.copy(moon.position);
  sky.add(halo, moon, stars(150, { x0: -26, w: 52, y0: -16, h: 34, z: -20 }));
  root.add(sky);

  const level = new Float32Array(lights.length);
  let lit = 0;
  return {
    root, sky,
    /* share 0..1 phần cửa sổ cả phố đã có điện */
    power(share) { lit = Math.round(share * lights.length * 0.45); },
    tick(dt) {
      let dirty = false;
      order.forEach((i, rank) => {
        const t = rank < lit ? 1 : 0;
        if (Math.abs(level[i] - t) < 0.01) return;
        level[i] += (t - level[i]) * Math.min(1, dt * (1 + (rank % 7) * 0.5));
        win.setColorAt(i, c.copy(off).lerp(warm, level[i]));
        dirty = true;
      });
      if (dirty) win.instanceColor.needsUpdate = true;
    },
  };
}
