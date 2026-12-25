/* Sảnh ca đêm của bài 32: sàn gạch tím ngọc, vách tối có cửa sổ trăng sao, đồng hồ, đèn treo. Sáng, không u ám. */
import { base, mesh } from "../core/fn-room.js";

export function hall(env, { w = 4.3, z0 = -1, z1 = 1.3, x = 0, wall = 3.1 } = {}) {
  const s = base(env), { mat } = env;
  s.group.add(mesh(mat, (b) => {
    const d = z1 - z0, cz = (z0 + z1) / 2, n = 6;
    b.box(x, -0.22, cz, w, 0.34, d, "#6f5bd6", { r: 0.12 });
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++)
      b.box(x - w / 2 + (w / n) * (i + 0.5), -0.045, z0 + (d / 3) * (j + 0.5), w / n - 0.05, 0.02, d / 3 - 0.05, (i + j) % 2 ? "#8fe3dc" : "#c9f5ef", { r: 0.005 });
    b.box(x, wall / 2 - 0.1, z0 - 0.14, w - 0.16, wall, 0.14, "#8d7cf0", { r: 0.07 });
    b.box(x, wall - 0.06, z0 - 0.1, w - 0.06, 0.14, 0.24, "#ff7eb0", { r: 0.05 });
    b.box(x, 0.22, z0 - 0.04, w - 0.2, 0.34, 0.08, "#5a48bd", { r: 0.03 });
    for (const dx of [-w * 0.33, w * 0.33]) {
      b.box(x + dx, wall * 0.6, z0 - 0.06, 0.92, 0.98, 0.05, "#fff3c4", { r: 0.04 });
      b.box(x + dx, wall * 0.6, z0 - 0.035, 0.8, 0.86, 0.03, "#2b3a8c", { r: 0.02 });
      for (const [sx, sy] of [[-0.24, 0.24], [0.2, 0.05], [-0.05, -0.22], [0.26, 0.3]]) b.ball(x + dx + sx, wall * 0.6 + sy, z0 - 0.01, 0.022, "#ffffff", { seg: 6, seg2: 4 });
    }
    b.ball(x - w * 0.33 + 0.12, wall * 0.6 + 0.16, z0 - 0.02, 0.13, "#ffe27a");
    b.torus(x + w * 0.02, wall * 0.78, z0 - 0.02, 0.24, 0.05, "#ffd23f");
    b.box(x + w * 0.02, wall * 0.78 + 0.07, z0, 0.04, 0.16, 0.03, "#2b2160", { r: 0.01 });
    b.box(x + w * 0.02 + 0.07, wall * 0.78, z0, 0.16, 0.04, 0.03, "#2b2160", { r: 0.01 });
    for (const dx of [-0.17, 0.17]) b.ball(x + dx * w, wall - 0.34, z0 + 0.2, 0.09, "#fff6a8", { glow: 1 });
  }));
  return s;
}
