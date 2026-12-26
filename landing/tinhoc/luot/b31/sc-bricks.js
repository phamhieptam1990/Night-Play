/* Đơn 1: chạm "Chia cho k" hoặc "k + 1". Chia không đều thì có viên dư; bỏ qua k còn chia được thì khách nhăn mặt. */
import { chips } from "../core/fn-room.js";
import { buddy } from "../core/order-kit.js";
import { yard, ticket, truck } from "./yard.js";
import { brickPile } from "./bricks.js";

export function brickScene(env) {
  const s = yard(env, { w: 4.3 }), { mat, sfx } = env;
  const pile = brickPile(s, mat);
  const tk = ticket(s, mat, { y: 2.55, w: 3.5, h: 0.72 });
  const who = buddy(mat);
  who.group.position.set(-1.78, 0, 0.85);
  who.group.scale.setScalar(0.72);
  s.group.add(who.group);
  const car = truck(s, mat, { x: 1.6, z: 0.95, k: 0.6 });
  s.box = [-2.0, -0.3, -0.8, 2.0, 2.95, 1.2];
  s.view = { yaw: 0.06, pitch: 0.24 };
  let n = 100, m = 100, k = 2, nt = [], busy = false, token = 0;
  const vars = () => env.code.vars(`<span class="printed">m = ${m} · k = ${k} · NT = [${nt.join(", ")}]</span>`);
  const sign = () => tk.set([[`ĐƠN 1 · tách ${n} viên gạch`], [nt.length ? `${n} = ${nt.join(" x ")}${m > 1 ? " x …" : ""}` : `${n} = …`, "#0c5c46", 1.3]]);
  /* lật sang cảnh khác là bỏ lượt đang diễn */
  const alive = (me) => me === token && s.group.visible;
  async function divide(me) {
    env.line(2);
    const ok = m % k === 0;
    await pile.split(k);
    if (!alive(me)) return false;
    if (!ok) {
      who.mood("bad");
      sfx.off();
      await env.wait(650);
      if (!alive(me)) return false;
      await pile.split(1, 300);
      env.say(k > 7 ? `${m} chia ${k} còn dư ${m % k}. Tăng k!` : `${m} chia ${k} còn dư ${m % k}: không đều. Tăng k!`);
      return false;
    }
    sfx.clack(1);
    env.line(3);
    await env.wait(260);
    if (!alive(me)) return false;
    nt.push(k);
    env.line(4);
    await pile.keep(k);
    if (!alive(me)) return false;
    m /= k;
    who.mood("");
    sign();
    vars();
    env.say(m > 1 ? `Chia đều! Ghi ${k} vào đơn, còn ${m} viên.` : `${n} = ${nt.join(" x ")}. Đơn xong!`);
    if (m === 1) finish(me);
    return true;
  }
  async function raise(me) {
    if (m % k === 0) {
      who.mood("bad");
      sfx.off();
      await pile.split(k);
      if (!alive(me)) return false;
      await env.wait(600);
      await pile.split(1, 300);
      env.say(`Khoan! ${m} còn chia đều cho ${k} mà.`);
      return false;
    }
    env.line(6);
    k++;
    sfx.tick();
    who.mood("");
    vars();
    env.say(`k = ${k}. Thử chia tiếp.`);
    return true;
  }
  async function finish(me) {
    env.line(7);
    who.mood("ok");
    sfx.win();
    await car.go(env);
    if (!alive(me)) return;
    env.done();
  }
  const act = (fn) => async () => {
    if (busy) return;
    if (m <= 1) return env.say("Đơn đã xong. Đổi n để làm đống khác.");
    busy = true;
    const me = token;
    await fn(me);
    if (alive(me)) { busy = false; env.line(-1); }
  };
  const c = chips([{ k: "div", text: "Chia cho k", on: act(divide) }, { k: "inc", text: "k + 1", on: act(raise) }], "Thử chia");
  s.tools = c.el;
  s.set = (p) => {
    token++;
    busy = false;
    n = m = p.n;
    k = 2;
    nt = [];
    pile.set(m);
    car.home();
    who.mood("");
    sign();
    vars();
  };
  s.run = async (p, res, me) => {
    if (m <= 1) s.set(p);
    busy = true;
    const mine = ++token;
    while (m > 1 && env.live(me) && mine === token) {
      if (m % k === 0) await divide(mine);
      else {
        /* k lớn (97): đếm nhanh, khỏi diễn từng viên */
        env.line(6);
        k++;
        sfx.tick();
        vars();
        await env.wait(k > 12 ? 40 : 240);
      }
    }
    if (mine === token) busy = false;
    if (!env.live(me) || mine !== token) return null;
    env.line(-1);
    return { ok: true, out: `in ra: [${nt.join(", ")}]`, cap: nt.length === 1 ? `NT chỉ có ${n}: là số nguyên tố.` : `${n} = ${nt.join(" x ")}. Đơn xong!` };
  };
  return s;
}
