/* Cảnh 1: một mũi tên quay nhầm (chạm để đổi). Cảnh 2: thiếu một bước (thêm vào). Cảnh 3: thừa một bước (bỏ ra, chạm lại thì về). */
import { arrows } from "../core/lenh.js";
import { san13, lay, row, runKey, walk } from "./bang.js";

const TURN = { len: "phai", phai: "xuong", xuong: "trai", trai: "len" };
/* way = đường đúng; at = vị trí lỗi; wrong = mũi tên bị nhầm hoặc bị thừa */
const SAI = [
  { start: [0, 2], way: ["phai", "phai", "len", "phai", "len"], at: 1, wrong: "len", dich: "hoa" },
  { start: [0, 0], way: ["phai", "xuong", "phai", "xuong", "phai"], at: 3, wrong: "len", dich: "tao" },
];
const THIEU = [
  { start: [0, 2], way: ["len", "phai", "phai", "len", "phai"], at: 3, dich: "pin" },
  { start: [3, 2], way: ["trai", "len", "trai", "len", "trai"], at: 1, dich: "nha" },
];
const THUA = [
  { start: [0, 0], way: ["phai", "phai", "xuong", "phai"], at: 1, wrong: "xuong", dich: "tao" },
  { start: [0, 2], way: ["len", "phai", "len", "phai"], at: 2, wrong: "phai", dich: "hoa" },
];

const START = {
  sai: (v) => v.way.map((d, i) => ({ dir: i === v.at ? v.wrong : d })),
  thieu: (v) => v.way.filter((d, i) => i !== v.at).map((dir) => ({ dir })),
  thua: (v) => [...v.way.slice(0, v.at), v.wrong, ...v.way.slice(v.at)].map((dir) => ({ dir })),
};

function scene(ctx, kind, rounds, key) {
  const dpad = kind === "thieu";
  const { san, at } = san13(ctx, dpad);
  const st = ctx.mem(kind, () => ({ round: 0, cells: START[kind](rounds[0]), found: false }));
  let track = null, r = null, busy = false, off = false, v = null;
  const load = () => {
    v = rounds[Math.min(st.round, rounds.length - 1)];
    track?.remove();
    track = lay(ctx, san, v.start, v.way, v.dich);
  };
  const back = () => {
    if (!off) return;
    off = false;
    san.light();
    track.robot.hop(track.home, 500, 0.6);
  };
  load();
  const tap = (i) => {
    if (busy || st.round >= rounds.length) return;
    const c = st.cells[i];
    ctx.sfx.clack(true);
    if (kind === "sai") c.dir = TURN[c.dir];
    else if (kind === "thua") c.off = !c.off;
    else if (st.found && i === v.at) c.dir = null;
    else return ctx.say(st.found ? "them" : "xemtruoc");
    back();
    r.bug(null);
    r.light(-1);
    if (kind === "sai") ctx.say("doi");
    else if (kind === "thua") ctx.say(c.off ? "bora" : "vecho");
    else ctx.say("them");
  };
  r = row(ctx, at, { cells: () => st.cells, tap, label: "Mũi tên số" });
  if (st.round >= rounds.length) {
    track.robot.put(san.pos(...track.goal));
    ctx.done();
  }
  if (dpad) arrows(ctx, at, (dir) => {
    if (busy || st.round >= rounds.length) return;
    if (!st.found) return ctx.say("xemtruoc");
    back();
    r.bug(null);
    st.cells[v.at].dir = dir;
    r.light(-1);
    ctx.say("dathem");
  });
  async function lost(i) {
    off = true;
    if (kind === "sai") {
      r.bug(i);
      return ctx.say("lech");
    }
    if (kind === "thua") {
      /* lỡ bỏ nhầm mũi tên đúng thì bọ đậu ngay trên mũi tên đó */
      const miss = st.cells.findIndex((c, k) => c.off && k !== v.at && st.cells[k].dir !== v.wrong);
      r.bug(miss >= 0 ? miss : i);
      return ctx.say(miss >= 0 ? "tra" : "thua");
    }
    if (!st.found) {
      st.found = true;
      st.cells.splice(v.at, 0, { dir: null });
      r.light(-1);
    }
    r.bug(v.at);
    ctx.say("thieu");
  }
  async function run() {
    if (busy || st.round >= rounds.length) return;
    if (st.cells.some((c) => !c.dir)) return ctx.say("them");
    busy = true;
    off = false;
    ctx.sfx.power();
    const res = await walk(ctx, { san, track, cells: st.cells, row: r });
    if (!ctx.alive()) return;
    if (res.end !== "toi") {
      busy = false;
      if (res.end === "chua") {
        off = true;
        if (kind === "thieu") return lost(res.i);
        r.bug(null);
        return ctx.say(kind === "thua" ? "tra" : "chua");
      }
      return lost(res.i);
    }
    /* sang vòng mới ngay trong bộ nhớ: xoay máy giữa lúc mừng vẫn dựng đúng đường */
    st.round++;
    if (st.round < rounds.length) {
      st.cells = START[kind](rounds[st.round]);
      st.found = false;
    }
    ctx.sfx.win();
    ctx.burst();
    track.robot.cheer();
    ctx.say("toi");
    /* con bọ bị bắt nhảy lên chào rồi bay đi */
    r.bug(null);
    const p = san.pos(...track.goal), b = r.critter;
    b.position.set(p[0] - 0.35, p[1], p[2] + 0.2);
    b.visible = true;
    await ctx.fly(b, [b.position.x - 0.4, b.position.y + 0.2, b.position.z + 0.3], 700, 0.8);
    await ctx.voiceDone();
    await ctx.sleep(500);
    if (!ctx.alive()) return;
    b.visible = false;
    if (st.round >= rounds.length) return ctx.done();
    load();
    r.light(-1);
    san.light();
    busy = false;
    ctx.say(key + "b");
  }
  runKey(ctx, at, run);
  ctx.say(st.round ? key + "b" : key);
  ctx.touch.hint(() => {
    if (busy || st.round >= rounds.length) return null;
    if (kind === "sai") return [st.cells[v.at].dir === v.way[v.at] ? "chay" : r.bugOn === null ? "chay" : "lenh" + v.at];
    if (kind === "thua") {
      const miss = st.cells.findIndex((c, k) => c.off && k !== v.at && c.dir !== v.wrong);
      if (miss >= 0) return ["lenh" + miss];
      return [st.cells.some((c) => c.off) || r.bugOn === null ? "chay" : "lenh" + v.at];
    }
    if (!st.found) return ["chay"];
    const d = st.cells[v.at].dir;
    return [!d ? v.way[v.at] : d === v.way[v.at] ? "chay" : "lenh" + v.at];
  });
}

export const s1 = (ctx) => scene(ctx, "sai", SAI, "s1");
export const s2 = (ctx) => scene(ctx, "thieu", THIEU, "s2");
export const s3 = (ctx) => scene(ctx, "thua", THUA, "s3");
