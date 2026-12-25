/* Cảnh 3-4: hai cái kéo cắt s[a:b]; ghép đoạn cắt thành xâu mới, xâu cũ vẫn nguyên. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { beadScene } from "../core/train-beads-scene.js";
import { STEP } from "../core/train-beads.js";
import { picks } from "../core/train-scene.js";
import { mesh } from "../core/train-world.js";
import { tag } from "../b19/world.js";
import { WORD } from "./levels.js";

const TOP = 2.75;

/* cái kéo chúc mũi xuống, có nhãn a hoặc b */
function scissors(env, group, color, name) {
  const g = new THREE.Group(), body = mesh(env.mat, (b) => {
    for (const d of [-1, 1]) {
      b.box(d * 0.09, -0.06, 0, 0.09, 0.7, 0.07, "#dbe8f2", { rz: d * 0.3, r: 0.03, glow: 0.4 });
      b.torus(d * 0.24, 0.4, 0, 0.14, 0.055, color, { glow: 0.4 });
    }
    b.ball(0, 0.02, 0.07, 0.07, "#24384c");
  });
  g.add(body);
  tag(g, 0.46, "#0b2f55").move(0, 0.83, 0.1).set(name);
  group.add(g);
  return g;
}

export function cutScene(env) {
  const s = beadScene(env, { kind: "market", top: 0.5 }), str = s.string({ y: TOP }), out = s.string({ y: 0.3, rope: "#17986f", posts: false });
  str.set(WORD);
  str.index(true);
  const board = s.board(4.2);
  const sc = { a: scissors(env, s.group, "#ff4f87", "a"), b: scissors(env, s.group, "#1fb6e8", "b") };
  /* chỗ cắt k nằm giữa hạt k-1 và hạt k */
  const cutAt = (k) => {
    const i = Math.min(WORD.length - 1, k), p = str.spot(i), end = k >= WORD.length || (k > 0 && k % str.per === 0);
    const q = end && k > 0 ? str.spot(k - 1) : p;
    return [q[0] + (end && k > 0 ? STEP / 2 : -STEP / 2), q[1] + 0.75, 0.45];
  };
  const place = () => {
    const { a, b } = env.p();
    const pa = cutAt(a), pb = cutAt(b);
    if (a === b) pb[1] += 0.55;
    sc.a.position.set(...pa);
    sc.b.position.set(...pb);
  };
  s.include(() => { const x = str.bounds(); return [x[0], x[1], x[2], x[3] + 1.2]; });
  let start = null;
  const dragger = (name) => ({
    key: "sc-" + name, label: `Kéo ${name}, kéo sang trái hoặc phải`, size: 0.9, hint: name === "b",
    at: () => [sc[name].position.x, sc[name].position.y + 0.35, 0.45],
    tap: () => move(name, (env.p()[name] + 1) % (WORD.length + 1)),
    drag: (e) => {
      start ||= { x: e.clientX, v: env.p()[name] };
      move(name, start.v + Math.round((e.clientX - start.x) / (env.unit(...str.spot(0)) * STEP)));
    },
    drop: () => (start = null),
  });
  const move = (name, v) => {
    v = Math.max(0, Math.min(WORD.length, v));
    if (v === env.p()[name]) return;
    env.sfx.roll(v);
    env.change(name, v);
  };
  s.hots = [dragger("a"), dragger("b")];
  s.set = (p, res) => {
    place();
    const t = res.output.replace(/\n$/, "");
    str.states((i) => (i >= p.a && i < p.b ? "on" : p.a < p.b ? "dim" : ""));
    out.set(t, (i) => ["#ff4f87", "#1fb6e8", "#ffa91f", "#8b5cf6", "#17bf8f", "#ff6a45"][(p.a + i) % 6]);
    board.set(`t = "${t}"`, t === "tho" ? "#0b6b3a" : "#0b3f73");
    s.fit();
  };
  s.run = async (p, res, me) => {
    const t = res.output.replace(/\n$/, ""), n = [...t].length;
    env.line(1);
    await Promise.all(out.beads.map((_, i) => out.arrive(i, str.spot(p.a + i))));
    if (!env.live(me)) return null;
    env.line(-1);
    if (t === "tho") {
      env.sfx.yes();
      return { ok: true, cap: "s[2:5] = \"tho\": lấy từ 2, dừng trước 5." };
    }
    return { ok: false, cap: !n ? "a không nhỏ hơn b thì được xâu rỗng." : `s[${p.a}:${p.b}] = "${t}". Cần "tho".` };
  };
  return s;
}

export function makeScene(env) {
  const s = beadScene(env, { kind: "market", top: 1.1 }), str = s.string({ y: 2.6 }), out = s.string({ y: 0.4, rope: "#17986f", per: [8, 12] });
  str.set(WORD);
  str.index(true);
  const board = s.board(4.4);
  const bar = picks(env, "Xâu chuỗi mới", [["cut", "cắt + \"XY\""], ["mid", "chèn vào giữa"]], (m) => { env.put({ m }); env.play(); });
  s.tools = bar;
  const paint = (p) => {
    bar.buttons.cut.setAttribute("aria-pressed", String(p.m === "cut"));
    bar.buttons.mid.setAttribute("aria-pressed", String(p.m === "mid"));
  };
  s.set = (p) => { paint(p); str.set(WORD); out.set(""); board.set("s vẫn là \"Python\""); s.fit(); };
  s.run = async (p, res, me) => {
    const t = res.output.split(" ")[0], from = p.m === "cut" ? [2, 3, 4] : [0, 1, 2, -1, -1, 3, 4, 5];
    str.states((i) => (p.m === "cut" && i >= 2 && i < 5 ? "on" : ""));
    out.set(t, (i) => ("XY".includes(t[i]) ? "#ff2f6d" : "#17bf8f"));
    out.states(() => "off");
    s.fit();
    env.reframe();
    env.line(p.m === "cut" ? 1 : 2);
    for (let i = 0; i < t.length; i++) {
      out.beads[i].look("XY".includes(t[i]) ? "on" : "");
      const src = from[i] ?? -1;
      out.arrive(i, src < 0 ? [2.5, 4.4, 0.4] : str.spot(src), 420);
      env.sfx.roll(i);
      await env.wait(170);
      if (!env.live(me)) return null;
    }
    env.line(-1);
    board.set(`t = "${t}"`, "#0b6b3a");
    return { ok: p.m === "mid", cap: p.m === "mid" ? `Chèn "XY" vào giữa: "${t}". s vẫn nguyên.` : `Xâu mới "${t}". Giờ thử chèn vào giữa.` };
  };
  return s;
}
