/* Cảnh 6: bảy lá bài tự đổi chỗ theo đúng từng bước của thuật toán chèn. j > 1 thì lá đầu không bao giờ nhúc nhích. */
import { base, mesh, fnTag } from "../core/fn-room.js";
import { textCrate, fly, squash } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchLamp } from "../core/bench-lamp.js";
import { run } from "../core/py.js";
import { insertCode } from "./levels.js";

const DECK = [10, 1, 5, 2, 8, 0, 4];
const X = (i) => (i - 3) * 0.58, Y = 1.0;

export function insertScene(env) {
  const s = base(env, { w: 4.5, z0: -1.2, z1: 1.1, wall: 3.9 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 2.9, z: -0.9, w: 3.4, h: 1.1 });
  s.group.add(mesh(mat, (b) => {
    b.box(0, 0.48, -0.05, 4.2, 0.14, 0.7, "#2f8f86", { r: 0.05 });
    for (const x of [-1.9, 1.9]) b.box(x, 0.2, -0.05, 0.16, 0.5, 0.5, "#246f68", { r: 0.04 });
  }));
  const cards = DECK.map((v, i) => {
    const c = textCrate(mat, String(v), { w: 0.52, h: 0.82, d: 0.26, color: "#fff1cf" });
    c.position.set(X(i), Y, 0.05);
    c.userData.v = v;
    s.group.add(c);
    fnTag(s.group, 0.24, "#123c34").set(String(i)).move(X(i), 0.28, 0.6);
    return c;
  });
  const lamp = benchLamp(0.55, false);
  lamp.position.set(1.65, 1.85, 0);
  s.group.add(lamp);
  const pin = fnTag(s.group, 0.27, "#a80f35").move(X(0) + 0.45, 1.75, 0.4);
  let order = [...cards];
  benchBox(s, [-2.05, 0.05, -0.7, 2.05, 3.55, 0.7]);
  s.view = { yaw: 0.02, pitch: 0.2 };
  s.set = () => {
    document.getElementById("code").classList.remove("err");
    order = [...cards];
    order.forEach((c, i) => c.position.set(X(i), Y, 0.05));
    lamp.set("off");
    pin.set("");
    screen.show("chưa xếp", { title: "dãy A" });
  };
  s.run = async (p, _, me) => {
    s.set(p);
    const res = run(insertCode(p.b).join("\n"), { host: {} });
    let moved = 0;
    for (const st of res.trace) {
      env.line(st.line);
      const A = st.vars.A;
      if (A && A.some((v, i) => order[i].userData.v !== v)) {
        order = A.map((v) => cards.find((c) => c.userData.v === v));
        order.forEach((c, i) => { if (Math.abs(c.position.x - X(i)) > 0.01) fly(c, [X(i), Y, 0.05], 260, 0.35); });
        screen.show(A.join("  "), { title: "dãy A" });
        sfx.tick();
        moved++;
        await env.wait(330);
      } else await env.wait(45);
      if (!env.live(me)) return null;
    }
    env.line(-1);
    const out = JSON.parse(res.output), sorted = out.every((v, i) => !i || out[i - 1] <= v);
    order = out.map((v) => cards.find((c) => c.userData.v === v));
    order.forEach((c, i) => fly(c, [X(i), Y, 0.05], 200, 0.1));
    screen.show(out.join("  "), { bad: !sorted, title: sorted ? "xếp xong" : "chưa xếp đúng" });
    lamp.set(sorted ? "ok" : "bad");
    squash(screen.group, 0.1);
    if (sorted) sfx.clack(1); else { pin.set("kẹt ở đầu!"); squash(order[0], 0.3); sfx.off(); }
    return { ok: sorted && moved > 0, cap: sorted ? "j > 0: lá đầu được so. Dãy đã đúng!" : "Lá 10 ở đầu không nhúc nhích: j > 1 bỏ sót.", out: "in ra: " + res.output.trim() };
  };
  return s;
}
