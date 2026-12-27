/* Cảnh 1: mỗi mũi tên đi ngay một bước, hái ba bông hoa. Cảnh 2: xếp mũi tên rồi mới chạy (táo gần, táo xa). Cảnh 3: đi vòng vũng nước. */
import { yard, arrows, queue, drive } from "../core/lenh.js";
import { makeRobot } from "../core/robot.js";
import { prize } from "../core/san.js";
import { DIRS } from "../core/nut3d.js";

export function s1(ctx) {
  const { san, at } = yard(ctx, { queue: false });
  const FLOWERS = [[2, 1], [2, 0], [0, 2]];
  const st = ctx.mem("s1", () => ({ c: 0, r: 1, got: new Set() }));
  const robot = makeRobot(ctx, san.pos(st.c, st.r), 1.12);
  const flowers = FLOWERS.map(([c, r], i) => (st.got.has(i) ? null : ctx.add(prize("hoa"), ...san.pos(c, r))));
  let busy = false;
  arrows(ctx, at, async (dir) => {
    if (busy || st.got.size === 3) return;
    busy = true;
    const [dc, dr] = DIRS[dir].d, c = st.c + dc, r = st.r + dr;
    if (!san.inside(c, r)) {
      ctx.sfx.meow();
      ctx.say("tuong");
      await robot.bump([san.pos(st.c, st.r)[0] + dc * san.C, san.pos(st.c, st.r)[1], san.pos(st.c, st.r)[2] + dr * san.C]);
      busy = false;
      return;
    }
    st.c = c; st.r = r;
    san.light(c, r);
    const i = FLOWERS.findIndex(([a, b], k) => a === c && b === r && !st.got.has(k));
    if (i >= 0) st.got.add(i);
    await robot.hop(san.pos(c, r));
    if (!ctx.alive()) return;
    san.light();
    if (i >= 0) {
      const f = flowers[i];
      ctx.sfx.fizz();
      ctx.say("hoa");
      robot.cheer();
      ctx.bit.mood("happy", 900);
      await ctx.fly(f, [f.position.x, f.position.y + 1.2, f.position.z], 420, 0);
      f.removeFromParent();
      if (st.got.size === 3) { await ctx.voiceDone(); ctx.done(); }
    }
    busy = false;
  });
  if (st.got.size === 3) ctx.done();
  ctx.say("s1");
  ctx.touch.hint(() => !busy && st.got.size < 3 && [st.got.has(0) ? (st.got.has(1) ? "xuong" : "len") : "phai"]);
}

/* cảnh có hàng lệnh: rounds = [{ start, goal, what, key, water }] */
function mission(ctx, name, rounds) {
  const st = ctx.mem(name, () => ({ round: 0, list: [] }));
  const R = () => rounds[Math.min(st.round, rounds.length - 1)];
  const { san, at } = yard(ctx, { water: rounds[0].water });
  const robot = makeRobot(ctx, san.pos(...R().start), 1.12);
  let thing = ctx.add(prize(R().what), ...san.pos(...R().goal));
  const q = queue(ctx, at, st.list, { say: ctx.say, async onRun() {
    const { start, goal } = R();
    const end = await drive(ctx, { san, robot, list: st.list, start, goal, q });
    if (!ctx.alive()) return;
    if (end !== "toi") return ctx.say(end);
    st.round++;
    ctx.sfx.win();
    ctx.burst();
    ctx.bit.mood("wow", 1200);
    ctx.say("toi");
    await ctx.voiceDone();
    if (st.round >= rounds.length) return ctx.done();
    thing.removeFromParent();
    st.list.length = 0;
    await robot.hop(san.pos(...R().start), 600, 0.6);
    thing = ctx.add(prize(R().what), ...san.pos(...R().goal));
    ctx.squash(thing, 0.3);
    ctx.say(R().key);
  } });
  arrows(ctx, at, (dir) => q.add(dir));
  if (st.round >= rounds.length) {
    robot.put(san.pos(...rounds.at(-1).goal));
    thing.visible = false;
    ctx.done();
  }
  ctx.say(R().key);
  ctx.touch.hint(() => {
    if (q.running || st.round >= rounds.length) return null;
    const need = R().way[st.list.length];
    return need ? [need] : ["chay"];
  });
}
export function s2(ctx) {
  mission(ctx, "s2", [
    { start: [0, 1], goal: [2, 1], what: "tao", key: "s2", way: ["phai", "phai"] },
    { start: [0, 2], goal: [2, 1], what: "tao", key: "s2b", way: ["phai", "phai", "len"] },
  ]);
}
export function s3(ctx) {
  mission(ctx, "s3", [{ start: [0, 1], goal: [3, 1], what: "pin", key: "s3", water: [[1, 1], [2, 1]], way: ["len", "phai", "phai", "phai", "xuong"] }]);
}
