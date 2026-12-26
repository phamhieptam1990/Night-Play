/* Cảnh 4-6: join quàng các toa từ; pop nhấc Tên; máy đếm tiền cộng chữ hay cộng số. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { beadScene } from "../core/train-beads-scene.js";
import { picks, walk } from "../core/train-scene.js";
import { mesh } from "../core/train-world.js";
import { FULL, LONG, DATA } from "./levels.js";
import { wordRack, GAP } from "./words.js";

export function joinScene(env) {
  const s = beadScene(env, { kind: "yard", top: 0.95 }), rack = wordRack(s, 3, 1.95), board = s.board(4.4);
  const out = s.string({ y: 0.25, per: [6, 12] });
  /* nối xong thì các toa từ rời đi, máy quay lại gần xâu mới */
  let joined = false;
  s.include(() => [-2.6, -0.3, 2.6, joined ? 2.6 : 4.9]);
  const words = FULL.split(" ");
  s.set = (p) => { joined = false; rack.show(words); out.set(""); board.set(`${p.j}.join(ds)`); s.fit(); };
  s.run = async (p, res, me) => {
    s.set(p);
    const t = res.output.replace(/\n$/, ""), j = p.j.slice(1, -1);
    /* mỗi hạt của xâu mới: lấy từ toa nào, hay là hạt nối (rơi từ trên xuống) */
    const from = [];
    words.forEach((w, k) => {
      if (k) for (const c of j) from.push(null);
      [...w].forEach((c, i) => from.push([k, i]));
    });
    out.set(t, (i) => (from[i] ? ["#1fb6e8", "#8b5cf6", "#ff6a45"][from[i][0]] : "#ff2f6d"));
    out.states(() => "off");
    env.line(2);
    await env.wait(200);
    for (let i = 0; i < from.length; i++) {
      if (!env.live(me)) return null;
      const f = from[i];
      out.beads[i].look(f ? "" : "on");
      out.arrive(i, f ? rack.rows[f[0]].spot(f[1]) : [0, 6, 0.4], 430);
      if (f) rack.rows[f[0]].beads[f[1]].look("dim");
      env.sfx.roll(i);
      await env.wait(150);
    }
    await env.wait(300);
    if (!env.live(me)) return null;
    env.line(-1);
    joined = true;
    rack.clear();
    board.set(`"${t}"`, "#0b6b3a");
    s.fit();
    env.reframe();
    const ok = j === "-";
    return { ok, cap: ok ? '"-".join(ds) nối ba từ bằng gạch ngang: Lê-Văn-An.'
      : j === " " ? "Nối bằng dấu cách là về xâu cũ. Thử hạt \"-\"." : j ? `Hạt "${j}" chen vào giữa các từ.` : "Hạt nối rỗng: các từ dính liền." };
  };
  return s;
}

export function popScene(env) {
  const s = beadScene(env, { kind: "yard", top: 1.2 }), board = s.board(4.6, 0.72);
  /* bốn chỗ xếp toa, một chỗ cao nhất để nhấc Tên lên */
  const rack = wordRack(s, 4, 0.2), lifted = s.string({ y: 0.2 + 4 * GAP + 0.25, posts: false, rope: "#ff2f6d", per: [9, 12] });
  const words = (p) => p.ten.slice(1, -1).split(" ");
  /* khung theo số từ của tên đang chọn */
  let count = 3;
  s.include(() => [-2.9, -0.3, 2.9, 0.2 + count * GAP + 0.8]);
  const bar = picks(env, "Nhấc toa cuối", [["pop", "pop(): nhấc toa cuối"]], () => env.play());
  s.tools = bar;
  /* toa xếp sát đáy: ít từ thì dùng các hàng dưới */
  const lay = (list) => rack.show([...Array(4 - words(env.p()).length).fill(""), ...list]);
  s.set = (p) => {
    count = words(p).length;
    lifted.group.position.y = (count - 4) * GAP;
    lifted.set("");
    lay(words(p));
    board.set("sline = ten.split()");
    s.fit();
  };
  s.run = async (p, res, me) => {
    s.set(p);
    env.line(2);
    const w = words(p), name = w[w.length - 1], rest = w.slice(0, -1), row = rack.rows[3];
    lifted.set(name, () => "#ff2f6d");
    lay(rest);
    env.sfx.gate(true);
    const off = lifted.group.position.y;
    await Promise.all(lifted.beads.map((_, i) => { const [x, y, z] = row.spot(i); return lifted.arrive(i, [x, y - off, z], 800); }));
    if (!env.live(me)) return null;
    lifted.states(() => "on");
    board.set(`Tên: ${name}`, "#b4123a");
    await env.wait(700);
    if (!env.live(me)) return null;
    env.line(3);
    await env.wait(500);
    if (!env.live(me)) return null;
    env.line(-1);
    board.set(`Họ đệm: ${res.vars.hodem}`, "#0b6b3a");
    return { ok: true, cap: `Tên là "${name}", họ đệm là "${res.vars.hodem}".` };
  };
  return s;
}

