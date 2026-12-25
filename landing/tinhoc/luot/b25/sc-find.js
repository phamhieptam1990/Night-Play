/* Cảnh 1-3: kính lúp tìm xâu con; chém dây ở dấu cách; đổi kéo sang dấu phẩy. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { beadScene } from "../core/train-beads-scene.js";
import { STEP } from "../core/train-beads.js";
import { picks } from "../core/train-scene.js";
import { mesh } from "../core/train-world.js";
import { TEXT, SPACED, LIST } from "./levels.js";
import { wordRack } from "./words.js";

/* kính lúp: vành tròn quay mặt ra, tay cầm chéo */
function lens(env, group) {
  const g = mesh(env.mat, (b) => {
    b.torus(0, 0, 0, 0.62, 0.11, "#4a27a3", { glow: 0.4, seg: 32 });
    b.box(0.66, -0.66, 0, 0.18, 0.62, 0.18, "#ffb02e", { rz: Math.PI / 4, r: 0.06, glow: 0.3 });
  });
  group.add(g);
  return g;
}

export function findScene(env) {
  const s = beadScene(env, { kind: "yard", top: 1.15, per: [5, 12] }), str = s.string({ y: 0.95 }), board = s.board(4.2);
  str.set(TEXT);
  const glass = lens(env, s.group), goal = new THREE.Vector3(), seen = new Set();
  s.add({ tick(dt) { glass.position.lerp(goal, Math.min(1, dt * 10)); } });
  const over = (i) => { const p = str.spot(i); goal.set(p[0], p[1], 0.75); };
  s.set = () => { str.set(TEXT); str.index(true); board.set(""); over(0); glass.position.copy(goal); s.fit(); };
  s.run = async (p, res, me) => {
    s.set();
    const q = p.q.slice(1, -1), at = Number(res.output), n = [...q].length;
    env.line(1);
    const end = at < 0 ? TEXT.length - n : at;
    for (let i = 0; i <= end; i++) {
      over(i);
      const hit = i === at;
      str.states((k) => (k >= i && k < i + n ? (hit ? "good" : "on") : ""));
      if (hit) env.sfx.yes(); else env.sfx.roll(i);
      await env.wait(hit ? 420 : 300);
      if (!env.live(me)) return null;
    }
    env.line(-1);
    if (at < 0) { str.states(() => "dim"); env.sfx.no(); }
    board.set(`find ${p.q} → ${at}`, at < 0 ? "#b4123a" : "#0b6b3a");
    seen.add(q);
    const cap = q === "AB" ? '"AB" viết hoa khác "ab": không thấy nên được -1.'
      : q === "12" ? '"12" bắt đầu ở chỉ số 6. Giờ thử "AB".'
      : q === "b" ? '"b" có hai chỗ, find cho chỗ đầu tiên: 1.' : '"ab" nằm ngay đầu xâu: vị trí 0.';
    return { ok: seen.has("12") && seen.has("AB"), cap };
  };
  return s;
}

/* chia xâu theo kết quả split: trả vị trí bắt đầu của từng đoạn trong xâu gốc */
const starts = (src, parts) => { let k = 0; return parts.map((w) => { k = src.indexOf(w, k); const a = k; k += w.length; return a; }); };

/* dây gốc ở trên; chém xong hạt bay xuống thành các toa từ */
function chopper(env, src, o) {
  /* xâu gốc đứng đúng chỗ các toa từ sẽ xuất hiện: chém xong thì nó biến mất, máy hẹp vẫn thấy hạt to */
  const s = beadScene(env, { kind: "yard", top: o.top }), str = s.string({ y: 0.7, per: o.per }), board = s.board(4.4);
  const rack = wordRack(s, 3, 0.3);
  s.include(() => [-2.6, -0.3, 2.6, 0.7 + (str.rows - 1) * 1.9 + 0.6]);
  const reset = () => {
    str.set(src);
    str.index(false);
    rack.clear();
    board.set("");
    s.fit();
  };
  const chop = async (parts, me) => {
    const at = starts(src, parts);
    rack.show(parts);
    rack.rows.forEach((r) => r.states(() => "off"));
    str.states((i) => (at.some((a, k) => i >= a && i < a + parts[k].length) ? "" : "bad"));
    env.sfx.gate(true);
    await env.wait(420);
    if (!env.live(me)) return false;
    for (let w = 0; w < parts.length; w++) {
      const r = rack.rows[w];
      r.states(() => "");
      r.beads.forEach((_, i) => r.arrive(i, str.spot(at[w] + i), 480));
      str.states((i) => (i >= at[w] && i < at[w] + parts[w].length ? "dim" : at.some((a, k) => i >= a && i < a + parts[k].length) ? (i < at[w] ? "dim" : "") : "bad"));
      env.sfx.roll(w);
      await env.wait(260);
      if (!env.live(me)) return false;
    }
    await env.wait(300);
    if (!env.live(me)) return false;
    str.set("");
    return true;
  };
  return { s, str, board, reset, chop };
}

export function chopScene(env) {
  const { s, str, board, reset, chop } = chopper(env, SPACED, { top: 1.1, per: [4, 12] });
  const go = () => { if (!env.busy) env.play(); };
  s.tools = picks(env, "Tách từ", [["chop", "Chém: split()"]], go);
  /* vuốt hoặc chạm ngay trên hạt dấu cách */
  s.hots = [...SPACED].map((c, i) => (c === " " ? { key: "space" + i, label: "Chém ở dấu cách", at: () => str.spot(i), size: 0.95, hint: i === 2,
    tap: go, drag: go, drop: () => {} } : null)).filter(Boolean);
  s.set = () => { env.busy = false; reset(); };
  s.run = async (p, res, me) => {
    env.busy = true;
    const parts = res.vars.ds;
    env.line(1);
    const done = await chop(parts, me);
    env.busy = false;
    if (!done) return null;
    env.line(-1);
    board.set(`${parts.length} từ`, "#0b6b3a");
    return { ok: true, cap: "Hai dấu cách liền nhau cũng không sinh từ rỗng: vẫn 3 từ." };
  };
  return s;
}

export function sepScene(env) {
  const { s, str, board, reset, chop } = chopper(env, LIST, { top: 1.1, per: [6, 12] });
  s.set = (p) => {
    reset();
    str.states((i) => (LIST[i] === p.sep.slice(1, -1) ? "on" : ""));
    board.set(`split(${p.sep})`);
  };
  s.run = async (p, res, me) => {
    const parts = res.vars.ds;
    env.line(1);
    if (parts.length === 1) {
      str.states(() => "dim");
      env.sfx.no();
      board.set("1 đoạn", "#b4123a");
      env.line(-1);
      return { ok: false, cap: "Không có dấu cách nào nên cả xâu là một đoạn. Đổi kéo!" };
    }
    if (!(await chop(parts, me))) return null;
    env.line(-1);
    board.set(`${parts.length} đoạn`, "#0b6b3a");
    return { ok: true, cap: 'split(",") cắt đúng ở dấu phẩy: ba đoạn gà, vịt, chó.' };
  };
  return s;
}
