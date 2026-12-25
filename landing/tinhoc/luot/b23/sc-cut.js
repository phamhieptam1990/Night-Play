/* Cảnh 3-4 (remove và ValueError), cảnh 7 (điều độ: ít lệnh nhất). */
import { trainScene, picks } from "../core/train-scene.js";
import { mesh } from "../core/train-world.js";
import { BASE, GOODS, HALL, TARGET, MOVES, pyList } from "./levels.js";

/* loa ga: rung khi kêu lỗi */
function horn(env, s) {
  const g = mesh(env.mat, (b) => {
    b.cyl(0, 0.6, 0, 0.05, 0.07, 1.6, "#2d4b63", { seg: 8 });
    b.cone(0.16, 1.45, 0, 0.34, 0.5, "#ffb02e", { rz: Math.PI / 2, seg: 18, glow: 0.3 });
    b.ball(-0.12, 1.45, 0, 0.13, "#2d4b63", { seg: 10 });
  });
  s.group.add(g);
  let left = 0;
  s.add({ tick(dt, t) { left = Math.max(0, left - dt); g.rotation.z = left && !env.reduce ? Math.sin(t * 40) * 0.09 : 0; } });
  s.onLayout(() => { const b = s.box; g.position.set(b[0] + 0.3, 0, -0.75); });
  return () => (left = 1.2);
}

function removeScene(env, start, names, o) {
  const s = trainScene(env, { slots: start.length, top: 2.35 }), { train, pointer } = s;
  const board = s.board(3.2);
  const shout = o.horn ? horn(env, s) : null;
  train.set(start);
  const bar = picks(env, "Hô tên hàng", [...names.map((n) => [n, `remove("${n}")`]), ["reset", "Làm lại"]], act);
  s.tools = bar;
  const paint = () => {
    const { ops } = env.p(), res = env.exec();
    names.forEach((n) => (bar.buttons[n].disabled = ops.length >= 3 || !!res.error));
    bar.buttons.reset.disabled = !ops.length;
  };
  async function act(key) {
    if (key === "reset") { env.put({ ops: [] }); s.set(env.p(), env.exec()); return env.say("Đoàn tàu về như cũ."); }
    const before = train.values;
    env.put({ ops: [...env.p().ops, `A.remove("${key}")`] });
    const res = env.exec(), me = env.job(), line = env.p().ops.length;
    env.line(line);
    pointer.at(null);
    if (res.error) {
      board.set("ValueError!", "#b4123a");
      shout?.();
      env.sfx.bump();
      env.sfx.no();
      paint();
      env.out('<b class="err">ValueError</b>');
      env.say(`Loa ga: ValueError! Không có "${key}" để tháo.`);
      env.reframe();
      return o.done(key, res);
    }
    const at = before.indexOf(key), twice = before.filter((v) => v === key).length > 1;
    train.mark(at);
    pointer.at(train.spot(at), "đi!");
    await env.wait(420);
    if (!env.live(me)) return;
    train.mark(-1);
    pointer.at(null);
    env.sfx.gate(false);
    await train.to(res.vars.A);
    if (!env.live(me)) return;
    env.line(-1);
    paint();
    env.out("in ra: " + res.output.trim());
    env.say(twice ? `Chỉ toa "${key}" ĐẦU TIÊN rời tàu.` : `Đã tháo toa "${key}".`);
    env.reframe();
    o.done(key, res, twice);
  }
  s.set = (p, res) => {
    train.set(res.vars.A);
    train.mark(-1);
    pointer.at(null);
    board.set(res.error ? "ValueError!" : "", "#b4123a");
    paint();
  };
  s.run = async () => null;
  return s;
}

export const goodsScene = (env) => removeScene(env, GOODS, ["cam", "táo", "nho"], { done: (k, res, twice) => twice && env.done() });
export const hornScene = (env) => removeScene(env, HALL, ["xoài", "Cam", "táo"], { horn: true, done: (k, res) => res.error && env.done() });

export function planScene(env) {
  const s = trainScene(env, { slots: 5, top: 2.4 }), { train } = s;
  const board = s.board(4, 0.7), lamp = s.lamp();
  train.set(BASE);
  const bar = picks(env, "Lệnh điều độ", [...Object.entries(MOVES).map(([k, code]) => [k, code.slice(2)]), ["reset", "Làm lại"], ["more", "Khoe"]], act);
  s.tools = bar;
  const goal = pyList(TARGET);
  const won = () => String(env.exec().vars.A) === String(TARGET);
  const paint = () => {
    const { ops } = env.p(), res = env.exec(), stop = ops.length >= 5 || !!res.error || won();
    for (const k in MOVES) bar.buttons[k].disabled = stop;
    bar.buttons.reset.disabled = !ops.length;
    bar.buttons.more.disabled = !won();
    lamp.set(won() ? "green" : res.error ? "red" : "");
    board.set(won() ? `Đúng đoàn! ${ops.length} lệnh` : `Cần: ${goal}`, won() ? "#0b6b3a" : "#0b4666");
  };
  async function act(key) {
    if (key === "more") return env.share().open();
    if (key === "reset") { env.put({ ops: [] }); s.set(env.p(), env.exec()); env.reframe(); return env.say("Làm lại từ đoàn A."); }
    env.put({ ops: [...env.p().ops, MOVES[key]] });
    const res = env.exec(), me = env.job(), n = env.p().ops.length;
    env.line(n);
    if (res.error) {
      paint();
      env.sfx.no();
      env.out('<b class="err">ValueError</b>');
      return env.say("ValueError: toa đó không còn. Bấm Làm lại.");
    }
    env.sfx.gate(true);
    s.slots(Math.max(5, res.vars.A.length));
    env.reframe();
    await train.to(res.vars.A);
    if (!env.live(me)) return;
    env.line(-1);
    paint();
    env.out("in ra: " + res.output.trim());
    env.reframe();
    if (!won()) return env.say(n >= 5 ? "Hết 5 lệnh mà chưa đúng. Bấm Làm lại." : `${n} lệnh rồi. So với biển nào.`);
    env.say(n === 3 ? "Đúng đoàn với 3 lệnh: ít nhất luôn!" : `Đúng đoàn, ${n} lệnh. Ít hơn được đó.`);
    env.done();
  }
  s.set = (p, res) => { s.slots(Math.max(5, res.vars.A.length)); train.set(res.vars.A); train.mark(-1); paint(); };
  s.hush = () => { env.out(""); board.set(`Cần: ${goal}`); lamp.set(""); train.set(BASE); };
  /* clip chỉ cho xem đoàn A và đoàn cần xếp, không lộ lệnh */
  s.demo = async () => {
    train.set([]);
    for (let i = 1; i <= BASE.length; i++) await train.to(BASE.slice(0, i), [4, 1.2, 0]);
  };
  s.run = async () => null;
  return s;
}
