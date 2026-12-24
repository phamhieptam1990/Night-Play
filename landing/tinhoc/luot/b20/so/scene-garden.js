/* Khu vườn 3×4 và robot: trang for, for + if, và hai câu trong đề. Robot chỉ làm đúng những gì mã ghi. */
import { makeGarden, CW, CD } from "../../core/garden.js";
import { run, outcome } from "../../core/py.js";
import { lawn, player, sfx } from "./world.js";
import { SRC, source } from "./code.js";

export const BOX = [-(1.5 * CW) - 0.08, -0.1, -(2 * CD) - 0.1, 1.5 * CW + 0.08, 0.7, 2 * CD + 0.1];

function garden(ctx) {
  lawn(ctx, { y: -0.72, keep: 3, back: -3.6 });
  const g = makeGarden(ctx.group, ctx.mat, ctx.reduce, 3);
  ctx.tick((dt, t) => g.tick(dt, t));
  return g;
}
/* một bước của mã -> một việc của robot; trả số ms */
function act(ctx, g, s, at, instant, k) {
  const a = s.act;
  if (a?.name === "toi") {
    at.i = a.args[0];
    const [x, z] = g.at(at.i);
    if (instant) g.robot.put(x, z);
    else { g.robot.go(x, z); sfx.hop(ctx, k); }
    return 300;
  }
  if (a?.name === "tuoi") {
    g.water(at.i, 1);
    if (!instant) sfx.water(ctx, k);
    return 260;
  }
  if (a?.name === "trong") { g.plant(at.i); if (!instant) sfx.bloom(ctx, k); return 260; }
  return 70;
}

export function forScene(ctx) {
  const g = garden(ctx), play = player(ctx);
  g.set(Array(12).fill("bud"));
  return {
    box: BOX, view: { yaw: 0.06, pitch: 1.55 },
    set(v, io) {
      g.reset();
      let n = 0;
      const at = { i: 0 };
      play.go(source(SRC.for(), v), (s, vars, out, instant) => {
        io.mark(s.line);
        if (s.act?.name === "tuoi") io.out(`i = ${vars.i} · đã tưới <b>${++n}</b> cây`);
        return act(ctx, g, s, at, instant, n);
      }, () => { io.mark(-1); io.out(`3 dòng mã, <b>${n}</b> cây được tưới`); if (!io.instant) sfx.done(ctx); }, io.instant);
    },
  };
}
export function ifScene(ctx) {
  const g = garden(ctx), play = player(ctx);
  return {
    box: BOX, view: { yaw: -0.05, pitch: 1.7 },
    set(v, io) {
      g.set(Array.from({ length: 12 }, (_, i) => (i >= v.n ? "grass" : i % v.k === 0 ? "bud" : "cactus")));
      g.robot.home();
      const at = { i: 0 };
      let n = 0;
      play.go(source(SRC.ifs(), v), (s, vars, out, instant) => {
        io.mark(s.line);
        if (s.act?.name === "tuoi") n++;
        if ("dem" in vars) io.out(`dem = <b>${vars.dem}</b>`);
        return act(ctx, g, s, at, instant, n);
      }, ({ vars }) => { io.mark(-1); io.out(`in ra <b>${vars.dem}</b>: số i chia hết cho ${v.k}`); if (!io.instant) sfx.done(ctx); }, io.instant);
    },
  };
}
/* câu trong đề: vườn chờ; bấm đoán xong thì robot chạy đoạn mã, ô được trồng nở hoa */
export function quizGarden(robotSrc, result, yaw) {
  return (ctx) => {
    const g = garden(ctx), play = player(ctx);
    const rest = () => { play.stop(); ctx.stopTimers(); g.set(Array(12).fill("soil")); g.robot.home(); };
    const tags = ctx.label("?", 0, 2.1, 0, { size: 0.9, color: "#10332c", halo: "rgba(255,255,255,1)" });
    const text = (t) => {
      const next = ctx.label(t, 0, 2.1, 0, { size: 0.8, color: "#10332c", halo: "rgba(255,255,255,1)" });
      tags.material.map = next.material.map;
      tags.scale.copy(next.scale);
      ctx.group.remove(next);
    };
    return {
      box: BOX, view: { yaw, pitch: 1.3 },
      set() { rest(); text("?"); },
      run(done) {
        rest();
        const at = { i: 0 };
        let k = 0;
        play.go(robotSrc, (s, vars, out, instant) => {
          if (s.act?.name === "trong") k++;
          if (s.act?.name === "print" && out) text(out.trim());
          return act(ctx, g, s, at, instant, k);
        }, () => { text(result(outcome(run(robotSrc)))); sfx.done(ctx); done(); });
      },
    };
  };
}
