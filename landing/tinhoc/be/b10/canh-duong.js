/* Cảnh 4: hai đường cùng tới nhà, đếm bước rồi chọn đường ngắn. Cảnh 5: em tự đặt nhà, đặt táo, tự chỉ đường. */
import { shape } from "../core/world.js";
import { yard, arrows, queue, drive } from "../core/lenh.js";
import { makeRobot } from "../core/robot.js";
import { prize, spot, G } from "../core/san.js";
import { key3d } from "../core/nut3d.js";
import { TILT } from "../core/lenh.js";

const WAYS = {
  xanh: { list: ["phai", "phai", "phai"], c: "#2f8fe0", flag: [2, 1] },
  cam: { list: ["len", "phai", "phai", "phai", "xuong"], c: "#ff8a2a", flag: [1, 0] },
};
const SO = ["mot", "hai", "ba", "bon", "nam"];
const flagArt = (c) => (g, W, H) => {
  g.fillStyle = "#35436e"; g.fillRect(W * 0.26, H * 0.14, W * 0.08, H * 0.72);
  g.fillStyle = c; g.beginPath(); g.moveTo(W * 0.34, H * 0.16); g.lineTo(W * 0.84, H * 0.34); g.lineTo(W * 0.34, H * 0.54); g.fill();
};

export function s4(ctx) {
  const { san } = yard(ctx, { queue: false, dpad: false });
  const start = [0, 1], goal = [3, 1];
  const st = ctx.mem("s4", () => ({ seen: new Set(), done: false }));
  const robot = makeRobot(ctx, san.pos(...start), 1.1);
  ctx.add(prize("nha"), ...san.pos(...goal));
  /* chấm đường đi: xanh đi thẳng, cam đi vòng phía trên */
  ctx.add(shape((b) => {
    for (const k in WAYS) {
      let [c, r] = start;
      for (const dir of WAYS[k].list) {
        const [dc, dr] = { phai: [1, 0], len: [0, -1], xuong: [0, 1] }[dir];
        for (const t of [0.33, 0.66, 1]) {
          const p = san.pos(c + dc * t, r + dr * t);
          b.cyl(p[0], G + 0.1, p[2] + (k === "xanh" ? 0.14 : -0.02), 0.055, 0.055, 0.02, WAYS[k].c, { seg: 12 });
        }
        c += dc; r += dr;
      }
    }
  }));
  let busy = false;
  async function walk(k) {
    if (busy || st.done) return;
    busy = true;
    const way = WAYS[k], choosing = st.seen.size === 2;
    if (choosing && k === "xanh") {
      st.done = true;
      ctx.sfx.win();
      ctx.bit.mood("wow", 1400);
      await drive(ctx, { san, robot, list: way.list, start, goal });
      if (!ctx.alive()) return;
      ctx.say("ngandung");
      await ctx.voiceDone();
      return ctx.done();
    }
    if (choosing) { ctx.say("daihon"); await ctx.voiceDone(); }
    let n = 0;
    await drive(ctx, { san, robot, list: way.list, start, goal, onStep: () => ctx.say(SO[n++]) });
    if (!ctx.alive()) return;
    await ctx.voiceDone();
    await ctx.sleep(400);
    await robot.hop(san.pos(...start), 600, 0.6);
    if (!ctx.alive()) return;
    const fresh = !st.seen.has(k);
    st.seen.add(k);
    if (fresh && st.seen.size === 2) ctx.say("ngan");
    busy = false;
  }
  for (const k in WAYS) {
    const p = san.pos(...WAYS[k].flag);
    const f = ctx.add(key3d(0.82, 0.76, WAYS[k].c, flagArt(WAYS[k].c), TILT), p[0] + (k === "cam" ? 0.45 : 0), G + 0.24, p[2] + (k === "xanh" ? 0.12 : -0.04));
    ctx.touch.add({ key: k, obj: f, r: 0.4, box: [0.82, 0.66], label: k === "xanh" ? "Lá cờ xanh" : "Lá cờ cam", bob: !st.done && !st.seen.has(k),
      tap() { ctx.squash(f, 0.2); ctx.sfx.clack(true); walk(k); } });
  }
  if (st.done) { robot.put(san.pos(...goal)); ctx.done(); }
  ctx.say(st.seen.size === 2 ? "ngan" : "s4");
  ctx.touch.hint(() => !busy && !st.done && [st.seen.size === 2 ? "xanh" : st.seen.has("xanh") ? "cam" : "xanh"]);
}

export function s5(ctx) {
  const { san, at } = yard(ctx);
  const st = ctx.mem("s5", () => ({ nha: null, tao: null, list: [], done: false }));
  let robot = null, q = null;
  const marks = [];
  const house = () => {
    ctx.add(prize("nha"), ...san.pos(st.nha[0], st.nha[1])).position.z -= san.C * 0.18;
    robot = makeRobot(ctx, san.pos(...st.nha), 0.95);
    robot.g.position.z += 0.1;
  };
  const apple = () => ctx.add(prize("tao"), ...san.pos(...st.tao));
  const controls = () => {
    q = queue(ctx, at, st.list, { say: ctx.say, async onRun() {
      const end = await drive(ctx, { san, robot, list: st.list, start: st.nha, goal: st.tao, q });
      if (!ctx.alive()) return;
      if (end !== "toi") return ctx.say(end);
      st.done = true;
      ctx.sfx.win();
      ctx.burst();
      ctx.say("toi");
      await ctx.voiceDone();
      ctx.done();
    } });
    arrows(ctx, at, (dir) => !st.done && q.add(dir));
  };
  const clear = () => marks.splice(0).forEach(([k, o]) => { ctx.touch.off(k); o.removeFromParent(); });
  function pick(c, r) {
    if (!st.nha) {
      st.nha = [c, r];
      ctx.sfx.clack(true);
      clear();
      house();
      cells();
      return ctx.say("s5b");
    }
    st.tao = [c, r];
    ctx.sfx.clack(true);
    clear();
    ctx.squash(apple(), 0.3);
    controls();
    ctx.say("s5c");
  }
  function cells() {
    for (let c = 0; c < san.cols; c++) for (let r = 0; r < san.rows; r++) {
      if (st.nha && st.nha[0] === c && st.nha[1] === r) continue;
      const k = "o" + c + r, o = ctx.add(spot(san.C), ...san.pos(c, r, G + 0.11));
      marks.push([k, o]);
      ctx.touch.add({ key: k, obj: o, r: san.C * 0.42, box: [san.C * 0.9, san.C * 0.76], label: "Ô hàng " + (r + 1) + " cột " + (c + 1), bob: false, tap: () => pick(c, r) });
    }
  }
  if (st.nha) house();
  if (st.tao) { apple(); controls(); if (st.done) { robot.put(san.pos(...st.tao)); ctx.done(); } }
  else cells();
  ctx.say(!st.nha ? "s5" : !st.tao ? "s5b" : "s5c");
  ctx.touch.hint(() => {
    if (st.done || q?.running) return null;
    if (!st.nha) return ["o01"];
    if (!st.tao) return [st.nha[0] === 2 && st.nha[1] === 1 ? "o11" : "o21"];
    /* gợi ý đường đi ngang trước, dọc sau */
    let [c, r] = st.nha;
    for (const d of st.list) { c += { trai: -1, phai: 1 }[d] || 0; r += { len: -1, xuong: 1 }[d] || 0; }
    return [c < st.tao[0] ? "phai" : c > st.tao[0] ? "trai" : r < st.tao[1] ? "xuong" : r > st.tao[1] ? "len" : "chay"];
  });
}
