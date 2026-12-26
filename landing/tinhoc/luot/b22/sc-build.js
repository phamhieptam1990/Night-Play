/* Cảnh 4 (đổi hàng, append, del) và cảnh 7 (đoàn tàu lớp em, đố bạn A[-2]). */
import { trainScene, picks } from "../core/train-scene.js";
import { NUMS, CREW, MAXCARS, crewIds } from "./levels.js";

export function editScene(env) {
  const s = trainScene(env, { slots: 4, top: 2.2 }), { train, pointer } = s;
  /* khung nới theo số toa: tới 5 toa một hàng, hơn thì lên cầu cạn */
  const fit = (n) => { s.slots(Math.max(4, n)); env.reframe(); };
  train.set(NUMS);
  const bar = picks(env, "Lệnh với đoàn tàu", [["set", ""], ["append", "A.append(5)"], ["del", ""], ["reset", "Làm lại"]], act);
  s.tools = bar;
  const kinds = new Set();
  function paint() {
    const { k, ops } = env.p(), full = ops.length >= 4;
    bar.buttons.set.textContent = `A[${k}] = 9`;
    bar.buttons.del.textContent = `del A[${k}]`;
    bar.buttons.set.disabled = full || !train.cars.length;
    bar.buttons.del.disabled = full || !train.cars.length;
    bar.buttons.append.disabled = full || train.cars.length >= 6;
    bar.buttons.reset.disabled = !ops.length;
    pointer.at(train.cars.length ? train.spot(k) : null, `A[${k}]`);
  }
  const hot = (i) => ({ key: "car" + i, label: `Chọn toa chỉ số ${i}`, size: 1, at: () => train.center(i), tap: () => pick(i) });
  function hots() { s.hots = train.cars.map((c, i) => hot(i)); }
  function pick(i) { env.put({ k: i }); env.sfx.meter(i); paint(); env.say(`Đã chọn A[${i}] = ${train.values[i]}.`); }
  async function act(kind) {
    const { k, ops } = env.p();
    if (kind === "reset") {
      env.put({ ops: [], k: 2 });
      s.set(env.p(), env.exec());
      env.hots();
      return env.say("Đoàn tàu về như cũ.");
    }
    const line = kind === "set" ? `A[${k}] = 9` : kind === "del" ? `del A[${k}]` : "A.append(5)";
    env.put({ ops: [...ops, line] });
    const res = env.exec(), list = res.vars.A;
    env.line(res.trace.length - 1);
    env.put({ k: Math.max(0, Math.min(env.p().k, list.length - 1)) });
    env.line(res.trace.length - 1);
    env.sfx[kind === "set" ? "umbrella" : "gate"](kind === "append");
    const me = env.job();
    pointer.at(null);
    fit(Math.max(list.length, train.cars.length));
    await train.to(list);
    if (!env.live(me)) return;
    fit(list.length);
    env.line(-1);
    hots();
    env.hots();
    paint();
    kinds.add(kind);
    env.say(kind === "set" ? `Sửa: A[${k}] giờ là 9.` : kind === "del" ? `del: toa A[${k}] rời tàu, toa sau dồn lên.` : "append: nối thêm một toa ở đuôi.");
    env.reframe();
    if (kinds.size === 3) env.done();
  }
  s.set = (p, res) => { s.slots(Math.max(4, res.vars.A.length)); train.set(res.vars.A); train.mark(-1); hots(); paint(); };
  s.run = async () => null;
  hots();
  return s;
}

export function crewScene(env) {
  const s = trainScene(env, { slots: MAXCARS, top: 2.45 }), { train, pointer } = s;
  const lamp = s.lamp(), board = s.board(3.2);
  const list = () => crewIds(env.p().crew);
  const bar = picks(env, "Chọn bạn lên tàu", [...CREW.map((n, i) => ["name" + i, n, `Mời ${n} lên tàu`]),
    ["pop", "Bỏ cuối"], ["more", "Khoe tàu"]], act);
  s.tools = bar;
  function paint() {
    const ids = list();
    CREW.forEach((n, i) => (bar.buttons["name" + i].disabled = ids.includes(i) || ids.length >= MAXCARS));
    bar.buttons.pop.disabled = !ids.length;
    bar.buttons.more.disabled = ids.length < 3;
  }
  function hots() {
    s.hots = train.cars.map((c, i) => ({ key: "car" + i, label: `Đoán: A[-2] là toa ${i + 1}`, size: 1, at: () => train.center(i), tap: () => guess(i) }));
  }
  async function act(key) {
    if (key === "more") return env.share().open();
    const ids = list(), next = key === "pop" ? ids.slice(0, -1) : [...ids, +key.slice(4)];
    env.put({ crew: next.join("") });
    pointer.at(null);
    lamp.set("");
    board.set(next.length >= 3 ? "A[-2] là ai?" : "");
    env.sfx.gate(key !== "pop");
    train.mark(-1);
    paint();
    const me = env.job();
    await train.to(next.map((i) => CREW[i]));
    if (!env.live(me)) return;
    hots();
    env.hots();
    env.say(next.length < 3 ? `Đã có ${next.length} toa. Cần ít nhất 3.` : "A[-2] là ai? Chạm vào toa đó.");
    env.reframe();
  }
  function guess(i) {
    const n = train.cars.length;
    if (n < 3) return env.say("Mời ít nhất 3 bạn đã.");
    const res = env.exec(), right = i === n - 2;
    pointer.at(train.spot(n - 2), "A[-2]");
    if (!right) pointer.at(train.spot(i), `A[${i - n}]`);
    train.mark(i);
    lamp.set(right ? "green" : "red");
    env.sfx[right ? "done" : "no"]();
    if (!right) return env.say(`Toa đó là A[${i - n}]. Đếm lại từ đuôi nha.`);
    board.set(`A[-2] là ${res.output.trim()}`, "#0b6b3a");
    env.out("in ra: " + res.output.trim());
    env.say(`Đúng! A[-2] là ${res.output.trim()}, toa kế cuối.`);
    env.done();
  }
  s.set = (p) => {
    const names = crewIds(p.crew).map((i) => CREW[i]);
    train.set(names);
    train.mark(-1);
    pointer.at(null);
    lamp.set("");
    board.set(names.length >= 3 ? "A[-2] là ai?" : "");
    hots();
    paint();
  };
  /* ảnh khoe không được lộ đáp án */
  s.hush = () => { pointer.at(null); lamp.set(""); train.mark(-1); board.set("A[-2] là ai?"); env.out(""); };
  s.demo = async () => {
    const names = train.values;
    train.set([]);
    for (let i = 1; i <= names.length; i++) await train.to(names.slice(0, i), [4, 1.2, 0]);
  };
  s.run = async () => null;
  return s;
}
