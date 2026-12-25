/* Máy hàm dùng chung (b26-b28): thân máy, mỗi tham số một phễu, bảng tên, màn nhỏ, ống ra bên phải và khay hứng.
   Toạ độ trả về là toạ độ CỤC BỘ của máy (cộng vị trí group nếu máy không đứng ở gốc). Dựng trên kit-nha-may. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, round, fit, blob, textCrate, tween, squash } from "./kit-nha-may.js";

const DARK = "#12353d";
const screen = (w, h) => panel(w, h, null, { px: 220 });
function write(p, text, bg = DARK, ink = "#eafff8", mono = true) {
  p.redraw((g, W, H) => {
    round(g, 0, 0, W, H, H * 0.28, bg);
    fit(g, String(text), W / 2, H / 2 + H * 0.02, W * 0.92, H * 0.68, ink, 900, mono);
  });
}

export function fnMachine(mat, { name = "f", params = ["x"], color = "#ff9f43", w, pipe = true, funnel = true } = {}) {
  const n = params.length, W = w || Math.max(1.9, n * 0.82 + 0.3), g = new THREE.Group(), body = new THREE.Group();
  const fx = (i) => (i - (n - 1) / 2) * Math.min(0.82, (W - 0.3) / Math.max(1, n));
  body.add(built(mat, (b) => {
    b.box(0, 0.79, 0, W, 1.3, 0.9, color, { r: 0.2 });
    for (const x of [-W * 0.34, W * 0.34]) b.cyl(x, 0.08, 0.1, 0.13, 0.17, 0.14, "#1d3a42");
    if (funnel) params.forEach((_, i) => {
      b.cyl(fx(i), 1.57, 0, 0.33, 0.16, 0.28, "#e9f4f2", { seg: 18 });
      b.torus(fx(i), 1.71, 0, 0.33, 0.045, "#9cc4c0", { rx: Math.PI / 2 });
    });
    if (pipe) {
      b.cyl(W / 2 + 0.2, 0.7, 0.1, 0.17, 0.17, 0.4, "#c5dbd8", { rz: Math.PI / 2 });
      b.torus(W / 2 + 0.4, 0.7, 0.1, 0.18, 0.05, "#31535c", { ry: Math.PI / 2 });
      b.box(W / 2 + 0.56, 0.08, 0.16, 0.72, 0.1, 0.72, "#e8b26f", { r: 0.04 });
    }
  }));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), new THREE.MeshBasicMaterial({ color: "#8aa4a8" }));
  lamp.position.set(-W / 2 + 0.16, 1.36, 0.47);
  const front = screen(W * 0.82, 0.46), note = screen(W * 0.82, 0.4);
  front.position.set(0, 0.99, 0.462);
  note.position.set(0, 0.47, 0.462);
  body.add(lamp, front, note);
  const labels = funnel ? params.map((p, i) => {
    const t = screen(0.36, 0.28);
    t.position.set(fx(i), 1.36, 0.475);
    body.add(t);
    write(t, p, "#fff3b0", "#3a2000");
    return t;
  }) : [];
  const shade = blob(W, 0.95);
  shade.position.y = 0.012;
  g.add(body, shade);
  const api = {
    group: g, body, W, params,
    funnel: (i) => [fx(i), 1.98, 0.02],
    mouth: (i = 0) => [fx(i), 1.55, 0],
    out: [W / 2 + 0.56, 0.43, 0.3],
    title(text) { write(front, text, "#ffffff", "#0d3138"); },
    note(text, bad) { note.visible = text !== ""; if (text !== "") write(note, text, bad ? "#a80f35" : DARK); },
    lamp(state) { lamp.material.color.set({ run: "#ffd23f", ok: "#2fd36c", bad: "#ff3b5c" }[state] || "#8aa4a8"); },
    mark(i, state) { if (labels[i]) write(labels[i], params[i], state === "bad" ? "#a80f35" : "#fff3b0", state === "bad" ? "#fff" : "#3a2000"); },
    shake(bad) {
      tween(560, (k, raw) => { body.rotation.z = Math.sin(raw * 30) * (1 - raw) * (bad ? 0.1 : 0.025); }, (k) => k);
      squash(body, bad ? 0.12 : 0.15);
    },
  };
  api.title(`${name}(${params.join(", ")})`);
  api.note("");
  return api;
}

/* viên giá trị: hộp nhỏ có chữ; clear() gỡ cả loạt và trả bộ nhớ */
export function tokens(parent, mat) {
  const list = new Set();
  const drop = (t) => {
    parent.remove(t);
    t.traverse((o) => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } });
    list.delete(t);
  };
  return {
    make(text, at, { color = "#fff1cf", w, h = 0.48, ink } = {}) {
      const s = String(text), t = textCrate(mat, s, { w: w || Math.max(0.5, Math.min(1.5, 0.22 + s.length * 0.16)), h, d: 0.36, color, ink });
      t.position.set(...at);
      parent.add(t);
      list.add(t);
      return t;
    },
    drop,
    clear() { [...list].forEach(drop); },
  };
}
