/* Cảnh 1-2: chạm hạt đọc chỉ số; giật hạt đầu để thay chữ thì dây giữ chặt (TypeError). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { beadScene } from "../core/train-beads-scene.js";
import { picks } from "../core/train-scene.js";
import { mesh } from "../core/train-world.js";
import { tween, ease } from "../core/kit-nha-may.js";
import { WORD } from "./levels.js";

export function readScene(env) {
  const s = beadScene(env, { kind: "market", top: 1.35 }), str = s.string({ y: 0.9 }), board = s.board(4.2);
  str.set(WORD);
  let neg = false;
  const call = (i) => { env.put({ i }); env.play(); };
  s.hots = [...WORD].map((ch, i) => ({ key: "bead" + i, label: `Hạt ${ch}, chỉ số ${i}`, at: () => str.spot(i), size: 0.95, hint: i === 0,
    tap: () => call(String(i)) }));
  s.tools = picks(env, "Gọi theo cách khác", [["last", "s[-1]", "Hạt cuối, chỉ số âm một"], ["over", "s[len(s)]", "Chỉ số bằng độ dài"]],
    (k) => call(k === "last" ? "-1" : "len(s)"));
  s.set = () => { str.set(WORD); str.index(true, neg); board.set(""); s.fit(); };
  s.run = async (p, res, me) => {
    if (p.i === "-1") neg = true;
    str.index(true, neg);
    s.fit();
    env.reframe();
    env.line(1);
    if (res.error) {
      str.states(() => "dim");
      board.set("IndexError!", "#b4123a");
      env.sfx.bump();
      env.sfx.no();
      env.line(res.errorInfo.line);
      return { ok: false, cap: "len(s) = 6 nhưng hạt cuối là 5: IndexError." };
    }
    const i = (Number(p.i) + WORD.length) % WORD.length;
    str.states((k) => (k === i ? "on" : ""));
    board.set(`s[${p.i}] = "${WORD[i]}"   len = 6`);
    env.sfx.roll(i);
    await env.wait(200);
    if (!env.live(me)) return null;
    env.line(-1);
    return { ok: p.i === "-1", cap: p.i === "-1" ? "s[-1] là hạt cuối: \"n\". Đếm lùi từ đuôi!" : `s[${p.i}] = "${WORD[i]}". Chỉ số đếm từ 0. Thử s[-1].` };
  };
  return s;
}

/* ổ khoá vàng kẹp vào dây khi bị giật */
function lock(env, s) {
  const g = mesh(env.mat, (b) => {
    b.box(0, -0.12, 0, 0.62, 0.48, 0.3, "#ffc02e", { r: 0.1, glow: 0.4 });
    b.torus(0, 0.12, 0, 0.2, 0.06, "#5d6f85", { arc: Math.PI, glow: 0.3 });
    b.ball(0, -0.12, 0.17, 0.07, "#4a3200");
  });
  g.visible = false;
  s.group.add(g);
  return g;
}

export function pullScene(env) {
  const s = beadScene(env, { kind: "market", top: 1.7 }), str = s.string({ y: 0.9 }), board = s.board(4.2), latch = lock(env, s);
  str.set(WORD);
  str.index(true);
  const pull = () => env.play();
  s.hots = [{ key: "pull", label: "Giật hạt đầu để thay chữ", at: () => str.spot(0), size: 1, hint: true, tap: pull, drag: () => !env.busy && pull(), drop: () => {} }];
  s.tools = picks(env, "Thử thay chữ", [["yank", "Giật hạt, thay chữ"]], pull);
  s.set = () => { env.busy = false; str.set(WORD); latch.visible = false; board.set(""); s.fit(); };
  s.run = async (p, res, me) => {
    env.busy = true;
    env.line(1);
    env.sfx.bump();
    await str.yank(0, 1100);
    env.busy = false;
    if (!env.live(me)) return null;
    str.states((i) => (i === 0 ? "bad" : ""));
    const at = str.spot(0);
    latch.position.set(at[0] + 0.52, at[1] - 0.02, 0.5);
    latch.visible = true;
    tween(360, (k) => latch.scale.setScalar(k), ease.back);
    board.set("TypeError!", "#b4123a");
    env.sfx.no();
    env.line(res.errorInfo?.line ?? 1);
    return { ok: !!res.error, cap: "Dây giữ chặt: TypeError. Xâu không sửa được từng kí tự." };
  };
  return s;
}