/* máy đếm tiền: thùng có phễu, mặt trước có khe */
function counter(env, group) {
  const g = mesh(env.mat, (b) => {
    b.box(0, 0.5, -0.4, 3.6, 1.3, 0.8, "#1aa7a0", { r: 0.2, glow: 0.2 });
    b.box(0, 1.2, -0.4, 2.7, 0.2, 0.6, "#24384c", { r: 0.05 });
    b.box(0, 1.34, -0.4, 3, 0.1, 0.75, "#ffd23f", { r: 0.04, glow: 0.3 });
    for (const x of [-1.4, 1.4]) b.ball(x, 0.9, 0.05, 0.12, "#fff3a8", { glow: 1 });
  });
  group.add(g);
  return g;
}

export function moneyScene(env) {
  const s = beadScene(env, { kind: "yard", top: 0.9 }), board = s.board(4, 0.8), body = counter(env, s.group);
  const coins = [2.9, 0, -2.9].map(() => s.string({ y: 3.1, posts: false, rope: "#ffb02e" }));
  const sum = s.string({ y: 0.45, posts: false, rope: "#17986f", per: [8, 12] });
  body.position.z = -0.1;
  s.include(() => [-3.3, -0.3, 3.3, 4]);
  const parts = DATA.split(" ");
  const bar = picks(env, "Cách cộng", [["str", "cộng chữ"], ["num", "float(x) rồi cộng"]], (way) => { env.put({ way }); s.set(env.p()); env.play(); });
  s.tools = bar;
  /* ba xâu tiền đứng cạnh nhau trên miệng máy */
  const load = () => coins.forEach((c, k) => {
    c.set(parts[k], () => "#ffa91f");
    c.states(() => "");
    c.group.position.x = [-2.65, 0, 2.65][k];
    c.group.position.y = 0;
  });
  s.set = (p) => {
    bar.buttons.str.setAttribute("aria-pressed", String(p.way === "str"));
    bar.buttons.num.setAttribute("aria-pressed", String(p.way !== "str"));
    load();
    sum.set("");
    board.set(p.way === "str" ? 'T = ""' : "T = 0");
    s.fit();
  };
  s.run = async (p, res, me) => {
    s.set(p);
    let k = 0, text = "";
    const done = await walk(env, me, res.trace, async (st) => {
      const head = env.lv().code(p)[st.line];
      if (!/T \+/.test(head)) return 130;
      const c = coins[k], x = c.group.position.x;
      c.states(() => "dim");
      env.sfx.roll(k);
      text = p.way === "str" ? text + parts[k] : String(Number(text || 0) + Number(parts[k]));
      if (p.way === "str") {
        sum.set(text, () => "#ff6a45");
        const n = parts[k].length;
        await Promise.all(Array.from({ length: n }, (_, i) => sum.arrive(text.length - n + i, [x + c.spot(i)[0], c.spot(i)[1], 0.4], 500)));
        board.set(`T = "${text}"`);
      } else board.set(`T = ${Number(text).toFixed(1)}`);
      k++;
      return 250;
    });
    if (!done) return null;
    const out = res.output.trim(), num = p.way !== "str";
    if (num) { env.sfx.yes(); board.set(`T = ${out}`, "#0b6b3a"); } else { env.sfx.no(); board.set(`T = "${out}"`, "#b4123a"); }
    return { ok: num, cap: num ? "float() đổi chữ thành số: tổng là 6.5." : 'Chưa đổi số thì chữ dính chùm: "12.53". Thử float().' };
  };
  return s;
}
