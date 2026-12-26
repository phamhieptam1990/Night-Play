/* Nền "chợ ga" của hai bài hạt chữ: mái bạt sọc, cờ dây, gạch sân ga, đồi xa. kind "market" (b24) | "yard" (b25). */
import { mesh } from "./train-world.js";

const LOOK = {
  market: { floor: "#9fe3d0", edge: "#4fb9a8", a: "#ff5f8f", b: "#ffffff", hill: ["#c4b5f7", "#aee3f0"], box: ["#ffd23f", "#8b5cf6", "#1fb6e8"] },
  yard: { floor: "#ffd9a0", edge: "#f08a54", a: "#1aa7a0", b: "#fff3c4", hill: ["#ffc2a8", "#ffd9e6"], box: ["#ff5f8f", "#17bf8f", "#8b5cf6"] },
};

export function beadWorld(parent, mat, kind = "market") {
  const c = LOOK[kind] || LOOK.market;
  let s = kind === "yard" ? 911 : 373;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const g = mesh(mat, (b) => {
    b.box(0, -0.62, -0.9, 40, 0.4, 5.2, c.floor, { r: 0.15, glow: 0.2 });
    b.box(0, -0.9, -0.9, 40, 0.2, 5.4, c.edge, { r: 0.08 });
    for (let i = -16; i <= 16; i++) b.box(i * 1.3, -0.4, -0.9, 0.05, 0.02, 5, c.edge, { r: 0 });
    /* chồng hộp hàng hai bên */
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const x = side * (5.6 + rnd() * 3.4), h = 0.5 + rnd() * 0.5;
        b.box(x, -0.42 + h / 2, -2.4 - rnd(), 0.8, h, 0.7, c.box[k % 3], { r: 0.1, glow: 0.2 });
      }
    }
    for (let i = 0; i < 40; i++) b.ball(-10 + rnd() * 20, -0.38, -0.2 + rnd() * 1.8, 0.05, c.box[i % 3], { glow: 0.3, seg: 6, seg2: 4 });
  });
  /* đồi xa, mái bạt, dây cờ là lưới riêng: trời tối phải sẫm hẳn để câu dẫn chữ trắng đọc được trên chúng */
  const hills = mesh(mat, (b) => {
    for (let i = 0; i < 13; i++) b.ball(-18 + i * 3, -1.5, -9 - (i % 2), 1.9 + rnd() * 0.5, c.hill[i % 2], { ky: 0.55, seg: 20, seg2: 10, glow: 0.2 });
    /* dây cờ tam giác võng phía sau, máy hẹp vẫn thấy */
    for (let i = 0; i <= 26; i++) {
      const x = -7.8 + i * 0.6, sag = ((i % 9) - 4.5) ** 2 / 46, y = 4.35 + sag;
      b.cone(x, y - 0.2, -3, 0.17, 0.36, [c.a, c.box[0], c.box[1], c.box[2]][i % 4], { rz: Math.PI, seg: 4, glow: 0.45 });
      b.ball(x, y, -3, 0.045, "#2b7fb8", { seg: 6, seg2: 4 });
    }
    /* mái bạt sọc ở hai góc trên, thấp hơn chữ; cột chống */
    for (const side of [-1, 1]) {
      const x0 = side * 6.6;
      b.cyl(x0 - side * 1.5, 1.3, -3.4, 0.08, 0.08, 3.6, "#2b7fb8", { seg: 8 });
      for (let i = 0; i < 7; i++) {
        const x = x0 + (i - 3) * 0.55, col = i % 2 ? c.b : c.a;
        b.box(x, 3.2, -3.4, 0.55, 0.5, 0.2, col, { r: 0.05, glow: 0.4 });
        b.ball(x, 2.92, -3.4, 0.27, col, { ky: 0.7, glow: 0.4, seg: 10, seg2: 7 });
      }
    }
  });
  const far = mat.clone();
  hills.material = far;
  const night = mat.clone(), dark = matchMedia("(prefers-color-scheme: dark)");
  g.material = night;
  const sky = () => {
    night.uniforms.uAmb.value.setRGB(...(dark.matches ? [0.24, 0.32, 0.6] : [0.78, 0.78, 0.78]));
    night.uniforms.uSun.value.setRGB(...(dark.matches ? [0.12, 0.16, 0.3] : [0.46, 0.42, 0.32]));
    night.uniforms.uDim.value = dark.matches ? 0.8 : 1;
  };
  const farSky = () => {
    far.uniforms.uAmb.value.copy(night.uniforms.uAmb.value);
    far.uniforms.uSun.value.copy(night.uniforms.uSun.value);
    far.uniforms.uDim.value = dark.matches ? 0.42 : 1;
  };
  dark.addEventListener?.("change", () => { sky(); farSky(); });
  sky();
  farSky();
  g.layers.mask = hills.layers.mask = parent.layers.mask;
  parent.add(g, hills);
  return g;
}
