/* Cảnh 1-3: bồn nước. 1: em chạm từng gáo; 2: robot hỏi trước mỗi gáo; 3: bồn đã đầy thì không tưới lần nào. */
import { base, walk } from "../b19/sc-base.js";
import { makeLamp, makeTank, tag } from "./world.js";
import { FULL } from "./levels.js";

function yard(env, o) {
  const s = base(env, { seed: o.seed, area: [-1.75, -0.85, 1.75, 1.05], robot: 0.8 });
  const tank = s.add(makeTank(s.group, env.mat, o.x, -0.05));
  s.tank = tank;
  s.home(o.x - 1.0, 0.5);
  s.pour = () => {
    env.sfx.water(2);
    s.spray.at(o.x - 0.15, 1.25, 0.1, 26);
    s.robot.cheer();
  };
  return s;
}

export function handScene(env) {
  const s = yard(env, { seed: 71, x: 0.15 }), { sfx } = env;
  const count = tag(s.group, 0.34, "#7a2f00").move(0.15, -0.1, 0.95);
  const can = tag(s.group, 0.3, "#0c2f27").move(-1.2, 1.45, 0.3);
  s.box = [-1.75, -0.85, -0.8, 1.75, 1.75, 0.9];
  s.view = { yaw: 0.04, pitch: 0.34 };
  let nuoc = 0, n = 0, g = 3;
  const reset = () => { nuoc = 0; n = 0; s.tank.set(0, true); count.set("0 gáo"); };
  s.hots.push({ key: "tank", label: "Bồn nước, chạm để tưới một gáo", at: s.tank.at, size: 1.3, hint: true, tap: () => env.play() });
  s.set = (p) => { g = p.g; reset(); can.set(`gáo ${g}`); };
  s.run = async (p, res, me) => {
    if (nuoc >= FULL) reset();
    env.code.highlight(1);
    sfx.roll(1);
    await env.wait(300);
    if (!env.live(me)) return null;
    env.line(2);
    nuoc += g;
    n++;
    s.pour();
    s.tank.set(nuoc);
    count.set(`${n} gáo`);
    await env.wait(420);
    if (!env.live(me)) return null;
    if (nuoc < FULL) {
      env.line(1);
      return { ok: false, out: "", cap: `Nước ${nuoc}, chưa đầy. Tưới nữa!` };
    }
    env.line(3);
    sfx.yes();
    return { ok: true, out: `in ra: ${nuoc}`, cap: `${n} gáo thì đầy. Đâu biết trước!` };
  };
  return s;
}

export function askScene(env, zero) {
  const s = yard(env, { seed: zero ? 77 : 73, x: -0.25 }), { mat, sfx } = env;
  const lamp = s.add(makeLamp(s.group, mat, 1.15, -0.1, { h: 0.75, size: 0.28 }));
  lamp.name("nuoc < 10?");
  const count = tag(s.group, 0.3, "#7a2f00").move(0.45, -0.1, 0.95);
  s.box = [-1.75, -0.85, -0.8, 1.8, 2.15, 1.05];
  s.view = { yaw: 0.03, pitch: 0.3 };
  const start = (p) => (zero ? p.n : 0);
  const paint = (ask, pour) => count.set(`hỏi ${ask} · tưới ${pour}`);
  s.set = (p) => { lamp.set(null); s.tank.set(start(p), true); paint(0, 0); };
  s.run = async (p, res, me) => {
    s.set(p);
    let ask = 0, pour = 0;
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.act?.name === "test") {
        const yes = st.act.args[0];
        lamp.set(yes);
        paint(++ask, pour);
        sfx[yes ? "yes" : "no"]();
        return 420;
      }
      if (st.line === 2) {
        lamp.set(null);
        paint(ask, ++pour);
        s.pour();
        s.tank.set(st.vars.nuoc);
        return 420;
      }
      return 260;
    });
    if (!ok) return null;
    const v = s.tank.value;
    if (!zero) return { ok: true, cap: `Hỏi ${ask} lần, tưới ${pour}. ${v} ≥ 10 nên dừng.` };
    if (!pour) return { ok: true, cap: `Sai ngay câu đầu: không tưới lần nào.` };
    return { ok: false, cap: `Tưới ${pour} lần. Giờ cho bồn đầy sẵn thử!` };
  };
  return s;
}
