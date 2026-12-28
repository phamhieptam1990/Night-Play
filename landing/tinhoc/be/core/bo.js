/* Con bọ dễ thương (bài "Bắt bọ"): lưng tròn chấm bi, mắt to, chân ngắn. Gốc ở mặt đất, mặt quay ra +z; userData.wiggle(t). */
import { shape, group, at } from "./world.js";

export function bug(c = "#7ed957", spot = "#3a9a3f") {
  const body = group(shape((b) => {
    b.ball(0, 0.3, -0.06, 0.34, c, { ky: 0.8, kz: 1.05, seg: 24, seg2: 16 });
    for (const [x, y, z] of [[-0.18, 0.51, -0.06], [0.17, 0.52, -0.14], [0, 0.56, 0.1]]) b.ball(x, y, z, 0.075, spot, { ky: 0.45 });
    b.ball(0, 0.33, 0.3, 0.23, "#ffe27a", { seg: 20, seg2: 14 });
    for (const s of [-1, 1]) {
      b.ball(s * 0.095, 0.4, 0.48, 0.085, "#ffffff", { glow: 0.6 });
      b.ball(s * 0.095, 0.4, 0.555, 0.045, "#20143a");
      b.cyl(s * 0.13, 0.61, 0.28, 0.018, 0.018, 0.24, "#35436e", { rz: -s * 0.45, seg: 6 });
      b.ball(s * 0.19, 0.73, 0.28, 0.055, "#ff7a85", { glow: 0.3 });
    }
    /* đường rẽ giữa hai cánh */
    b.torus(0, 0.3, -0.06, 0.34, 0.014, spot, { arc: Math.PI * 0.62, rz: Math.PI * 0.5, ry: Math.PI / 2, ky: 0.81, seg: 24 });
    b.torus(0, 0.28, 0.515, 0.065, 0.017, "#c4455f", { arc: Math.PI, rz: Math.PI });
  }));
  const legs = group(shape((b) => {
    for (const s of [-1, 1]) for (const z of [-0.22, 0.02, 0.24]) b.ball(s * 0.27, 0.09, z, 0.095, spot, { ky: 0.7 });
  }));
  const g = group(legs, body);
  g.userData.wiggle = (t) => { body.rotation.z = Math.sin(t * 7) * 0.09; legs.position.y = Math.abs(Math.sin(t * 9)) * 0.025; };
  return g;
}
/* kính lúp: gốc ở tâm mắt kính */
export function magnifier() {
  return group(shape((b) => {
    b.torus(0, 0, 0, 0.3, 0.055, "#4cb2fa", { seg: 32 });
    b.torus(-0.07, 0.08, 0.01, 0.16, 0.022, "#ffffff", { arc: 1.3, rz: 1.5 });
    b.cyl(0.33, -0.33, 0, 0.065, 0.065, 0.36, "#8a5a36", { rz: Math.PI / 4, seg: 12 });
  }));
}
