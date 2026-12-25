/* Trạm 2: ba cần đỏ, lục, lam rót vào một điểm ảnh khổng lồ. Mỗi kênh 0..255. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round, squash } from "../core/kit-nha-may.js";
import { glow } from "../core/fx.js";
import { screen } from "../b04/parts.js";
import { hex } from "./cat.js";

const COL = ["#ff5a52", "#3fd46a", "#5c95ff"], NAME = ["Đỏ", "Lục", "Lam"], X = [-1.55, 0, 1.55], Y0 = 0.75, LEN = 2.3;
const FACTS = { "255,0,0": "Đỏ nguyên chất: (255, 0, 0).", "0,255,0": "Lục nguyên chất: (0, 255, 0).", "0,0,255": "Lam nguyên chất: (0, 0, 255).",
  "255,255,0": "Đỏ cộng lục ra vàng!", "0,255,255": "Lục cộng lam ra xanh lơ!", "255,0,255": "Đỏ cộng lam ra hồng tím!",
  "255,255,255": "Cả ba hết cỡ: trắng.", "0,0,0": "Tắt cả ba: đen." };

export function station2(ctx) {
  const { mat, group, snd, say } = ctx;
  const val = [200, 60, 90];
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.72, 40), new THREE.MeshBasicMaterial({ color: 0 }));
  const ring = built(mat, (b) => b.torus(0, 0, 0, 0.8, 0.1, "#e9d3b0", { seg: 44 }));
  const halo = glow(0xffffff, 3.2, 0.5);
  halo.position.z = -0.3;
  const eye = new THREE.Group();
  eye.add(halo, lens, ring);
  group.add(eye);
  const out = screen(2.3, 1.2);
  group.add(out);
  const stems = X.map((x, i) => {
    group.add(built(mat, (b) => {
      b.box(x, Y0 + LEN / 2, -0.1, 0.34, LEN + 0.3, 0.2, "#10283c", { r: 0.14 });
      b.box(x, Y0 - 0.33, 0.1, 0.9, 0.22, 0.7, "#e9d3b0", { r: 0.08 });
    }));
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 1), new THREE.MeshBasicMaterial({ color: COL[i] }));
    fill.position.set(x, Y0, 0.02);
    const knob = built(mat, (b) => b.box(0, 0, 0, 0.82, 0.4, 0.34, COL[i], { r: 0.16 }));
    const tag = panel(0.82, 0.34, (g, W, H) => fit(g, NAME[i], W / 2, H / 2 + 2, W * 0.9, H * 0.78, "#10283c"));
    tag.position.set(0, 0, 0.19);
    knob.add(tag);
    group.add(fill, knob);
    return { fill, knob };
  });
  let touched = new Set(), solved = false, last = "";
  function paint() {
    val.forEach((v, i) => {
      const h = Math.max(0.001, (v / 255) * LEN);
      stems[i].fill.scale.y = h;
      stems[i].fill.position.y = Y0 + h / 2;
      stems[i].knob.position.set(X[i], Y0 + h, 0.22);
      hots[i].el.setAttribute("aria-valuenow", v);
    });
    lens.material.color.setRGB(val[0] / 255, val[1] / 255, val[2] / 255);
    halo.material.color.copy(lens.material.color);
    out.show([`(${val.join(", ")})`, [hex(val) + " · 24 bit", "#8a3f00"]]);
  }
  function set(i, v) {
    v = Math.max(0, Math.min(255, Math.round(v)));
    if (v > 247) v = 255;
    if (v < 8) v = 0;
    if (v === val[i]) return;
    val[i] = v;
    ctx.hint(false);
    touched.add(i);
    snd("slide", v);
    paint();
    const key = val.join();
    if (FACTS[key] && key !== last) { squash(eye, 0.2); snd("good"); }
    last = key;
    say(FACTS[key] || `${NAME[i]} ${v}. Mỗi kênh từ 0 đến 255.`);
    if (!solved && touched.size === 3) { solved = true; ctx.done(); }
  }
  const atPoint = (i) => (e) => set(i, ((ctx.world(e.clientX, e.clientY, 0.2)[1] - Y0) / LEN) * 255);
  const hots = X.map((x, i) => {
    const h = ctx.hot({ label: `Cần ${NAME[i]}: kéo lên xuống, hoặc phím mũi tên`, key: "ch" + i, at: [x, Y0 + LEN / 2, 0.2], w: 1.3, h: LEN + 0.6,
      drag: atPoint(i), tap: (e) => e.detail && atPoint(i)(e) });
    h.el.setAttribute("role", "slider");
    h.el.setAttribute("aria-valuemin", 0);
    h.el.setAttribute("aria-valuemax", 255);
    h.el.style.touchAction = "none";
    h.el.addEventListener("keydown", (e) => {
      const d = { ArrowUp: 15, ArrowDown: -15, ArrowRight: 1, ArrowLeft: -1, End: 255, Home: -255 }[e.key];
      if (d) { e.preventDefault(); e.stopPropagation(); set(i, val[i] + d); }
    });
    return h;
  });
  return {
    title: "Ba vòi màu", intro: "Kéo ba cần. Pha thử một màu!",
    box: (t) => (t ? [-2.3, 0.15, 0, 2.3, 5.75, 0] : [-2.3, 0.15, 0, 6.6, 3.9, 0]),
    hots,
    layout(t) {
      eye.position.set(t ? -1.3 : 3.5, t ? 4.65 : 2.3, 0);
      out.position.set(t ? 0.95 : 5.6, t ? 4.65 : 2.3, 0);
    },
    enter() {
      val[0] = 200; val[1] = 60; val[2] = 90;
      touched = new Set(); solved = false; last = "";
      paint();
      hots[0].el.classList.add("hint");
    },
    demo: { set },
    get state() { return { rgb: [...val], solved }; },
  };
}
