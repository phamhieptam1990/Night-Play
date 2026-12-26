/* Cảnh 1: tám công tắc 0/1 gõ ra một lệnh (mã minh hoạ tự đặt). Cảnh 2: ba loa 0/1, hợp ngữ, Python cùng làm một việc. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { el, announce } from "../core/ui.js";
import { scene, mesh, makeBed, tag } from "../core/garden-io-scene.js";
import { makeCard, makeSprouts } from "../core/garden-io-props.js";
import { CODE } from "./levels.js";

export function switchScene(env) {
  const s = scene(env, { seed: 111, front: 1.45, robot: 0.78 }), board = s.board, { sfx } = env;
  const X = [-1.15, 0, 1.15];
  const beds = X.map((x, i) => s.add(makeBed(s.group, env.mat, x, -0.15, { w: 0.9, k: i, dat: 20, scale: 1.2 })));
  const bits = [0, 0, 0, 0, 0, 0, 0, 0];
  let at = 0, sent = 0, mine = 0;
  s.home(X[0] + 0.25, 0.85);
  const table = () => board.set({ head: "bảng mã tự đặt (minh hoạ)", lines: [`NHÍCH = ${CODE}`, "không phải mã máy thật"], big: 82, tone: "note" });
  const keys = bits.map((_, i) => el("button", {
    type: "button", class: "io-sw", "data-k": "bit" + i, "aria-pressed": "false", "aria-label": `Công tắc ${i + 1}`,
    on: { click: () => flip(i) },
  }));
  const paintKeys = () => keys.forEach((b, i) => {
    b.innerHTML = `${bits[i]}<i aria-hidden="true"></i>`;
    b.setAttribute("aria-pressed", String(!!bits[i]));
  });
  function flip(i) {
    env.begin();
    bits[i] ^= 1;
    sfx.meter(bits[i] * 6);
    paintKeys();
    board.set({ head: `cần: ${CODE}`, lines: [bits.join("")], big: 120 });
    announce(`công tắc ${i + 1} là ${bits[i]}`);
  }
  async function say() {
    const me = env.begin();
    board.set({ head: "em nói", lines: ['"tưới đi"'], tone: "ask" });
    env.say('"Tưới đi!" …');
    await env.wait(600);
    if (!env.live(me)) return;
    sfx.bump();
    s.robot.go(X[at] + 0.25, 0.85, { arc: 0.08 });
    board.set({ head: "máy đứng hình", lines: ["???"], tone: "bad" });
    env.say("Robot đứng hình: nó không hiểu tiếng người.");
  }
  async function send() {
    const me = env.begin();
    const word = bits.join("");
    if (word !== CODE) {
      sfx.no();
      const wrong = [...word].filter((c, i) => c !== CODE[i]).length;
      board.set({ head: "lệnh lạ, robot lắc đầu", lines: [word], tone: "bad", big: 120 });
      s.robot.go(X[at] + 0.25, 0.85, { arc: 0.1 });
      env.say(`Sai ${wrong} công tắc. So với bảng mã nhé.`);
      return;
    }
    at = Math.min(2, at + 1);
    sent++;
    board.set({ head: "robot hiểu rồi", lines: [word, "NHÍCH 1 ô"], tone: "good" });
    sfx.roll(1);
    s.robot.go(X[at] + 0.25, 0.85, { arc: 0.5, dur: 0.45 });
    await env.wait(550);
    if (!env.live(me)) return;
    beds[at].set(60);
    beds[at].hideNum();
    s.spray.at(X[at], 0.7, -0.1);
    sfx.water(1);
    bits.fill(0);
    paintKeys();
    env.done({ ok: true, cap: "Nhích một ô mà gạt 8 công tắc. Mỏi tay! Máy chỉ hiểu 0 và 1." });
  }
  const btn = (k, text, fn, cls = "") => el("button", { type: "button", class: "io-chip " + cls, "data-k": k, text, on: { click: fn } });
  s.tools = el("div", { class: "io-panel" }, [
    el("div", { class: "io-switches", role: "group", "aria-label": "Tám công tắc 0 và 1" }, keys),
    el("div", { class: "io-row" }, [btn("say", "Nói: tưới đi", say), btn("send", "Gửi lệnh", send, "go")]),
  ]);
  s.set = () => {
    bits.fill(0);
    paintKeys();
    at = 0;
    beds.forEach((b, i) => { b.set(i ? 20 : 60, true); b.hideNum(); });
    s.robot.home();
    table();
  };
  return s;
}

const WHO = [["0 và 1", "Dãy 0, 1: máy hiểu ngay, người đọc hoa mắt."], ["Hợp ngữ", "ADD là từ viết tắt: hợp ngữ. Máy vẫn cần dịch."],
  ["Python", "Python: bậc cao, ra đời 1991, gọn, dễ đọc."]];
export function speakScene(env) {
  const s = scene(env, { seed: 113, front: 1.55, robot: 0.7 }), board = s.board, { sfx } = env;
  const X = [-1.15, 0, 1.15];
  /* ba loa trên cọc */
  const horns = X.map((x, i) => {
    const g = new THREE.Group();
    g.position.set(x, -0.32, -0.3);
    s.group.add(g);
    g.add(mesh(env.mat, (b) => {
      b.cyl(0, 0.35, 0, 0.05, 0.07, 0.7, "#3c5a63", { seg: 8 });
      /* loa phễu nằm nghiêng: miệng rộng quay sang phải */
      b.cyl(0.05, 0.82, 0.05, 0.3, 0.09, 0.44, ["#ff8a1f", "#8a5cf6", "#1fa9e8"][i], { rz: -Math.PI / 2, ry: -0.5, seg: 18, glow: 0.3 });
      b.ball(-0.2, 0.82, -0.08, 0.14, "#3c5a63", { seg: 10, seg2: 8 });
    }));
    tag(g, 0.25).move(0, 1.2, 0.1).set(WHO[i][0]);
    return g;
  });
  let pulse = -1;
  s.add({ tick(dt, t) { horns.forEach((h, i) => h.scale.setScalar(i === pulse && !env.reduce ? 1 + Math.abs(Math.sin(t * 9)) * 0.12 : 1)); } });
  const two = s.add(makeSprouts(s.group, env.mat, env.reduce, { x: -0.8, z: 0.95, w: 1.0, d: 0.6 }));
  const three = s.add(makeSprouts(s.group, env.mat, env.reduce, { x: 0.8, z: 0.95, w: 1.0, d: 0.6 }));
  s.home(0, 0.55);
  const seen = new Set();
  const seg = WHO.map(([name], i) => el("button", {
    type: "button", class: "io-seg", "data-k": "who" + i, text: name, "aria-pressed": "false",
    on: { click: () => { sfx.roll(i); env.change("m", i); } },
  }));
  s.tools = el("div", { class: "io-row", role: "group", "aria-label": "Chọn loa" }, seg);
  s.set = (p) => {
    pulse = -1;
    seg.forEach((b, i) => b.setAttribute("aria-pressed", String(i === p.m)));
    two.clear(); three.clear();
    horns.forEach((h, i) => (h.rotation.x = i === p.m ? 0.12 : 0));
    board.set({ head: `loa ${WHO[p.m][0]}`, lines: ["cộng 2 và 3"] });
  };
  s.run = async (p, res, me) => {
    s.set(p);
    pulse = p.m;
    const n = env.lv().code(p).length;
    for (let i = 0; i < n; i++) {
      env.line(i);
      sfx.meter(i * 3 + p.m);
      await env.wait(p.m === 2 ? 260 : 380);
      if (!env.live(me)) return null;
    }
    two.grow(2);
    s.robot.go(-0.8, 0.55, { arc: 0.4 });
    sfx.water(1);
    await env.wait(450);
    if (!env.live(me)) return null;
    three.grow(3);
    s.robot.go(0.8, 0.55, { arc: 0.4 });
    sfx.water(2);
    await env.wait(450);
    if (!env.live(me)) return null;
    pulse = -1;
    env.line(-1);
    board.set({ head: "robot làm y như nhau", lines: ["2 + 3 = 5 cây"], tone: "good" });
    seen.add(p.m);
    const all = seen.size === 3;
    return { ok: all, out: p.m === 2 ? "5" : "", cap: all ? "Càng lên cao càng gần lời người: ba mức ngôn ngữ." : WHO[p.m][1] };
  };
  return s;
}
