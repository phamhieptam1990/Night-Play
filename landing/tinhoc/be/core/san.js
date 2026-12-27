/* Sân ô vuông cho robot (b10-b13): ô cỏ so le, ô đang đi tới sáng lên, vũng nước, đích. Ô (c, r): c sang phải, r xuống phía bé. */
import { shape, group, at, ghostColor } from "./world.js";
import { flower } from "./models-more.js";

export const G = -0.73;

export function makeSan(ctx, { cols = 4, rows = 3, C = 0.95, x = 0, z = 0, water = [] } = {}) {
  const pos = (c, r, y = G + 0.09) => [x + (c - (cols - 1) / 2) * C, y, z + (r - (rows - 1) / 2) * C];
  const wet = (c, r) => water.some(([a, b]) => a === c && b === r);
  ctx.add(shape((b) => {
    b.box(x, G + 0.02, z, cols * C + 0.16, 0.06, rows * C + 0.16, "#e2b77c", { r: 0.03 });
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const [px, , pz] = pos(c, r);
      b.box(px, G + 0.06, pz, C - 0.07, 0.06, C - 0.07, (c + r) % 2 ? "#a8e07c" : "#c3ee97", { r: 0.028 });
    }
    for (const [c, r] of water) {
      const [px, , pz] = pos(c, r);
      b.cyl(px, G + 0.095, pz, C * 0.42, C * 0.42, 0.015, "#3fb2ee", { seg: 30, glow: 0.25 });
      for (const [dx, dz, s] of [[0.14, 0.12, 0.1], [-0.16, -0.1, 0.07]]) b.torus(px + dx, G + 0.11, pz + dz, s, 0.012, "#dff4ff", { rx: Math.PI / 2 });
    }
  }));
  const lit = ctx.add(group(shape((b) => {
    const h = (C - 0.1) / 2;
    for (const s of [-1, 1]) {
      b.box(0, 0, s * h, C - 0.06, 0.04, 0.08, "#ffd23f", { r: 0.015, glow: 1 });
      b.box(s * h, 0, 0, 0.08, 0.04, C - 0.06, "#ffd23f", { r: 0.015, glow: 1 });
    }
  })));
  lit.visible = false;
  return {
    C, cols, rows, pos, wet,
    inside: (c, r) => c >= 0 && c < cols && r >= 0 && r < rows,
    light(c, r) {
      lit.visible = c !== undefined;
      if (lit.visible) lit.position.set(...pos(c, r, G + 0.115));
    },
  };
}
/* đồ đặt trên ô, gốc ở mặt ô */
export function prize(kind) {
  if (kind === "hoa") {
    const f = flower(), stem = shape((b) => b.cyl(0, 0.17, 0, 0.03, 0.03, 0.34, "#3aa862", { seg: 8 }));
    f.position.y = 0.42; f.rotation.x = -0.6;
    return group(stem, f);
  }
  return group(shape((b) => {
    if (kind === "tao") {
      b.ball(0, 0.24, 0, 0.23, "#ff4d5e", { ky: 0.95 });
      b.cyl(0, 0.5, 0, 0.022, 0.022, 0.14, "#7a4a2a", { seg: 8 });
      b.ball(0.1, 0.5, 0, 0.09, "#3ec46d", { ky: 0.4, rz: 0.5 });
    } else if (kind === "pin") {
      b.cyl(0, 0.27, 0, 0.18, 0.18, 0.5, "#3ec46d", { seg: 20 });
      b.cyl(0, 0.55, 0, 0.08, 0.08, 0.08, "#cfd9ee", { seg: 14 });
      b.box(0.02, 0.33, 0.18, 0.07, 0.2, 0.03, "#ffe95c", { rz: -0.5, r: 0.006, glow: 1 });
      b.box(-0.02, 0.19, 0.18, 0.07, 0.2, 0.03, "#ffe95c", { rz: -0.5, r: 0.006, glow: 1 });
    } else {
      /* ngôi nhà */
      b.box(0, 0.22, 0, 0.5, 0.42, 0.42, "#ffe2b0", { r: 0.05 });
      b.cone(0, 0.6, 0, 0.47, 0.36, "#ff6f61", { seg: 4, ry: Math.PI / 4 });
      b.box(0, 0.14, 0.22, 0.14, 0.26, 0.02, "#8a5a36", { r: 0.008 });
    }
  }));
}
/* bóng chỗ đặt (chạm vào ô để đặt đồ) */
export const spot = (C) => group(shape((b) => b.torus(0, 0, 0, C * 0.26, 0.025, ghostColor(), { rx: Math.PI / 2, seg: 24 })));
