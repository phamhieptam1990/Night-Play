/* Đơn cổng: đưa thẻ số cho cổng. Đúng đoạn mã đang hiện chạy với các thẻ đã đưa: if chỉ hỏi lại một lần, while hỏi tới khi đúng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { chips, mesh } from "../core/fn-room.js";
import { textCrate, fly, tween } from "../core/kit-nha-may.js";
import { board, buddy } from "../core/order-kit.js";
import { run } from "../core/py.js";
import { yard } from "./yard.js";
import { CARDS, GATE } from "./levels.js";

export function gateScene(env) {
  const s = yard(env, { w: 4.3 }), { mat, sfx } = env;
  const arch = new THREE.Group(), door = new THREE.Group();
  arch.add(mesh(mat, (b) => {
    for (const x of [-0.95, 0.95]) b.box(x, 0.85, -0.2, 0.3, 1.75, 0.4, "#e0476c", { r: 0.08 });
    b.box(0, 1.85, -0.2, 2.3, 0.3, 0.46, "#c22a55", { r: 0.08 });
  }));
  door.add(mesh(mat, (b) => {
    for (let i = 0; i < 7; i++) b.box(-0.66 + i * 0.22, 0.82, -0.2, 0.12, 1.55, 0.1, "#2f7de1", { r: 0.05 });
    for (const y of [0.35, 1.3]) b.box(0, y, -0.16, 1.55, 0.12, 0.08, "#ffd23f", { r: 0.03 });
  }));
  s.group.add(arch, door);
  const sign = board(mat, 2.5, 0.62, { frame: "#5a2406" });
  sign.group.position.set(0, 2.42, -0.15);
  s.group.add(sign.group);
  const who = buddy(mat, { body: "#2fb17a", hat: "#ff9f43" });
  who.group.position.set(-1.6, 0, 0.8);
  who.group.scale.setScalar(0.75);
  s.group.add(who.group);
  s.box = [-2.0, -0.3, -0.7, 2.0, 2.8, 1.15];
  s.view = { yaw: 0.16, pitch: 0.24 };
  let rejected = false;
  const give = (v) => () => {
    const p = env.p(), seen = p.q ? p.q.split(",") : [];
    /* lượt trước đã kết thúc thì khách mới */
    const over = seen.length && !run(GATE.join("\n").replace("{w}", p.w), { host: {}, inputs: seen }).error;
    env.change("q", [...(over ? [] : seen), v].join(","));
  };
  const c = chips([...CARDS.map((v) => ({ k: "card" + v, text: "thẻ " + v, on: give(v) })),
    { k: "card-new", text: "khách mới", on: () => env.change("q", "") }], "Thẻ số của khách");
  s.tools = c.el;
  const cards = s.bin;
  const reset = () => {
    cards.clear();
    door.position.y = 0;
    arch.rotation.z = door.rotation.z = 0;
    arch.position.y = 0;
    who.mood("");
    sign.set([["Cổng: cần a > 0"]]);
  };
  s.set = () => reset();
  s.run = async (p, res, me) => {
    reset();
    const list = p.q ? p.q.split(",") : [];
    if (!list.length) {
      rejected = false;
      return { ok: false, out: "", cap: p.w === "while" ? "Dùng while rồi. Đưa thẻ cho cổng!" : "Cổng chỉ nhận a > 0. Đưa thẻ số cho cổng!" };
    }
    const r = run(GATE.join("\n").replace("{w}", p.w), { host: {}, inputs: list });
    const v = list[list.length - 1], n = +v;
    const t = cards.make("thẻ " + v, [-1.35, 0.85, 0.75], { color: "#ffe08a", w: 0.8 });
    env.line(list.length === 1 ? 0 : 3);
    await fly(t, [-0.15, 0.8, 0.25], 420, 0.5);
    if (!env.live(me)) return null;
    env.line(1);
    await env.wait(260);
    if (!env.live(me)) return null;
    const out = "in ra: " + (/Mở cổng.*$/.exec(r.output.trim())?.[0] || "");
    if (r.error) {
      /* còn chờ nhập tiếp: thẻ bị trả lại */
      rejected = true;
      env.line(2);
      sfx.off();
      who.mood("bad");
      sign.set([[`✗ ${v}: Nhập lại!`, "#a80f35"]]);
      await fly(t, [-0.9, 0.2, 1.1], 420, 0.6);
      env.line(3);
      return env.live(me) ? { ok: false, out: "đang chờ: a = …", cap: `${n} chưa lớn hơn 0: cổng hỏi lại.` } : null;
    }
    env.line(4);
    s.bin.drop(t);
    if (n <= 0) {
      /* if chỉ hỏi một lần: số sai lọt qua, cổng sập */
      sfx.off();
      who.mood("bad");
      sign.set([[`✗ a = ${n} lọt qua!`, "#a80f35"]]);
      await tween(700, (k) => { arch.rotation.z = k * 0.12; arch.position.y = -k * 0.12; door.rotation.z = -k * 0.35; door.position.y = -k * 0.3; });
      return env.live(me) ? { ok: false, out, cap: "if chỉ hỏi lại 1 lần nên số sai lọt. Đổi thành while!" } : null;
    }
    who.mood("ok");
    sfx.win();
    sign.set([[`✓ Mở cổng, a = ${n}`, "#0c6b3a"]]);
    await tween(600, (k) => (door.position.y = k * 1.5));
    if (!env.live(me)) return null;
    env.line(-1);
    const ok = p.w === "while" && rejected;
    const cap = ok ? "while hỏi tới khi đúng mới mở cổng!" : p.w === "while" ? "Mở ngay. Thử đưa thẻ sai trước xem!"
      : "Lần này mở được. Thử đưa hai thẻ sai liền xem!";
    return { ok, out, cap };
  };
  return s;
}
