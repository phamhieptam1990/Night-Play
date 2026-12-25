/* Sổ: trang if (một chậu, đổi độ ẩm) và trang thụt lề (hai chậu, cờ trong hay ngoài if). */
import { makeBed, makeSpray, mesh } from "../world.js";
import { island, add, robotIn, player, sfx } from "./world.js";
import { SRC, source } from "./code.js";

export function oneBed(ctx) {
  island(ctx, [-1.9, -1.1, 1.9, 1.3], 5);
  const bed = add(ctx, makeBed(ctx.group, ctx.mat, 0.25, -0.1, { dat: 20, w: 1.4, scale: 2.1, num: 0.42 }));
  const robot = robotIn(ctx, -1.15, 0.06, 0.6, 1.1);
  const spray = add(ctx, makeSpray(ctx.group));
  const play = player(ctx);
  return {
    box: [-1.6, -0.5, -0.7, 1.5, 2.35, 1], view: { yaw: 0.07, pitch: 0.4 },
    set(v, io) {
      bed.set(v.dat, io.instant);
      robot.home();
      let wet = false;
      play.go(source(SRC.if(), v), (s, instant) => {
        io.mark(s.line);
        if (s.act?.name === "test") { if (!instant) sfx[v.dat < 50 ? "yes" : "no"](ctx); return 380; }
        if (s.act?.name === "tuoi") {
          wet = true;
          if (!instant) {
            robot.go(-0.2, 0.2, { arc: 0.6 });
            ctx.later(320, () => { spray.at(0.3, 1.45, -0.1, 26); sfx.water(ctx); bed.set(v.dat + 30); });
          }
          return 700;
        }
        return 160;
      }, () => { io.mark(-1); io.out(wet ? `${v.dat} &lt; 50 là True: <b>tưới</b>` : `${v.dat} &lt; 50 là False: <b>bỏ qua</b>`); }, io.instant);
    },
  };
}

export function flagBeds(ctx) {
  island(ctx, [-1.9, -1.1, 1.9, 1.35], 17);
  const beds = [-0.75, 0.75].map((x, i) => add(ctx, makeBed(ctx.group, ctx.mat, x, -0.1, { dat: [20, 70][i], k: i, w: 1.2, scale: 1.7, num: 0.4 })));
  const flags = [-0.75, 0.75].map((x) => {
    const m = mesh(ctx.mat, (b) => {
      b.cyl(0, 0.85, 0, 0.03, 0.03, 1.1, "#5b3a27", { seg: 6 });
      b.box(-0.2, 1.3, 0, 0.38, 0.25, 0.03, "#ff3d6e", { r: 0.01, glow: 0.45 });
    });
    m.position.set(x + 0.48, -0.3, 0.28);
    m.visible = false;
    ctx.group.add(m);
    return m;
  });
  const robot = robotIn(ctx, -1.2, 0.06, 0.95);
  const spray = add(ctx, makeSpray(ctx.group));
  const play = player(ctx);
  return {
    box: [-1.55, -0.5, -0.7, 1.55, 2.25, 1.2], view: { yaw: 0.05, pitch: 0.45 },
    set(v, io) {
      beds.forEach((b, i) => b.set([20, 70][i], io.instant));
      flags.forEach((f) => (f.visible = false));
      robot.home();
      let i = -1, n = 0;
      play.go(source(SRC.indent(), v), (s, instant) => {
        io.mark(s.line);
        const a = s.act?.name, x = i ? 0.75 : -0.75;
        if (a === "next") { i++; if (!instant) { robot.go(i ? 0.75 : -0.6, 0.45, { arc: 0.6 }); sfx.roll(ctx, i); } return 380; }
        if (a === "tuoi") { if (!instant) { spray.at(x, 1.2, -0.1, 20); sfx.water(ctx); beds[i].set(50); } else beds[i].set(50, true); return 420; }
        if (a === "cam_co") { flags[i].visible = true; n++; if (!instant) sfx.flag(ctx); return 420; }
        return 140;
      }, () => { io.mark(-1); io.out(v.in ? `trong if: <b>${n}</b> cờ ở luống khô` : `ngoài if: <b>${n}</b> cờ, mọi luống`); }, io.instant);
    },
  };
}
