/* Món đồ của mỗi bài trong nhà. ITEMS[n] = hàm dựng mô hình khi bài đã xong. Bài mới: thêm một dòng ở đây (thiếu thì hiện ngôi sao). */
import { group, panel, shape, at } from "./world.js";
import { tablet, desktop, CASE } from "./models-pc.js";
import { gift } from "./models-things.js";
import { roundButton, chair, deskLamp, fish, bubble } from "./models-more.js";
import { smile, star, powerIcon } from "./draw2d.js";

export const ITEMS = {
  1: () => { const t = tablet(CASE.yellow); t.userData.show(smile); t.scale.setScalar(0.62); return t; },
  2: () => { const d = desktop(CASE.blue); d.userData.show(smile); d.userData.power(true); d.scale.setScalar(0.52); return d; },
  /* đèn nút nguồn */
  3: () => {
    const n = roundButton((g, W, H) => powerIcon(g, W, H), "#27b35a", 0.34);
    n.position.y = 0.55;
    return group(shape((b) => { b.cyl(0, 0.05, 0, 0.27, 0.3, 0.1, "#a98bff", { seg: 20 }); b.cyl(0, 0.2, 0, 0.06, 0.06, 0.25, "#35436e"); }), n);
  },
  /* góc học: ghế và đèn */
  4: () => {
    const c = chair(), l = deskLamp();
    c.position.x = -0.24; l.position.x = 0.32;
    l.userData.light(true);
    const g = group(c, l);
    g.scale.setScalar(0.6);
    return g;
  },
  /* bể cá */
  5: () => {
    const f = fish();
    f.position.set(0, 0.2, 0);
    f.scale.setScalar(1.05);
    return group(shape((b) => { b.cyl(0, 0.05, 0, 0.36, 0.38, 0.1, "#ffb13d", { seg: 24 }); b.torus(0, 0.72, 0, 0.3, 0.035, "#bfe6ff", { rx: Math.PI / 2 }); }),
      f, at(bubble(0.42, "#7fd0ff", null, 0.18), 0, 0.42, 0));
  },
};
const C = ["#a98bff", "#4cb2fa", "#3ec46d", "#ff7a85", "#ff9f43"];

function badge() {
  const p = panel(0.34, 0.34, (g, W) => { star(g, W / 2, W / 2, W * 0.49, "#fff"); star(g, W / 2, W / 2, W * 0.38, "#ffb300"); }, { px: 180 });
  return p;
}
/* trạng thái: "soon" hộp quà đóng, "ready" hộp mở ló món đồ, "done" món đồ + sao */
export function lessonThing(n, state) {
  if (state === "soon") { const g = gift(C[n % C.length]); g.scale.setScalar(0.72); return g; }
  const make = ITEMS[n] || (() => group(shape((b) => b.ball(0, 0.4, 0, 0.36, "#ffc53d", { glow: 0.3 }))));
  if (state === "ready") {
    const box = gift("#ff5d9e", "#ffe27a", true);
    box.scale.setScalar(0.74);
    const peek = make();
    peek.scale.multiplyScalar(0.8);
    peek.position.set(0.04, 0.4, 0);
    return group(box, peek);
  }
  const it = make(), s = badge();
  s.position.set(0.4, 0.92, 0.35);
  return group(it, s);
}
