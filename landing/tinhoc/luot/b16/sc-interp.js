/* Cảnh 3: kéo phiên dịch vào giữa mã và robot. Thông dịch: đọc dòng nào làm ngay; biên dịch: dịch hết rồi mới chạy. */
import { el } from "../core/ui.js";
import { scene, makeBed } from "../core/garden-io-scene.js";
import { makeCard, makeInterpreter } from "../core/garden-io-props.js";

const HOW = ["Thông dịch", "Biên dịch"];
export function interpScene(env) {
  const s = scene(env, { seed: 117, front: 1.6, robot: 0.7, half: 1.85 }), board = s.board, { sfx } = env;
  const X = [-1.15, 0, 1.15];
  const beds = X.map((x, i) => s.add(makeBed(s.group, env.mat, x, 0.95, { w: 0.88, k: i, dat: 20 })));
  const man = s.add(makeInterpreter(s.group, env.mat, env.reduce));
  const AWAY = [-1.45, -0.32, -0.45], MID = [0, -0.32, -0.3];
  const slips = X.map(() => s.add(makeCard(s.group, env.mat, env.reduce, { w: 0.68, h: 0.3 })));
  s.home(1.4, -0.25);
  const seen = new Set();
  const seg = HOW.map((name, i) => el("button", {
    type: "button", class: "io-seg", "data-k": "how" + i, text: name, "aria-pressed": "false",
    on: { click: () => { sfx.roll(i); env.change("d", env.p().d === i + 1 ? 0 : i + 1); } },
  }));
  s.tools = el("div", { class: "io-row", role: "group", "aria-label": "Cách dịch" }, seg);
  const put = () => env.change("d", env.p().d ? 0 : 1);
  let x0 = null;
  s.hots = [{
    key: "man", label: "Phiên dịch: chạm hoặc kéo vào giữa", at: () => [man.group.position.x, 0.2, man.group.position.z], size: 0.9, hint: true,
    tap: put,
    drag: (e) => {
      x0 ??= [e.clientX, man.group.position.x];
      man.put(x0[1] + (e.clientX - x0[0]) / env.unit(...MID), MID[1], MID[2]);
    },
    drop: (e, cancel) => {
      const far = x0 && Math.abs(e.clientX - x0[0]) > 30;
      x0 = null;
      if (far && !cancel) put();
      else man.fly(...(env.p().d ? MID : AWAY), { arc: 0.2, dur: 0.25 });
    },
  }];
  let was = 0;
  s.enter = () => { was = env.p().d; man.put(...(was ? MID : AWAY)); };
  s.set = (p) => {
    seg.forEach((b, i) => b.setAttribute("aria-pressed", String(p.d === i + 1)));
    if (!!p.d !== !!was) man.fly(...(p.d ? MID : AWAY), { arc: 0.5, dur: 0.45 });
    was = p.d;
    beds.forEach((b) => { b.set(20, true); b.hideNum(); });
    slips.forEach((c) => c.set(null));
    s.robot.home();
    board.set({ head: "màn hình", lines: [p.d ? HOW[p.d - 1] : "chưa có ai dịch"] });
  };
  const work = async (i, out, me) => {
    s.robot.go(X[i] + 0.2, 0.55, { arc: 0.4 });
    await env.wait(350);
    if (!env.live(me)) return;
    beds[i].set(60);
    beds[i].hideNum();
    s.spray.at(X[i], 0.75, 0.95);
    sfx.water(i);
    board.set({ head: "đang làm", lines: [...out], tone: "good", big: 84 });
    await env.wait(420);
  };
  s.run = async (p, res, me) => {
    s.set(p);
    if (!p.d) {
      env.line(0);
      s.robot.go(1.0, -0.25, { arc: 0.15 });
      sfx.bump();
      board.set({ head: "robot không đọc được Python", lines: ["???"], tone: "bad" });
      return { ok: false, out: "", cap: "Thiếu người dịch: máy chỉ hiểu 0 và 1. Kéo phiên dịch vào!" };
    }
    const lines = res.output.trim().split("\n"), done = [];
    const translate = async (i) => {
      env.line(i);
      slips[i].set("0110…", "none").put(0, 0.75, 0);
      sfx.meter(i * 4);
      await slips[i].fly(X[i], 0.6, 0.35, { arc: 0.4, dur: 0.4 });
    };
    if (p.d === 2) {
      for (let i = 0; i < 3; i++) {
        board.set({ head: "biên dịch: dịch cả bài", lines: [`${i + 1}/3 dòng`] });
        await translate(i);
        if (!env.live(me)) return null;
      }
      env.line(-1);
      board.set({ head: "dịch xong, giờ mới chạy", lines: ["3/3 dòng"] });
      await env.wait(500);
    }
    for (let i = 0; i < 3; i++) {
      if (!env.live(me)) return null;
      if (p.d === 1) await translate(i);
      if (!env.live(me)) return null;
      done.push(lines[i]);
      await work(i, done, me);
      if (!env.live(me)) return null;
      slips[i].set(null);
    }
    env.line(-1);
    seen.add(p.d);
    const all = seen.size === 2;
    const cap = p.d === 1 ? "Thông dịch: đọc dòng nào, làm ngay dòng đó." : "Biên dịch: dịch cả bài trước, rồi mới chạy.";
    return { ok: all, cap: all ? cap : `${cap} Thử ${HOW[p.d === 1 ? 1 : 0].toLowerCase()} xem.` };
  };
  return s;
}
