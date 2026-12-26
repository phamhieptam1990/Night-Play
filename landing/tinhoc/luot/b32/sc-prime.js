/* Cổng số nguyên tố: em tự là vòng while. Mỗi k: chọn "k + 1" hay kéo phanh break; phanh sớm thì chưa biết gì, quên phanh thì thử thừa. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { chips, mesh } from "../core/fn-room.js";
import { tween } from "../core/kit-nha-may.js";
import { board, buddy } from "../core/order-kit.js";
import { hall } from "./hall.js";

export function primeScene(env) {
  const s = hall(env), { mat, sfx } = env;
  const big = board(mat, 2.9, 0.92, { frame: "#ffd23f", bg: "#21164f", ink: "#ffffff", mono: true });
  big.group.position.set(0, 2.32, -0.4);
  s.group.add(big.group);
  const info = board(mat, 2.9, 0.42, { frame: "#5a48bd" });
  info.group.position.set(0, 1.5, -0.4);
  s.group.add(info.group);
  s.group.add(mesh(mat, (b) => {
    b.box(0, 0.06, 0.25, 3.9, 0.12, 0.5, "#31535c", { r: 0.04 });
    for (const x of [-1.95, 1.95]) b.box(x, 0.62, 0.25, 0.18, 1.2, 0.3, "#e0476c", { r: 0.06 });
  }));
  const cart = new THREE.Group();
  cart.add(mesh(mat, (b) => {
    b.box(0, 0.36, 0, 0.56, 0.34, 0.42, "#22b8a6", { r: 0.1 });
    for (const x of [-0.18, 0.18]) b.cyl(x, 0.18, 0.22, 0.1, 0.1, 0.06, "#1d2b3a", { rx: Math.PI / 2 });
  }));
  const tag = board(mat, 0.5, 0.3, { frame: "#0f766e", mono: true });
  tag.group.position.set(0, 0.74, 0.1);
  cart.add(tag.group);
  cart.position.set(-1.5, 0, 0.3);
  s.group.add(cart);
  const lever = new THREE.Group();
  lever.position.set(1.45, 0.1, 0.8);
  lever.add(mesh(mat, (b) => { b.cyl(0, 0.3, 0, 0.05, 0.05, 0.6, "#31535c"); b.ball(0, 0.66, 0, 0.17, "#e0245e"); }));
  s.group.add(lever);
  const who = buddy(mat, { body: "#8a7cf6", hat: "#22b8a6" });
  who.group.position.set(-1.6, 0, 0.9);
  who.group.scale.setScalar(0.6);
  s.group.add(who.group);
  s.hots.push({ key: "lever", label: "Kéo phanh: break", at: [1.45, 0.7, 0.8], size: 0.8, tap: () => brake() });
  s.box = [-2.1, -0.3, -0.6, 2.1, 2.85, 1.2];
  s.view = { yaw: 0, pitch: 0.28 };
  let n = 49, k = 2, over = false, busy = false, extra = 0, token = 0, found = 0;
  const alive = (me) => me === token && s.group.visible;
  const x = () => -1.5 + Math.min(1, (k - 2) / Math.max(1, Math.floor(Math.sqrt(n)) - 1)) * 3;
  const vars = (la = !found) => env.code.vars(`<span class="printed">k = ${k} · la_nt = ${la && n > 1 ? "True" : "False"}</span>`);
  function paint() {
    const inside = k * k <= n, r = n % k;
    big.set([[`n = ${n}`, "#ffe27a"], [over ? "✓ xong" : inside ? `${n} % ${k} = ${r}` : `${k} * ${k} > ${n}`, inside && r === 0 ? "#ff9db8" : "#8dffc4"]]);
    info.set([[`k * k = ${k * k} ${inside ? "<=" : ">"} ${n}`, "#2b2160"]]);
    tag.set([[`k=${k}`]]);
    cart.position.x = x();
    vars();
  }
  function finish(cap, mood) {
    over = true;
    who.mood(mood);
    paint();
    env.line(8);
    env.code.vars(`<span class="printed">in ra: ${k} ${found ? "False" : n > 1 ? "True" : "False"}</span>`);
    env.say(cap);
    sfx.win();
    env.done();
  }
  /* hết điều kiện k * k <= n thì vòng tự dừng, khỏi ai phanh */
  async function ending(me) {
    if (k * k <= n) return false;
    env.line(3);
    await env.wait(300);
    if (!alive(me)) return true;
    finish(found ? `Hết vòng. ${n} không nguyên tố, nhưng thử thừa ${extra} lần.` : `k * k > ${n}: hết vòng. ${n} là số nguyên tố!`, found ? "bad" : "ok");
    return true;
  }
  async function step() {
    if (busy) return;
    if (over) return env.say("Xong rồi. Đổi n hoặc bấm ↺.");
    busy = true;
    const me = token, hit = n % k === 0;
    if (hit) found = found || k;
    const late = !!found;
    if (late) extra++;
    env.line(7);
    k++;
    sfx.tick();
    const from = cart.position.x;
    await tween(260, (t) => (cart.position.x = from + (x() - from) * t));
    if (!alive(me)) return;
    paint();
    who.mood(late ? "bad" : "");
    env.say(late ? `✗ Đã gặp ước ${found} rồi, chạy tiếp là thử thừa.` : n % k === 0 && k * k <= n ? `${n} % ${k} = 0. Giờ làm gì?` : `k = ${k}. ${n} % ${k} = ${n % k}.`);
    await ending(me);
    if (alive(me)) busy = false;
  }
  async function brake() {
    if (busy) return;
    if (over) return env.say("Xong rồi. Đổi n hoặc bấm ↺.");
    if (n % k !== 0) {
      sfx.off();
      who.mood("bad");
      return env.say(`✗ ${n} chia ${k} còn dư ${n % k}: chưa biết gì, đừng phanh.`);
    }
    busy = true;
    const me = token;
    found = found || k;
    env.line(5);
    await env.wait(260);
    if (!alive(me)) return;
    env.line(6);
    sfx.clack(1);
    await tween(280, (t) => (lever.rotation.z = -t * 0.8));
    if (!alive(me)) return;
    busy = false;
    finish(`✓ break! ${n} = ${k} × ${n / k}, không nguyên tố.`, "ok");
  }
  const c = chips([{ k: "kinc", text: "k + 1", on: step }, { k: "brk", text: "phanh: break", on: brake }], "Một vòng while");
  s.tools = c.el;
  s.set = (p) => {
    token++;
    n = p.n;
    k = 2;
    over = busy = false;
    extra = found = 0;
    lever.rotation.z = 0;
    who.mood("");
    paint();
  };
  s.run = async (p) => {
    s.set(p);
    const me = token;
    if (await ending(me)) return null;
    return { ok: false, out: `k = 2 · la_nt = True`, cap: n % 2 === 0 ? `${n} % 2 = 0. Giờ làm gì?` : `${n} % 2 = ${n % 2}. Chưa chia hết.` };
  };
  return s;
}
