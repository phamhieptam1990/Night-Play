/* Phát thẻ: thẻ lệnh nằm trên phễu; em chọn ống "danh sách" hay "xâu". Đoán sai thẻ bật ra, máy cho thấy giá trị thật. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { chips, mesh } from "../core/fn-room.js";
import { fly } from "../core/kit-nha-may.js";
import { board, buddy } from "../core/order-kit.js";
import { run } from "../core/py.js";
import { hall } from "./hall.js";
import { ITEMS, SETUP } from "./levels.js";

export const valueOf = (expr) => run([...SETUP, `x = ${expr}`, "print([x])"].join("\n"), { host: {} }).output.trim().slice(1, -1);
const X = { l: -1.12, s: 1.12 };

export function sortScene(env) {
  const s = hall(env), { mat, sfx } = env;
  const card = board(mat, 2.9, 0.56, { frame: "#ffd23f", mono: true });
  card.group.position.set(0, 2.45, 0.1);
  s.group.add(card.group);
  const bins = {}, shelves = {};
  for (const [k, x] of Object.entries(X)) {
    s.group.add(mesh(mat, (b) => {
      const c = k === "l" ? "#22b8a6" : "#ff7eb0";
      b.box(x, 0.34, -0.1, 1.7, 0.66, 0.62, c, { r: 0.12 });
      b.cyl(x, 0.74, -0.1, 0.5, 0.3, 0.2, "#fff3c4", { seg: 18 });
      if (k === "l") for (let i = 0; i < 3; i++) b.box(x - 0.36 + i * 0.36, 0.34, 0.23, 0.28, 0.3, 0.05, "#fff3c4", { r: 0.04 });
      else { b.cyl(x, 0.34, 0.23, 0.045, 0.045, 1.0, "#fff3c4", { rz: Math.PI / 2 }); for (let i = 0; i < 4; i++) b.ball(x - 0.39 + i * 0.26, 0.34, 0.26, 0.1, "#fff3c4"); }
    }));
    const t = board(mat, 1.6, 0.42, { frame: k === "l" ? "#0f766e" : "#be185d" });
    t.group.position.set(x, 0.3, 0.66);
    s.group.add(t.group);
    bins[k] = t;
    const v = board(mat, 1.86, 0.5, { frame: k === "l" ? "#0f766e" : "#be185d", mono: true });
    v.group.position.set(x, 1.4, -0.2);
    s.group.add(v.group);
    shelves[k] = v;
    s.hots.push({ key: "h-" + k, label: k === "l" ? "Ống danh sách" : "Ống xâu", at: [x, 0.6, 0.3], size: 1.1, tap: () => choose(k) });
  }
  const who = buddy(mat, { body: "#ffc233", hat: "#6f5bd6" });
  who.group.position.set(0, 0, 0.85);
  who.group.scale.setScalar(0.62);
  s.group.add(who.group);
  s.box = [-2.05, -0.3, -0.7, 2.05, 2.8, 1.0];
  s.view = { yaw: 0, pitch: 0.26 };
  let i = 0, busy = false, token = 0, got = { l: [], s: [] };
  const alive = (me) => me === token && s.group.visible;
  const paint = () => {
    const it = ITEMS[i];
    card.set(it ? [[it.expr]] : [["✓ hết thẻ"]]);
    bins.l.set([["[ ] danh sách"]]);
    bins.s.set([['" " xâu']]);
    for (const k of ["l", "s"]) shelves[k].set([[got[k].at(-1) ?? "…", got[k].length ? "#123c34" : "#7a8a99"]]);
    env.code.show([...SETUP, it ? `x = ${it.expr}` : "x = …", "print(x)"].join("\n"));
  };
  async function choose(k) {
    if (busy) return;
    const it = ITEMS[i];
    if (!it) return env.say("Hết thẻ rồi. Vuốt lên đi tiếp!");
    busy = true;
    const me = token, v = valueOf(it.expr), ok = k === it.kind, name = it.kind === "l" ? "danh sách" : "xâu";
    env.code.highlight(3);
    const t = s.bin.make(it.kind === "l" ? "[ ]" : '" "', [0, 2.05, 0.3], { color: "#ffe08a" });
    await fly(t, [X[k], 0.95, 0.2], 420, 0.4);
    if (!alive(me)) return;
    if (ok) {
      sfx.clack(1);
      who.mood("ok");
      got[it.kind].push(v);
      s.bin.drop(t);
      i++;
      paint();
      env.say(i < ITEMS.length ? `✓ ${v} là ${name}.` : `✓ ${v} là ${name}. Phát đủ ${ITEMS.length} thẻ!`);
      env.code.vars(`<span class="printed">in ra: ${v}</span>`);
      if (i === ITEMS.length) env.done();
    } else {
      sfx.off();
      who.mood("bad");
      await fly(t, [0, 1.7, 0.7], 420, 0.5);
      if (!alive(me)) return;
      s.bin.drop(t);
      env.say(`✗ Thẻ bật ra: ${it.expr} cho ${v}, là ${name}.`);
    }
    env.code.highlight(-1);
    busy = false;
    if (ok && alive(me)) who.mood("");
  }
  const c = chips([{ k: "to-l", text: "[ ] danh sách", on: () => choose("l") }, { k: "to-s", text: '" " xâu', on: () => choose("s") }], "Chọn ống ra");
  s.tools = c.el;
  s.set = () => {
    token++;
    busy = false;
    s.bin.clear();
    who.mood("");
    if (i >= ITEMS.length) { i = 0; got = { l: [], s: [] }; }
    paint();
  };
  s.run = async () => ({ ok: false, out: "", cap: ITEMS[i] ? `${ITEMS[i].expr} ra ống nào?` : "Hết thẻ rồi. Vuốt lên đi tiếp!" });
  return s;
}
