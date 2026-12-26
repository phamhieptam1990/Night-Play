/* Cảnh 1-3: gọi toa theo chỉ số, đi ngược bằng chỉ số âm, gọi quá đuôi thì IndexError. */
import { trainScene, picks } from "../core/train-scene.js";
import { GUESTS, NUMS } from "./levels.js";

const ORDINAL = ["đầu tiên", "thứ hai", "thứ ba", "thứ tư", "thứ năm"];

export function callScene(env) {
  const s = trainScene(env, { slots: 5, top: 2.05 }), { train, pointer } = s;
  const seen = new Set();
  train.set(GUESTS, true);
  s.hots = GUESTS.map((name, i) => ({
    key: "car" + i, label: `Gọi toa chỉ số ${i}`, at: () => train.center(i), size: 1, hint: i === 1,
    tap: () => { env.put({ i }); env.play(); },
  }));
  s.set = () => {
    train.set(GUESTS, true);
    train.cars.forEach((c, k) => { if (seen.has(k)) { c.hidden = false; c.paint(); } });
    pointer.at(null);
  };
  s.run = async (p, res, me) => {
    const car = train.cars[p.i];
    pointer.at(train.spot(p.i), `A[${p.i}]`);
    env.line(1);
    await env.wait(260);
    if (!env.live(me)) return null;
    await car.open(true);
    car.hidden = false;
    car.paint();
    seen.add(p.i);
    env.sfx.yes();
    await env.wait(420);
    if (!env.live(me)) return null;
    await car.open(false);
    env.line(-1);
    const name = res.output.trim();
    return { ok: p.i > 0, cap: p.i ? `A[${p.i}] là ${name}: toa ${ORDINAL[p.i]}. Đếm từ 0!` : `A[0] là ${name}, toa đầu tiên. Thử toa khác.` };
  };
  return s;
}

export function backScene(env) {
  const s = trainScene(env, { slots: 4, top: 2.3 }), { train, pointer } = s, n = NUMS.length;
  train.set(NUMS);
  const go = (i) => {
    i = Math.max(-n, Math.min(n - 1, i));
    if (i === env.p().i) return;
    env.sfx.roll((i + n) % n);
    env.put({ i });
    env.play();
  };
  const bar = picks(env, "Đi lùi, đi tới", [["back", "◀ lùi 1", "Lùi một chỉ số"], ["next", "tới 1 ▶", "Tới một chỉ số"]],
    (k) => go(env.p().i + (k === "back" ? -1 : 1)));
  s.tools = bar;
  const mark = (i) => {
    const k = (i + n) % n;
    pointer.at(train.spot(k), `A[${i}]`);
    train.mark(k);
    bar.buttons.back.disabled = i <= -n;
    bar.buttons.next.disabled = i >= n - 1;
  };
  s.hots = [{
    key: "arrow", label: "Mũi tên chỉ số, kéo sang trái hoặc phải", size: 1.1, hint: true,
    at: () => { const p = pointer.group.position; return [p.x, p.y + 0.2, p.z]; },
    tap: () => go(env.p().i - 1),
    drag: (e) => {
      /* mỗi bề rộng một toa là một bước; qua trái quá 0 thì vòng về đuôi */
      const step = env.unit(...train.center(0)) * 1.14;
      if (drag0 === null) drag0 = { x: e.clientX, i: env.p().i };
      go(drag0.i + Math.round((e.clientX - drag0.x) / step));
    },
    drop: () => (drag0 = null),
  }];
  let drag0 = null;
  s.set = (p) => { train.set(NUMS); train.index(true, p.i < 0 || negSeen); mark(p.i); };
  let negSeen = false;
  s.run = async (p, res) => {
    if (p.i < 0) negSeen = true;
    train.index(true, negSeen);
    const v = res.output.trim();
    return {
      ok: p.i === -1,
      cap: p.i === -1 ? `Qua 0 là vòng về đuôi: A[-1] = ${v}, toa cuối.` : p.i < 0 ? `A[${p.i}] = ${v}: đếm từ đuôi lên.` : `A[${p.i}] = ${v}. Lùi tiếp đi!`,
    };
  };
  return s;
}

export function ghostScene(env) {
  const s = trainScene(env, { slots: 5, top: 2.3 }), { train, pointer } = s;
  const lamp = s.lamp(), board = s.board(3.2);
  train.set(NUMS);
  const bar = picks(env, "Chọn chỉ số để gọi", [["last", "A[len(A) - 1]"], ["over", "A[len(A)]"]],
    (k) => { env.put({ i: k === "over" ? "len(A)" : "len(A) - 1" }); env.play(); });
  s.tools = bar;
  s.set = (p) => {
    train.set(NUMS);
    pointer.at(null);
    lamp.set("");
    board.set("");
    bar.buttons.last.setAttribute("aria-pressed", String(p.i !== "len(A)"));
    bar.buttons.over.setAttribute("aria-pressed", String(p.i === "len(A)"));
  };
  s.run = async (p, res, me) => {
    const i = p.i === "len(A)" ? 4 : 3;
    env.line(1);
    pointer.at(train.spot(i), `A[${i}]`);
    await env.wait(520);
    if (!env.live(me)) return null;
    env.line(-1);
    if (res.error) {
      lamp.set("red");
      board.set("IndexError!", "#b4123a");
      env.line(res.errorInfo.line);
      env.sfx.bump();
      env.sfx.no();
      return { ok: true, cap: "Ray trống! Chỉ số chỉ chạy từ 0 đến len(A) - 1." };
    }
    lamp.set("green");
    train.mark(i);
    env.sfx.yes();
    return { ok: false, cap: `len(A) - 1 = 3: toa cuối, A[3] = ${res.output.trim()}.` };
  };
  return s;
}
