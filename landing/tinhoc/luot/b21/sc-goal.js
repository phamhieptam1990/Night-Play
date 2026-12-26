/* Cảnh 6: sọt 24 chỗ. while tự dừng khi đủ; for chạy đúng số lần em đoán. Đổi bằng hai nút dưới đáy. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "../b19/sc-base.js";
import { el } from "../core/ui.js";
import { basic, mesh, tag } from "./world.js";
import { GOAL } from "./levels.js";

const COLS = 8, MAX = 40;
const COLOR = ["#ff5d8f", "#ff9d1c", "#8a5cf6", "#e8456c"];

export function goalScene(env) {
  const s = base(env, { seed: 89, area: [-2.1, -1.0, 2.0, 1.2], robot: 0.66 }), { mat, sfx } = env;
  s.group.add(mesh(mat, (b) => {
    b.box(0.2, -0.28, 0, 2.95, 0.1, 1.2, "#c98a4b", { r: 0.04 });
    for (let i = 0; i < GOAL; i++) b.cyl(at(i)[0], -0.215, at(i)[2], 0.13, 0.13, 0.02, "#fff0d0", { seg: 14 });
  }));
  /* 24 chỗ trong sọt (3 hàng x 8), quả dư văng ra hàng ngoài */
  function at(i) {
    const k = i < GOAL ? i : i - GOAL;
    return [0.2 + ((k % COLS) - (COLS - 1) / 2) * 0.34, -0.08, i < GOAL ? -0.36 + Math.floor(i / COLS) * 0.34 : 0.85 + Math.floor(k / COLS) * 0.3];
  }
  const ball = new THREE.SphereGeometry(0.14, 14, 10);
  const fruit = Array.from({ length: MAX }, (_, i) => {
    const m = new THREE.Mesh(ball, basic(i < GOAL ? COLOR[Math.floor(i / COLS)] : "#c0392b"));
    s.group.add(m);
    return m;
  });
  let shown = 0, want = 0, acc = 0;
  s.add({ tick(dt, t) {
    if (shown < want) {
      acc += dt * 28;
      while (acc >= 1 && shown < want) { const m = fruit[shown]; m.visible = true; m.position.set(at(shown)[0], 1.2, at(shown)[2]); shown++; acc--; }
    }
    for (let i = 0; i < shown; i++) fruit[i].position.y += (at(i)[1] - fruit[i].position.y) * (env.reduce ? 1 : Math.min(1, dt * 9));
  } });
  const count = tag(s.group, 0.46, "#7a2f00").move(0.2, 0.85, -0.4);
  s.home(-1.65, 0.1);
  s.box = [-2.05, -0.6, -0.85, 1.75, 1.15, 1.15];
  s.view = { yaw: 0.02, pitch: 0.66 };
  const put = (n) => {
    want = Math.min(n, MAX);
    if (n < shown) { fruit.forEach((m, i) => (m.visible = i < n)); shown = n; }
    count.set(`${n} / ${GOAL}`);
  };
  const kinds = ["while", "for"].map((t, w) => {
    const b = el("button", { type: "button", class: "seg", "data-k": "kind-" + t, text: t, "aria-label": `Dùng vòng ${t}` });
    b.onclick = () => env.change("w", w);
    return b;
  });
  s.tools = el("div", { class: "segs", role: "group", "aria-label": "Chọn loại vòng lặp" }, kinds);
  s.set = (p) => { kinds.forEach((b, w) => b.setAttribute("aria-pressed", String(w === p.w))); fruit.forEach((m) => (m.visible = false)); shown = want = 0; put(0); };
  s.run = async (p, res, me) => {
    s.set(p);
    let turns = 0;
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.line !== 2) return 190;
      turns++;
      put(st.vars.qua);
      sfx.coin();
      s.robot.cheer();
      return 420;
    });
    if (!ok) return null;
    const q = +res.output.trim(), diff = q - GOAL;
    sfx[diff ? "no" : "done"]();
    const head = p.w ? `for chạy đúng ${turns} lần` : `while dừng sau ${turns} vòng`;
    return { ok: !diff, cap: diff ? `${head}: ${q}, ${diff > 0 ? "dư " + diff : "thiếu " + -diff}.` : `${head}: vừa khít 24!` };
  };
  return s;
}
