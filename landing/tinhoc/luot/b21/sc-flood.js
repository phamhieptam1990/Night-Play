/* Cảnh 4: gỡ dòng cộng nước thì điều kiện đúng mãi, robot tưới không ngừng, vườn thành ao; em bấm phanh. */
import { base, walk } from "../b19/sc-base.js";
import { el } from "../core/ui.js";
import { makePond, makeTank, tag } from "./world.js";

export function floodScene(env) {
  const s = base(env, { seed: 79, area: [-1.9, -1.0, 1.9, 1.2], robot: 0.8 }), { mat, sfx } = env;
  const tank = s.add(makeTank(s.group, mat, 0.2, -0.15));
  const pond = s.add(makePond(s.group, 0, 0.2, 1.75));
  const count = tag(s.group, 0.36, "#7a2f00").move(-1.0, 1.35, 0.1);
  s.home(-0.95, 0.55);
  s.box = [-1.9, -0.85, -0.9, 1.9, 1.75, 1.1];
  s.view = { yaw: 0.04, pitch: 0.46 };
  let braked = false, spinning = false;
  const brake = el("button", { type: "button", id: "brake", "data-k": "brake", text: "PHANH (Ctrl+C)" });
  brake.onclick = () => { braked = true; sfx.bump(); };
  s.tools = el("div", { class: "acts" }, [brake]);
  s.quiet = true;
  const pour = () => { sfx.water(1); s.spray.at(0.05, 1.25, 0.05, 22); s.robot.cheer(); };
  const reset = () => { tank.set(0, true); pond.set(0, true); count.set(""); };
  s.set = () => { reset(); spinning = false; env.bar(false); };
  s.run = async (p, res, me) => {
    reset();
    if (!p.off) {
      env.bar(false);
      let n = 0;
      const ok = await walk(env, me, res.trace, async (st) => {
        if (st.line === 2) { count.set(`vòng ${++n}`); pour(); return 260; }
        if (st.line === 3) { tank.set(st.vars.nuoc); return 320; }
        return 200;
      });
      if (!ok) return null;
      return { ok: false, out: "in ra: tưới (4 dòng) · 12", cap: "Có cộng nên dừng sau 4 vòng. Gỡ thử!" };
    }
    /* không chạy mã thật: vòng này không bao giờ xong, chỉ diễn từng vòng tới khi em phanh */
    braked = false;
    spinning = true;
    env.bar(true);
    let n = 0;
    while (!braked && env.live(me)) {
      n++;
      env.line(1);
      await env.wait(n < 4 ? 320 : 140);
      if (braked || !env.live(me)) break;
      env.line(2);
      count.set(`vòng ${n}`);
      pour();
      pond.set(Math.min(1, n / 12));
      if (n === 3) env.say("nuoc vẫn 0, vẫn < 10. Phanh đi!");
      await env.wait(n < 4 ? 320 : 140);
      if (braked || !env.live(me)) break;
      env.line(3);
      await env.wait(n < 4 ? 260 : 90);
    }
    if (!env.live(me)) return null;
    spinning = false;
    env.line(-1);
    env.bar(false);
    return { ok: true, out: `đã phanh ở vòng ${n}`, cap: "nuoc không đổi nên lặp mãi. Gắn lại!" };
  };
  s.busyNow = () => spinning;
  return s;
}
