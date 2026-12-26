/* Trạm 7: gửi tin qua ống. Van ASCII làm mất dấu; van Unicode tới nơi nguyên vẹn. Chạm chữ để đếm byte. */
import { built, panel, fit, round, icon, squash, tween, wait, textCrate, puffs, ease } from "../core/kit-nha-may.js";
import { toAscii, bytes, code } from "./types.js";
import * as THREE from "/vu-tru/lib/three.module.min.js";

export const MSG = "Đi ăn phở";
export const PICK = ["i", "Đ", "ă", "ở"];

export function station7(ctx) {
  const { mat, group, snd, say } = ctx;
  group.add(built(mat, (b) => {
    b.box(0, 4.1, -0.35, 4.1, 1.45, 0.35, "#f0609e", { r: 0.17 });
    b.box(0, 1.75, -0.35, 4.1, 0.95, 0.35, "#4d94ff", { r: 0.17 });
    b.cyl(0, 2.85, -0.45, 0.24, 0.24, 1.4, "#a8d8dc", { seg: 18 });
    for (const y of [2.45, 3.3]) b.torus(0, y, -0.45, 0.27, 0.06, "#e9c58b", { rx: Math.PI / 2 });
  }));
  const theirs = panel(3.8, 1.2), mine = panel(3.8, 0.72);
  theirs.position.set(0, 4.1, -0.16);
  mine.position.set(0, 1.75, -0.16);
  group.add(theirs, mine);
  const capsule = built(mat, (b) => { b.ball(0, 0, 0, 0.24, "#ffe27a", { ky: 1.4, glow: 0.7 }); b.torus(0, 0, 0, 0.25, 0.04, "#ff9f43", { rx: Math.PI / 2 }); });
  group.add(capsule);
  const valve = new THREE.Group();
  valve.position.set(1.45, 3.15, 0);
  const wheel = built(mat, (b) => {
    b.torus(0, 0, 0, 0.4, 0.09, "#ff9f43");
    for (let i = 0; i < 3; i++) b.box(0, 0, 0, 0.8, 0.09, 0.09, "#ffd65a", { rz: (i * Math.PI) / 3 });
    b.ball(0, 0, 0.05, 0.14, "#31535c");
  });
  const vname = panel(1.25, 0.36);
  vname.position.set(0, -0.58, 0.1);
  valve.add(wheel, vname);
  group.add(valve);
  const send = built(mat, (b) => { b.cyl(0, 0, 0, 0.42, 0.48, 0.2, "#31535c"); b.ball(0, 0.1, 0, 0.36, "#ff5d5d", { ky: 0.6, glow: 0.25 }); });
  send.position.set(-1.45, 3.05, 0.1);
  send.rotation.x = 0.6;
  group.add(send);
  const sname = panel(1.0, 0.36, (g, w, h) => { round(g, 0, 0, w, h, h / 2, "#fff6df"); fit(g, "Gửi", w / 2, h / 2, w * 0.8, h * 0.74, "#10323a"); });
  sname.position.set(-1.45, 2.56, 0.25);
  group.add(sname);
  const tiles = PICK.map((c, i) => {
    const t = textCrate(mat, c, { w: 0.76, h: 0.66, color: "#fff1cf" });
    t.position.set((i - 1.5) * 1.08, 0.82, 0.55);
    group.add(t);
    return t;
  });
  const units = PICK.map((c, i) => Array.from({ length: bytes(c) }, (_, k) => {
    const u = built(mat, (b) => b.box(0, 0, 0, 0.25, 0.25, 0.25, "#7ff0c0", { r: 0.06, glow: 0.25 }));
    u.position.set((i - 1.5) * 1.08 + (k - (bytes(c) - 1) / 2) * 0.29, 0.18, 0.95);
    u.visible = false;
    group.add(u);
    return u;
  }));
  const spark = puffs(group, "#ffe27a", 22);
  let uni = false, busy = false, sent = new Set(), weighed = new Set(), finished = false;

  function screen(p, head, text, bg) {
    p.redraw((g, w, h) => {
      round(g, 0, 0, w, h, Math.min(h * 0.24, 50), bg);
      if (head) fit(g, head, w / 2, h * 0.24, w * 0.9, h * 0.22, "#6a4a55", 800);
      fit(g, text, w / 2, head ? h * 0.66 : h / 2, w * 0.92, head ? h * 0.44 : h * 0.54, "#10323a");
    });
    squash(p, 0.12);
  }
  const paintValve = () => vname.redraw((g, w, h) => {
    round(g, 0, 0, w, h, h / 2, uni ? "#7ff0c0" : "#ffd65a");
    fit(g, uni ? "Unicode" : "ASCII", w / 2, h / 2, w * 0.88, h * 0.72, "#10323a");
  });
  function turn() {
    if (busy) return;
    uni = !uni;
    ctx.hint(false);
    snd("valve");
    const from = wheel.rotation.z;
    tween(420, (k) => (wheel.rotation.z = from + (uni ? -2 : 2) * k), ease.back);
    paintValve();
    say(uni ? "Đổi sang Unicode rồi. Gửi lại!" : "Về ASCII: chỉ 128 kí tự.");
    hotS.el.classList.add("hint");
  }
  async function go() {
    if (busy) return;
    busy = true;
    ctx.hint(false);
    const alive = ctx.token(), mode = uni;
    squash(send, 0.3);
    snd("pipe");
    capsule.visible = true;
    await tween(700, (k) => capsule.position.set(0, 2.0 + 1.7 * k, -0.1));
    if (!alive()) return;
    capsule.visible = false;
    screen(theirs, "Máy bạn thân nhận", mode ? MSG : toAscii(MSG), mode ? "#e2fff0" : "#ffe9b8");
    sent.add(mode);
    if (mode) { snd("good"); spark(0, 4.2, 0.3); say("Tới nơi đủ dấu. Máy nào cũng hiểu."); }
    else { snd("boing"); say("Ơ, dấu bay đâu hết rồi?!"); }
    await wait(1800);
    if (!alive()) return;
    busy = false;
    if (!mode) { say("ASCII không có chỗ cho chữ Việt."); hotV.el.classList.add("hint"); }
    else {
      say("Chạm từng chữ xem nó nặng mấy byte.");
      tiles.forEach((t, i) => wait(i * 90).then(() => squash(t, 0.3)));
      hotT[3].el.classList.add("hint");
      check();
    }
  }
  function weigh(i) {
    const c = PICK[i], b = bytes(c);
    ctx.hint(false);
    weighed.add(c);
    squash(tiles[i], 0.3);
    units[i].forEach((u, k) => {
      u.visible = true;
      tween(320 + k * 110, (v) => (u.position.y = 0.18 + (1 - v) * 0.9), ease.back).then(() => snd("plonk"));
    });
    screen(mine, "", `“${c}” = ${code(c)} → ${b} byte`, "#f4fffc");
    say(b === 1 ? "Chữ không dấu: 1 byte thôi." : b === 2 ? `“${c}” nặng 2 byte.` : `“${c}” nặng tận 3 byte!`);
    check();
  }
  async function check() {
    if (finished || !sent.has(true) || weighed.size < 3) return;
    finished = true;
    const alive = ctx.token();
    await wait(1900);
    if (!alive()) return;
    say("Kiểu đóng gói byte đó là UTF-8.");
    ctx.done();
  }
  const hotS = ctx.hot({ label: "Nút gửi tin nhắn", key: "send", at: [-1.45, 2.9, 0.3], w: 1.1, h: 1.15, tap: go });
  const hotV = ctx.hot({ label: "Van đổi bảng mã ASCII hoặc Unicode", key: "valve", at: [1.45, 2.9, 0.3], w: 1.2, h: 1.3, tap: turn });
  const hotT = PICK.map((c, i) => ctx.hot({ label: `Chữ ${c}: xem số byte`, key: "t" + i, at: [(i - 1.5) * 1.08, 0.75, 0.8], w: 0.95, h: 1.2, tap: () => weigh(i) }));
  return {
    title: "Gửi tin cho bạn", intro: "Bấm Gửi. Bạn thân đọc ra gì?",
    box: (tall) => (tall ? [-2.2, 0, -0.5, 2.2, 4.85, 1.1] : [-2.2, -0.05, 0.4, 2.2, 4.9, 0.4]),
    hots: [hotS, hotV, ...hotT],
    enter() {
      uni = false; busy = false; finished = false; sent = new Set(); weighed = new Set();
      wheel.rotation.z = 0;
      capsule.visible = false;
      units.flat().forEach((u) => (u.visible = false));
      paintValve();
      screen(theirs, "Máy bạn thân", "…", "#fff0f6");
      screen(mine, "", MSG, "#f4fffc");
      hotS.el.classList.add("hint");
    },
    demo: { send: go, valve: turn, weigh },
    get state() { return { uni, busy, sent: sent.size, weighed: weighed.size }; },
  };
}
