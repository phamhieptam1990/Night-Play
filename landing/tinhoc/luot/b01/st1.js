/* Trạm 1: bốn mẩu dữ liệu rời trôi trên băng. Chạm con 39: nó quay vòng, không máy nào sáng. */
import { tween } from "../core/kit-nha-may.js";
import { screen } from "../b04/parts.js";
import { DATA, chip, belt } from "./kit.js";

export function station1(ctx) {
  const { mat, group, snd, say } = ctx;
  const line = belt(mat, 4.7);
  line.position.set(0, 1.35, 0);
  group.add(line);
  const chips = DATA.map((d) => { const c = chip(mat, d, 0.98); group.add(c); return c; });
  const out = screen(4.2, 1.2);
  group.add(out);
  const X = [-1.7, -0.56, 0.56, 1.7], Y = 2.02;
  let seen = new Set(), solved = false, big = null;
  function show() {
    if (!big) return out.show(["Dữ liệu rời", ["chạm một mẩu", "#8a3f00"]]);
    const d = DATA.find((x) => x.id === big);
    out.show([d.id === "so" ? "39 … rồi sao?" : d.show === "photo" ? "một tấm hình" : `"${d.show}"`, ["chưa biết nói về gì", "#8a3f00"]]);
  }
  function touch(i) {
    const d = DATA[i];
    ctx.hint(false);
    big = d.id;
    seen.add(d.id);
    snd("tap", i);
    const c = chips[i];
    tween(700, (k, raw) => { c.rotation.y = k * Math.PI * 2; c.position.y = Y + Math.sin(Math.PI * raw) * 0.7; });
    show();
    out.pop();
    say(d.id === "so" ? "39 quay vòng. Một mình thì chưa nói gì." : d.say);
    if (!solved && seen.has("so") && seen.size >= 3) {
      solved = true;
      say("Số, chữ, âm, hình: đều là dữ liệu!");
      snd("good");
      ctx.done();
    }
  }
  const hots = DATA.map((d, i) => ctx.hot({ label: `Mẩu dữ liệu ${i + 1}: ${d.show === "photo" ? "hình ảnh" : d.show}`, key: "d-" + d.id,
    at: [X[i], Y, 0.3], w: 1.1, h: 1.2, tap: () => touch(i) }));
  return {
    title: "Dữ liệu trôi trên băng", intro: "39. Rồi sao? Chạm thử xem.",
    box: (t) => (t ? [-2.45, 0, 0.3, 2.45, 5.2, 0.3] : [-2.45, 0, 0.3, 6.9, 4.2, 0.3]),
    hots,
    layout(t) { out.position.set(t ? 0 : 4.7, t ? 4.35 : 2.3, 0); },
    tick(dt, t) {
      const spin = ctx.reduce ? 0 : t;
      chips.forEach((c, i) => { c.position.x = X[i]; if (Math.abs(c.rotation.y % (Math.PI * 2)) < 0.01) c.position.y = Y + Math.sin(spin * 1.6 + i) * 0.07; });
    },
    enter() {
      seen = new Set(); solved = false; big = null;
      chips.forEach((c, i) => { c.rotation.y = 0; c.position.set(X[i], Y, 0.15); });
      show();
      hots[0].el.classList.add("hint");
    },
    demo: { touch },
    get state() { return { seen: [...seen], solved }; },
  };
}
