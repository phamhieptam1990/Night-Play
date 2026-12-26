/* Cờ dừng của bàn thử: cờ tam giác cắm trên bệ, và bảng soi biến hiện khi chương trình đứng ở cờ. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, round, fit, blob, tween, squash } from "./kit-nha-may.js";

export function benchFlag(mat) {
  const g = new THREE.Group(), pole = new THREE.Group();
  pole.add(built(mat, (b) => {
    b.cyl(0, 0.75, 0, 0.035, 0.035, 1.5, "#31535c");
    b.ball(0, 1.53, 0, 0.07, "#ffd23f");
    b.cyl(0, 0.06, 0, 0.2, 0.26, 0.12, "#246f68");
  }));
  const cloth = panel(0.78, 0.52, (c, W, H) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(W, H / 2);
    c.lineTo(0, H);
    c.closePath();
    c.fillStyle = "#d1123f";
    c.fill();
    fit(c, "DỪNG", W * 0.34, H / 2, W * 0.6, H * 0.34);
  });
  cloth.position.set(0.42, 1.18, 0);
  pole.add(cloth);
  const shade = blob(0.5, 0.5);
  shade.position.y = 0.012;
  g.add(pole, shade);
  let t = 0;
  return {
    group: g,
    plant(at) {
      g.visible = true;
      g.position.set(at[0], at[1] + 0.8, at[2]);
      return tween(360, (k) => { g.position.y = at[1] + 0.8 * (1 - k); }).then(() => squash(pole, 0.15));
    },
    hide() { g.visible = false; },
    tick(dt) { t += dt; cloth.rotation.y = Math.sin(t * 3) * 0.18; },
  };
}

/* bảng soi: show(["diem = 8", "8 > 8 : Sai"]) , show(null) để ẩn */
export function benchProbe(group, { x = 0, y = 2, z = 0.4, w = 2.2, h = 1 } = {}) {
  const m = panel(w, h, null, { px: 180 });
  m.position.set(x, y, z);
  m.visible = false;
  group.add(m);
  return {
    mesh: m,
    show(lines, title = "soi biến") {
      m.visible = !!lines;
      if (!lines) return;
      m.redraw((g, W, H) => {
        round(g, 0, 0, W, H, H * 0.14, "#ffc233");
        round(g, H * 0.05, H * 0.05, W - H * 0.1, H * 0.9, H * 0.11, "#fffdf2");
        fit(g, title, W / 2, H * 0.18, W * 0.9, H * 0.17, "#7a4a00");
        const row = (H * 0.66) / lines.length;
        lines.forEach((t, i) => fit(g, t, W / 2, H * 0.3 + row * (i + 0.5), W * 0.9, Math.min(row * 0.85, H * 0.34), "#0c2633", 900, true));
      });
      squash(m, 0.2);
    },
  };
}
