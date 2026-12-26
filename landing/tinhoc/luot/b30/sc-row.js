/* Dãy tám trạm thử. Cảnh 2: chạm từng trạm (biên, ngoài miền). Cảnh 4: sửa điều kiện rồi chạy lại cả dãy. */
import { base } from "../core/fn-room.js";
import { squash, puffs } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchRow } from "../core/bench-row.js";
import { run } from "../core/py.js";
import { TESTS, loai, callOf, want } from "./levels.js";

function bench(env) {
  const s = base(env, { w: 4.6, z0: -1, z1: 1, wall: 3.9 });
  const screen = benchScreen(s.group, env.mat, { y: 3.2, z: -0.6, w: 3.6, h: 1.05 });
  const row = benchRow(s.group, TESTS, { cols: 4, cw: 1.04, ch: 1.24, y: 0.05, z: 0.1 });
  benchBox(s, [-2.1, -0.05, -0.6, 2.1, 3.85, 0.5]);
  s.view = { yaw: 0.02, pitch: 0.14 };
  return { s, screen, row };
}

export function edgeScene(env) {
  const { s, screen, row } = bench(env), seen = new Map();
  const smoke = puffs(s.group, "#d1123f");
  TESTS.forEach((d, i) => s.hots.push({ key: "t" + i, label: "Thử điểm " + d, at: row.at(i), size: 1, tap: () => env.change("d", d) }));
  const done = () => seen.has(8) && seen.has(0) && seen.has(10) && (seen.has(-1) || seen.has(11));
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    screen.show(`vào ${p.d}\nmong: ${want(p.d)}`, { title: "thẻ test" });
    TESTS.forEach((d, i) => { row.set(i, seen.has(d) ? (seen.get(d) ? "ok" : "bad") : "off"); row.pick(i, d === p.d); });
  };
  s.run = async (p, _, me) => {
    s.set(p);
    const res = run(callOf(loai("diem > 8"), p.d), { host: {} });
    for (const st of res.trace) {
      env.line(st.line);
      await env.wait(230);
      if (!env.live(me)) return null;
    }
    const got = res.output.trim(), ok = got === want(p.d), i = TESTS.indexOf(p.d);
    seen.set(p.d, ok);
    row.set(i, ok ? "ok" : "bad");
    screen.show(`vào ${p.d} · mong: ${want(p.d)}\nmáy: ${got}`, { bad: !ok, title: ok ? "khớp" : "lệch" });
    squash(screen.group, 0.1);
    env.line(-1);
    if (!ok) { smoke(...row.at(i)); env.sfx.off(); } else env.sfx.tick();
    const need = !seen.has(8) ? "Trượt sát ranh giới Giỏi xem." : !seen.has(0) || !seen.has(10) ? "Thử hai đầu 0 và 10." : "Thử một điểm ngoài 0 đến 10.";
    const what = !ok ? "Đèn đỏ đúng ranh giới 8!" : p.d === 0 || p.d === 10 ? `${p.d} là biên: đúng.` : p.d < 0 || p.d > 10 ? `${p.d} ngoài miền: máy chặn đúng.` : `${p.d}: xanh.`;
    return { ok: done(), cap: done() ? "Biên, ngoài miền: đỏ đúng chỗ 8!" : `${what} ${need}`, out: "in ra: " + got };
  };
  return s;
}

export function fixScene(env) {
  const { s, screen, row } = bench(env);
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    screen.show(`diem ${p.c}\nchưa chạy`, { title: "bộ 8 test" });
    row.reset();
    TESTS.forEach((_, i) => row.pick(i, false));
  };
  s.run = async (p, _, me) => {
    s.set(p);
    const bad = [];
    for (let i = 0; i < TESTS.length; i++) {
      const d = TESTS[i], got = run(callOf(loai("diem " + p.c), d), { host: {} }).output.trim(), ok = got === want(d);
      env.line(3);
      row.set(i, ok ? "ok" : "bad");
      if (!ok) bad.push(d);
      env.sfx[ok ? "tick" : "off"]();
      screen.show(`điểm ${d}: ${got}`, { bad: !ok, title: `test ${i + 1}/8` });
      await env.wait(300);
      if (!env.live(me)) return null;
    }
    env.line(-1);
    screen.show(bad.length ? `đỏ ở ${bad.join(", ")}` : "8/8 xanh", { bad: !!bad.length, title: "kết quả" });
    squash(screen.group, 0.1);
    const cap = !bad.length ? "Cả dãy xanh. Sửa xong là phải test lại!" : p.c === "> 7" ? "8 xanh rồi, mà 7.5 lại đỏ. Test lại mới thấy!" : "Vẫn đỏ ở 8. Sửa dấu rồi chạy lại cả dãy.";
    return { ok: !bad.length, cap, out: bad.length ? `<span class="err">${bad.length} test đỏ</span>` : "8/8 đúng" };
  };
  return s;
}
