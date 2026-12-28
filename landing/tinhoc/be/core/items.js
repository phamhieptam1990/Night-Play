/* Món đồ của mỗi bài trong nhà. ITEMS[n] = hàm dựng mô hình khi bài đã xong. Bài mới: thêm một dòng ở đây (thiếu thì hiện ngôi sao). */
import { group, panel, shape, at } from "./world.js";
import { tablet, desktop, CASE } from "./models-pc.js";
import { roundButton, chair, deskLamp, fish, bubble } from "./models-more.js";
import { smile, star, powerIcon } from "./draw2d.js";
import { keyboard } from "./models-pc.js";
import { corded } from "./mouse3d.js";
import { robotModel } from "./robot.js";
import { framed } from "../b08/tranh.js";
import { umbrella, sunHat } from "./do-neu.js";
import { bug, magnifier } from "./bo.js";
import { chest, card, hourglass } from "./an-toan.js";
import { hand } from "./hinh-an-toan.js";
import { gift, ball } from "./models-things.js";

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
  /* chú chuột bên miếng phô mai */
  6: () => {
    const m = corded("#f4f6ff");
    m.scale.setScalar(0.6);
    m.position.set(-0.12, 0.02, 0.05);
    m.rotation.y = 0.35;
    const cheese = shape((b) => {
      b.cone(0.34, 0.2, 0.05, 0.3, 0.34, "#ffc53d", { seg: 3 });
      for (const [x, y] of [[0.3, 0.16], [0.4, 0.24]]) b.ball(x, y, 0.25, 0.05, "#e8940f", { kz: 0.4 });
    });
    return group(m, cheese);
  },
  /* bàn phím nhỏ biết hát */
  7: () => {
    const k = keyboard();
    k.scale.setScalar(0.56);
    k.position.y = 0.08;
    k.rotation.x = 0.35;
    const note = shape((b) => {
      b.ball(0, 0.5, 0, 0.11, "#ff5d73", { ky: 0.8 });
      b.box(0.09, 0.72, 0, 0.04, 0.44, 0.04, "#35436e", { r: 0.01 });
      b.box(0.17, 0.9, 0, 0.18, 0.08, 0.04, "#35436e", { rz: -0.4, r: 0.02 });
    });
    return group(k, note);
  },
  /* khung tranh treo tranh em vẽ (lưu trên máy này) */
  8: () => framed(0.72, 0.56, 0.45),
  /* bánh mì kẹp trên đĩa và bàn chải */
  9: () => group(shape((b) => {
    b.cyl(0, 0.05, 0, 0.42, 0.34, 0.08, "#ffffff", { seg: 26 });
    [["#f0b968", 0.15, 0.3], ["#4fbf72", 0.24, 0.33], ["#ff5d73", 0.32, 0.29]].forEach(([c, y, r]) => b.cyl(0, y, 0, r, r, 0.09, c, { seg: 20 }));
    b.ball(0, 0.4, 0, 0.31, "#f0b968", { ky: 0.5 });
  })),
  10: () => { const r = robotModel(); r.scale.setScalar(0.82); return r; },
  /* bình tưới trong chiếc vòng lặp */
  11: () => group(shape((b) => {
    b.torus(0, 0.5, 0, 0.42, 0.05, "#a98bff", { seg: 40 });
    b.cyl(-0.04, 0.42, 0.04, 0.19, 0.21, 0.32, "#39b6e8", { seg: 20 });
    b.cyl(0.24, 0.5, 0.04, 0.035, 0.06, 0.32, "#39b6e8", { rz: -0.9 });
    b.torus(-0.04, 0.6, 0.04, 0.14, 0.035, "#39b6e8", { arc: Math.PI });
    b.ball(0, 0.93, 0, 0.08, "#ffc53d", { glow: 0.4 });
    b.cyl(0, 0.04, 0, 0.26, 0.3, 0.08, "#ffc53d", { seg: 24 });
  })),
  /* chiếc ô và mũ của luật "nếu... thì..." */
  12: () => {
    const u = umbrella(), h = sunHat();
    u.scale.setScalar(0.34);
    u.position.set(0.1, 0.02, -0.05);
    u.rotation.z = -0.22;
    h.scale.setScalar(0.36);
    h.position.set(-0.2, 0.06, 0.2);
    return group(u, h);
  },
  /* con bọ đã bắt được, ngồi cạnh kính lúp */
  13: () => {
    const b = bug(), m = magnifier();
    b.scale.setScalar(0.75);
    b.position.set(-0.14, 0.02, 0.08);
    m.scale.setScalar(0.8);
    m.position.set(0.22, 0.6, -0.1);
    return group(b, m);
  },
  /* hộp bí mật có khóa */
  14: () => { const c = chest("#8a6cf0", { locked: true }); c.scale.setScalar(0.7); return c; },
  /* biển bàn tay "dừng lại" */
  15: () => {
    const s = card(0.66, 0.66, (g, W) => { g.fillStyle = "#4cb2fa"; g.beginPath(); g.arc(W / 2, W / 2, W * 0.49, 0, 7); g.fill(); hand(g, W / 2, W / 2, W * 0.82); });
    s.position.y = 0.62;
    return group(shape((b) => { b.cyl(0, 0.04, 0, 0.26, 0.3, 0.08, "#35436e", { seg: 20 }); b.cyl(0, 0.2, -0.03, 0.04, 0.04, 0.3, "#35436e"); }), s);
  },
  /* đồng hồ cát và quả bóng của giờ chơi */
  16: () => {
    const h = hourglass(), b = ball();
    h.scale.setScalar(0.66);
    h.position.x = -0.15;
    b.scale.setScalar(0.42);
    b.position.set(0.27, 0, 0.15);
    return group(h, b);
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
