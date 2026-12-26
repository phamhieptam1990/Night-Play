/* Cảnh 5: ba đống kẹo 1, 2, 3. Máy lấy đúng số kẹo theo từng i của range: range(3) bỏ sót đống 3. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, mesh, fnTag } from "../core/fn-room.js";
import { fly, squash, puffs } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchLamp } from "../core/bench-lamp.js";

const PILE = [-1.3, 0, 1.3], HUE = ["#ff5c8a", "#ffb02e", "#3fbf6b"], JAR = [-0.45, 1.35, -0.2];

export function candyScene(env) {
  const s = base(env, { w: 4.4, z0: -1.2, z1: 1.5, wall: 3.8 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 3.05, z: -0.9, w: 3.2, h: 1.05 });
  s.group.add(mesh(mat, (b) => {
    b.box(JAR[0], 0.75, -0.3, 1.5, 1.2, 0.7, "#b08cff", { r: 0.18 });
    b.cyl(JAR[0], 1.5, -0.25, 0.55, 0.3, 0.34, "#e9f4f2", { seg: 18 });
    for (const x of PILE) b.cyl(x, 0.05, 0.9, 0.5, 0.55, 0.1, "#ffffff", { seg: 22 });
  }));
  const candies = [];
  PILE.forEach((x, n) => {
    for (let k = 0; k <= n; k++) {
      const c = new THREE.Group();
      c.add(mesh(mat, (b) => {
        b.ball(0, 0, 0, 0.17, HUE[n], { seg: 14 });
        for (const d of [-1, 1]) b.cone(d * 0.24, 0, 0, 0.11, 0.16, HUE[n], { rz: (d * Math.PI) / 2 });
      }));
      c.userData = { home: [x + (k - n / 2) * 0.28, 0.27 + (k % 2) * 0.06, 0.9 + (k % 2) * 0.2], pile: n };
      s.group.add(c);
      candies.push(c);
    }
    fnTag(s.group, 0.34, "#123c34").set(String(n + 1)).move(x, -0.12, 1.45);
  });
  const lamp = benchLamp(0.7);
  lamp.position.set(1.35, 1.35, 0);
  s.group.add(lamp);
  const smoke = puffs(s.group, "#ffd23f");
  const hand = fnTag(s.group, 0.3, "#0a4f46").move(0.55, 2.2, 0.2);
  benchBox(s, [-1.95, -0.3, -0.7, 1.95, 3.7, 1.35]);
  s.view = { yaw: 0.02, pitch: 0.36 };
  s.set = () => {
    document.getElementById("code").classList.remove("err");
    screen.show("máy đếm: ?", { title: "máy" });
    lamp.set("off");
    hand.set("tay đếm: 6");
    candies.forEach((c) => { c.position.set(...c.userData.home); c.visible = true; });
  };
  s.run = async (p, res, me) => {
    s.set(p);
    let total = 0;
    const took = new Set();
    for (const st of res.trace) {
      env.line(st.line);
      if (st.line !== 2) { await env.wait(120); if (!env.live(me)) return null; continue; }
      const i = st.vars.i;
      const set = candies.filter((c) => c.userData.pile === i - 1);
      for (const c of set) fly(c, [JAR[0], 1.6, -0.25], 430, 0.7).then(() => { c.visible = false; });
      if (set.length) took.add(i);
      sfx.clack(1);
      await env.wait(560);
      if (!env.live(me)) return null;
      total += i;
      screen.show(`máy đếm: ${total}`, { title: `i = ${i}, lấy đống ${i || "0 (không kẹo)"}` });
    }
    const out = res.output.trim(), ok = out === "6";
    env.line(3);
    screen.show(`máy đếm: ${out}`, { bad: !ok, title: ok ? "khớp tay đếm" : "tay đếm 6" });
    lamp.set(ok ? "ok" : "bad");
    squash(screen.group, 0.1);
    if (ok) { sfx.clack(1); smoke(1.35, 1.9, 0.3); } else sfx.off();
    const cap = {
      "3": "Máy không kêu. Vẫn sai: đống 3 còn nguyên.",
      "4": "range(4) là 0, 1, 2, 3: ra 6. Số 0 không thêm gì.",
      "1, 3": "range(1, 3) dừng trước 3: thiếu đống 3.",
      "1, 4": "range(1, 4) là 1, 2, 3: khớp tay đếm!",
    }[p.r];
    return { ok, cap, out: "in ra: " + out };
  };
  return s;
}
