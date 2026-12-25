/* Cảnh 5: sáu ô đất, chìa khoá chôn một ô (chạm để giấu). Có break thì robot đào tới đó là thoát; bỏ break thì đào cả sáu. */
import { base, walk } from "../b19/sc-base.js";
import { makeKey, makePlot, mover } from "./world.js";

const XS = [-1.05, 0, 1.05];
const AT = Array.from({ length: 6 }, (_, i) => [XS[i % 3], i < 3 ? -0.55 : 0.6]);

export function breakScene(env) {
  const s = base(env, { seed: 83, area: [-2.0, -1.15, 1.75, 1.25], robot: 0.62 }), { mat, sfx } = env;
  const plots = AT.map(([x, z], i) => makePlot(s.group, mat, x, z, i + 1));
  const key = makeKey(s.group, mat);
  key.scale.setScalar(1.15);
  s.group.add(key);
  const move = mover(key, env.reduce);
  s.add({ tick: (dt) => move.tick(dt) });
  s.home(-1.6, 0.1);
  s.box = [-1.95, -0.7, -1.0, 1.65, 1.05, 1.15];
  s.view = { yaw: 0.02, pitch: 0.72 };
  const peek = (k) => [AT[k - 1][0], 0.2, AT[k - 1][1] - 0.12];
  s.hots.push(...AT.map(([x, z], i) => ({
    key: "plot" + (i + 1), label: `Ô ${i + 1}, chạm để giấu chìa khoá`, at: [x, -0.12, z], size: 0.8, hint: i === 1,
    tap: () => env.change("k", i + 1),
  })));
  s.set = (p) => {
    plots.forEach((pl) => pl.dig(false));
    move.put(...peek(p.k));
    s.robot.home();
  };
  s.run = async (p, res, me) => {
    s.set(p);
    let dug = 0, out = false;
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.act?.name === "test" && st.line === 1 && st.act.args[0]) {
        const i = st.vars.o - 1;
        s.robot.go(AT[i][0] - 0.1, AT[i][1] - 0.2, { arc: 0.5 });
        sfx.roll(i % 3);
        await env.wait(330);
        if (!env.live(me)) return 0;
        plots[i].dig(true);
        dug++;
        if (i + 1 === p.k) { move.fly(AT[i][0] + 0.12, 0.08, AT[i][1], { arc: 0.6 }); sfx.coin(); }
        return 260;
      }
      if (st.act?.name === "break") { out = true; sfx.yes(); s.robot.cheer(); return 500; }
      return 120;
    });
    if (!ok) return null;
    const o = +res.output.trim();
    if (out) return { ok: true, cap: `break: thoát ngay ở ô ${o}, dù ${o} ≤ 6.` };
    return { ok: false, cap: `Không break: đào cả ${dug} ô, o = ${o}.` };
  };
  return s;
}
