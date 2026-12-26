/* Cảnh 7: máy có bọ giấu kín, em chọn tối đa 4 test để bắt. Gửi bạn: bạn gài bọ sao cho lọt qua bộ test của em. */
import { base, chips } from "../core/fn-room.js";
import { squash, puffs } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchRow } from "../core/bench-row.js";
import { benchBug } from "../core/bench-bug.js";
import { run } from "../core/py.js";
import { TESTS, HIDDEN, hidden, callOf, want, maskOf, listOf } from "./levels.js";

export function ownScene(env) {
  const s = base(env, { w: 4.6, z0: -1, z1: 1, wall: 4.3 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 3.25, z: -0.6, w: 2.8, h: 1.05 });
  const row = benchRow(s.group, TESTS, { cols: 4, cw: 1.04, ch: 1.24, y: 0.05, z: 0.1 });
  const bug = benchBug(mat);
  bug.group.position.set(1.8, 2.55, -0.2);
  bug.group.scale.setScalar(0.85);
  s.group.add(bug.group);
  s.add({ tick: (dt) => bug.tick(dt) });
  const smoke = puffs(s.group, "#2fa84f"), dare = env.dare;
  const toggle = (d) => {
    const list = listOf(env.p().t), has = list.includes(d);
    if (!has && list.length >= 4) { env.say("Đủ 4 test rồi. Bỏ bớt một cái."); return sfx.off(); }
    env.p().r = 0;
    env.change("t", maskOf(has ? list.filter((x) => x !== d) : [...list, d]));
  };
  if (!dare) TESTS.forEach((d, i) => s.hots.push({ key: "t" + i, label: "Chọn test " + d, at: row.at(i), size: 1, tap: () => toggle(d) }));
  const c = dare
    ? chips(HIDDEN.map((h, i) => ({ k: "gai" + i, text: h.chip, cls: "mono", aria: "Gài bọ " + h.chip, on: () => { env.p().r = 1; env.change("v", i); } })), "Gài một con bọ")
    : chips([{ k: "other", text: "Con bọ khác", on: () => { env.p().r = 0; env.change("v", (env.p().v + 1) % HIDDEN.length); } }], "Đổi bọ");
  s.tools = c.el;
  let ran = false;
  benchBox(s, [-2.1, -0.05, -0.6, 2.1, 3.9, 0.5]);
  s.view = { yaw: 0.02, pitch: 0.14 };
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    const list = listOf(p.t);
    if (dare) c.press((i) => !!p.r && i === p.v);
    row.reset();
    TESTS.forEach((d, i) => row.pick(i, list.includes(d)));
    screen.show(`${list.length}/4 test\n${dare && p.r ? "bọ đã gài" : "bọ đang trốn"}`, { title: dare ? "test của bạn" : "bộ test" });
    bug.calm();
    ran = false;
  };
  s.run = async (p, _, me) => {
    s.set(p);
    const list = listOf(p.t);
    if (!list.length) return { ok: false, cap: "Chạm vài trạm để chọn test đã." };
    if (dare && !p.r) return { ok: false, cap: "Gài một con bọ trước đã." };
    let caught = false;
    for (let i = 0; i < TESTS.length; i++) {
      const d = TESTS[i];
      if (!list.includes(d)) continue;
      const got = run(callOf(hidden(p.v), d), { host: {} }).output.trim(), ok = got === want(d);
      row.set(i, ok ? "ok" : "bad");
      screen.show(`điểm ${d}\n${got}`, { bad: !ok, title: ok ? "khớp" : "lệch" });
      sfx[ok ? "tick" : "off"]();
      if (!ok) { caught = true; smoke(...row.at(i)); }
      await env.wait(460);
      if (!env.live(me)) return null;
    }
    ran = true;
    squash(screen.group, 0.1);
    if (caught && !p.r) {
      p.r = 1;
      env.code.render();
    }
    if (!caught) bug.laugh(); else bug.hop();
    if (dare) return { ok: caught, cap: caught ? "Bộ test của bạn bắt được bọ này!" : "Bọ lọt lưới! Bộ test còn hở.", out: caught ? "bị bắt" : "lọt" };
    return { ok: caught, share: caught, cap: caught ? "Đèn đỏ: tóm được bọ. Gửi bộ test đi!" : "Xanh hết mà bọ vẫn cười. Đổi test!", out: caught ? "tóm được bọ" : "bọ còn trốn" };
  };
  return s;
}
