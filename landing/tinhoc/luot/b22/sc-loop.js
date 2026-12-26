/* Cảnh 5-6: robot soát vé cộng dồn; cờ to nhất chuyển khi gặp toa to hơn. */
import { trainScene, picks, walk } from "../core/train-scene.js";
import { mesh } from "../core/train-world.js";
import { NUMS, SPEEDS } from "./levels.js";

export function sumScene(env) {
  const s = trainScene(env, { slots: 4, top: 2.35 }), { train } = s;
  const bot = s.robot(), board = s.board(3);
  let at = 0, res = null, owner = -1;
  train.set(NUMS);
  const bar = picks(env, "Bàn đạp soát vé", [["pedal", "Đạp 1 toa"], ["gt", "cộng > 0"], ["lt", "cộng < 0"]],
    (k) => (k === "pedal" ? pedal() : env.change("c", k === "gt" ? ">" : "<")));
  s.tools = bar;
  const home = () => { const p = train.spot(0); bot.put(p[0] - 0.5, p[2] + 0.62); };
  const money = (S) => board.set(`Túi tiền S = ${S}`, "#7a4a00");
  const reset = () => { at = 0; train.set(NUMS); train.mark(-1); home(); money(0); bar.buttons.pedal.textContent = "Đạp 1 toa"; };
  const press = (c) => { bar.buttons.gt.setAttribute("aria-pressed", String(c === ">")); bar.buttons.lt.setAttribute("aria-pressed", String(c === "<")); };
  s.set = (p, r) => { res = r; owner = p.c; press(p.c); reset(); };
  s.onLayout(home);
  /* một bước vết: robot đi tới toa i, túi đổi theo S */
  function act(st) {
    env.line(st.line);
    const { i, S } = st.vars;
    if (st.line === 2 && i !== undefined && st.act.name === "next") { s.walkTo(i); train.mark(i); env.sfx.roll(i); return 360; }
    if (st.line === 4) { money(S); env.sfx.coin(); bot.cheer(); return 420; }
    return 260;
  }
  const finish = () => {
    const S = +res.output.trim(), big = env.p().c === ">";
    money(S);
    env.line(-1);
    bot.cheer();
    return { ok: big, cap: big ? `Cộng toa dương 3 + 4: S = ${S}.` : `Đổi sang < thì chỉ cộng toa âm: S = ${S}.` };
  };
  /* một lần đạp = một toa: chạy tới trước khi vòng for lấy i kế tiếp */
  async function pedal() {
    env.stop();
    const me = env.job();
    if (!res) return;
    if (at >= res.trace.length || owner !== env.p().c) { res = env.exec(); reset(); owner = env.p().c; }
    bar.buttons.pedal.disabled = true;
    let moved = false;
    while (at < res.trace.length) {
      const st = res.trace[at];
      if (moved && st.line === 2) break;
      if (st.line === 2 && st.act.name === "next") moved = true;
      at++;
      await env.wait(act(st));
      if (!env.live(me)) { bar.buttons.pedal.disabled = false; return; }
    }
    bar.buttons.pedal.disabled = false;
    const last = res.trace[at];
    if (!last || last.act.name === "done" || res.trace.slice(at).every((x) => x.act.name !== "test" && x.line !== 4 && !(x.line === 2 && x.act.name === "next"))) {
      at = res.trace.length;
      const r = finish();
      env.out("in ra: " + res.output.trim());
      env.say(r.cap);
      bar.buttons.pedal.textContent = "Đạp lại";
      if (r.ok) env.done();
    } else {
      const v = res.trace[at - 1].vars;
      env.say(`Toa ${v.i}: A[${v.i}] = ${NUMS[v.i]}, S = ${v.S}.`);
    }
    env.reframe();
  }
  s.run = async (p, r, me) => {
    res = r;
    reset();
    const ok = await walk(env, me, r.trace, act);
    if (!ok) return null;
    at = r.trace.length;
    return finish();
  };
  return s;
}

export function maxScene(env) {
  const s = trainScene(env, { slots: 5, top: 2.35 }), { train } = s;
  const board = s.board(3);
  const bar = picks(env, "Tìm gì", [["gt", "to nhất"], ["lt", "nhỏ nhất"]], (k) => env.change("c", k === "gt" ? ">" : "<"));
  s.tools = bar;
  const flag = mesh(env.mat, (b) => {
    b.cyl(0, 0.3, 0, 0.028, 0.028, 0.7, "#2d4b63", { seg: 6 });
    b.box(0.24, 0.53, 0, 0.46, 0.26, 0.04, "#ff3d6e", { r: 0.02, glow: 0.5 });
    b.ball(0, 0.68, 0, 0.055, "#ffd23f", { glow: 1, seg: 8, seg2: 6 });
  });
  s.group.add(flag);
  let target = 0;
  const put = (k, snap) => { target = k; if (snap) { const p = train.spot(k); flag.position.set(p[0], p[1] + 1.3, p[2]); } };
  s.add({ tick(dt) {
    const p = train.spot(target), k = env.reduce ? 1 : Math.min(1, dt * 8);
    flag.position.x += (p[0] - flag.position.x) * k;
    flag.position.z += (p[2] - flag.position.z) * k;
    flag.position.y += (p[1] + 1.3 + Math.abs(p[0] - flag.position.x) * 0.5 - flag.position.y) * k;
  } });
  train.set(SPEEDS);
  train.index(false, false);
  s.set = (p) => {
    bar.buttons.gt.setAttribute("aria-pressed", String(p.c === ">"));
    bar.buttons.lt.setAttribute("aria-pressed", String(p.c === "<"));
    train.set(SPEEDS); train.mark(-1); put(0, true); board.set("");
  };
  s.onLayout(() => put(target, true));
  s.run = async (p, res, me) => {
    const word = p.c === ">" ? "To nhất" : "Nhỏ nhất";
    const ok = await walk(env, me, res.trace, (st) => {
      const { i, k, m } = st.vars;
      if (i !== undefined) train.mark(i);
      if (m !== undefined) board.set(`${word}: ${m}`, "#7a1747");
      if (k !== undefined && k !== target) { put(k); env.sfx.flag(k); return 420; }
      return 200;
    });
    if (!ok) return null;
    const [m, k] = res.output.trim().split(" ");
    train.mark(+k);
    return { ok: true, cap: `${word}: ${m}, ở chỉ số ${k} (toa thứ ${+k + 1}).` };
  };
  return s;
}
