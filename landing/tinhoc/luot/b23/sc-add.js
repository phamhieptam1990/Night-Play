/* Cảnh 1-2: insert vào giữa (chạm khe hoặc kéo toa mới xuống); insert ngoài phạm vi thì dính đầu hoặc đuôi. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { trainScene, picks } from "../core/train-scene.js";
import { mesh } from "../core/train-world.js";
import { PITCH } from "../core/train.js";
import { tag } from "../b19/world.js";
import { BASE, SMALL } from "./levels.js";

export function insertScene(env) {
  const s = trainScene(env, { slots: 5, top: 2.75 }), { train, pointer } = s;
  train.set(BASE);
  /* toa mới chờ trên cần cẩu */
  const spare = new THREE.Group();
  spare.add(mesh(env.mat, (b) => {
    b.box(0, 0, 0, 0.82, 0.58, 0.5, "#ff5d8f", { r: 0.09, glow: 0.3 });
    b.box(0, 0.34, 0, 0.86, 0.09, 0.56, "#fff6e0", { r: 0.04, glow: 0.3 });
    b.cyl(0, 0.7, 0, 0.02, 0.02, 0.62, "#2d4b63", { seg: 6 });
  }));
  tag(spare, 0.54, "#0b2c44").move(0, 0, 0.32).set("5");
  s.group.add(spare);
  const home = () => { const b = s.box; spare.position.set((b[0] + b[3]) / 2 + 0.4, 2.15, 0.2); };
  s.onLayout(home);
  const gap = (k) => { const p = train.spot(k); return [p[0] - PITCH / 2, p[1] + 0.5, p[2] + 0.4]; };
  const choose = (k) => { env.put({ k }); env.play(); };
  s.hots = BASE.concat(0).map((v, k) => ({ key: "gap" + k, label: `Chen vào chỗ ${k}`, size: 0.62, at: () => gap(k), tap: () => choose(k), hint: k === 2 }));
  let dragging = false;
  s.hots.push({
    key: "spare", label: "Kéo toa số 5 xuống một khe", size: 1, at: () => [spare.position.x, spare.position.y, spare.position.z],
    tap: () => env.say("Kéo toa này xuống một khe, hoặc chạm vào khe."),
    drag: (e) => {
      const [x0, y0] = env.project(...gap(0)), [x4] = env.project(...gap(BASE.length));
      dragging = true;
      const k = Math.max(0, Math.min(BASE.length, Math.round(((e.clientX - x0) / (x4 - x0)) * BASE.length)));
      const t = Math.max(0, Math.min(1, (e.clientY - (y0 - 110)) / 110));
      spare.position.set(gap(k)[0], 2.15 - t * 1.2, 0.5);
      spare.userData.k = k;
    },
    drop: (e, cancel) => { if (!dragging) return; dragging = false; const k = spare.userData.k; home(); if (!cancel) choose(k); },
  });
  s.bar = picks(env, "Chỗ chen", BASE.concat(0).map((v, k) => ["k" + k, `chỗ ${k}`, `insert(${k}, 5)`]), (key) => choose(+key.slice(1)));
  s.tools = s.bar;
  const press = (k) => Object.values(s.bar.buttons).forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
  s.set = (p) => { train.set(BASE); train.mark(-1); pointer.at(null); spare.visible = true; home(); press(p.k); };
  s.run = async (p, res, me) => {
    if (p.k === null) return null;
    train.set(BASE);
    spare.visible = false;
    env.line(1);
    env.sfx.gate(true);
    await train.to(res.vars.A);
    if (!env.live(me)) return null;
    env.line(-1);
    train.mark(p.k);
    pointer.at(train.spot(p.k), `A[${p.k}]`);
    env.sfx.yes();
    const moved = BASE.length - p.k;
    return { ok: true, cap: moved ? `insert(${p.k}, 5): 5 vào chỗ ${p.k}, ${moved} toa sau lùi lại.` : `insert(4, 5): 5 nối vào đuôi, không toa nào lùi.` };
  };
  return s;
}

export function farScene(env) {
  const s = trainScene(env, { slots: 4, top: 1.8 }), { train, pointer } = s;
  train.set(SMALL);
  const OPS = { front: "A.insert(-10, 1)", back: "A.insert(100, 2)", near: "A.insert(-1, 9)" };
  const bar = picks(env, "Lệnh chèn ở xa", [["front", OPS.front], ["back", OPS.back], ["near", OPS.near], ["reset", "Làm lại"]], act);
  s.tools = bar;
  const used = new Set();
  const fit = (n) => { s.slots(Math.max(4, n)); env.reframe(); };
  const paint = () => {
    const { ops } = env.p();
    for (const k in OPS) bar.buttons[k].disabled = ops.length >= 3;
    bar.buttons.reset.disabled = !ops.length;
  };
  async function act(key) {
    if (key === "reset") { env.put({ ops: [] }); s.set(env.p(), env.exec()); env.reframe(); return env.say("Đoàn tàu về như cũ."); }
    env.put({ ops: [...env.p().ops, OPS[key]] });
    const res = env.exec(), list = res.vars.A, me = env.job();
    env.line(env.p().ops.length);
    fit(list.length);
    pointer.at(null);
    env.sfx.swap();
    await train.to(list, key === "front" ? [-4, 1.2, 0] : key === "back" ? [4, 1.2, 0] : [0, 2.6, 0]);
    if (!env.live(me)) return;
    env.line(-1);
    paint();
    used.add(key);
    const at = key === "front" ? 0 : key === "back" ? list.length - 1 : list.length - 2;
    train.mark(at);
    pointer.at(train.spot(at), `A[${at}]`);
    env.out("in ra: " + res.output.trim());
    env.say(key === "front" ? "-10 xa quá đầu tàu: dính vào đầu, không lỗi."
      : key === "back" ? "100 xa quá đuôi: nối vào đuôi, không lỗi." : "-1 đếm từ đuôi: chen TRƯỚC toa cuối, không phải vào đầu.");
    env.reframe();
    if (used.has("front") && used.has("back")) env.done();
  }
  s.set = (p, res) => { s.slots(Math.max(4, res.vars.A.length)); train.set(res.vars.A); train.mark(-1); pointer.at(null); paint(); };
  s.run = async () => null;
  return s;
}
