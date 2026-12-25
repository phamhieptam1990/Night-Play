/* Cảnh 4: sáu lọ có nhãn. Gây đúng lỗi thì con bọ bay vào lọ. Lọ thụt lề bị chặn ở cổng, trước khi chạy. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, mesh } from "../core/fn-room.js";
import { panel, round, fit, fly, puffs, squash } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchBug } from "../core/bench-bug.js";
import { BUGS } from "./levels.js";

const KEYS = Object.keys(BUGS), COLORS = ["#e4572e", "#7c4dff", "#1f9ad6", "#2fa84f", "#e07800", "#d1317f"];
const at = (i) => [i % 2 ? 1.02 : -1.02, 2.72 - Math.floor(i / 2) * 1.16, 0.15];

export function jarsScene(env) {
  const s = base(env, { w: 4.3, z0: -1, z1: 1, wall: 4.8 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 4.5, z: -0.6, w: 3.6, h: 0.95 });
  const smoke = puffs(s.group, "#6b7b85"), caught = new Set();
  const glass = new THREE.MeshBasicMaterial({ color: "#d9f4ff", transparent: true, opacity: 0.45, depthWrite: false });
  const jars = KEYS.map((k, i) => {
    const [x, y, z] = at(i), gate = k === "indent";
    s.group.add(mesh(mat, (b) => {
      b.box(x, y - 0.1, z, 1.95, 0.1, 0.7, "#2f8f86", { r: 0.03 });
      b.torus(x, y + 0.76, z, 0.36, 0.05, gate ? "#ffd23f" : "#31535c", { rx: Math.PI / 2 });
      if (gate) for (let j = -2; j <= 2; j++) b.box(x + j * 0.2, y + 0.4, z + 0.45, 0.06, 0.72, 0.04, j % 2 ? "#1d3a42" : "#ffd23f", { r: 0 });
    }));
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.74, 20, 1, true), glass);
    tube.position.set(x, y + 0.4, z);
    tube.renderOrder = 3;
    s.group.add(tube);
    const tag = panel(1.9, 0.34, null, { px: 190 });
    tag.position.set(x, y - 0.1, z + 0.4);
    s.group.add(tag);
    const bug = benchBug(mat, COLORS[i]);
    bug.group.scale.setScalar(0.82);
    bug.group.position.set(x, y, z);
    bug.group.visible = false;
    s.add({ tick: (dt) => bug.tick(dt) });
    s.group.add(bug.group);
    s.hots.push({ key: "lo-" + k, label: `Gây lỗi ${BUGS[k].name}`, at: [x, y + 0.35, z + 0.4], size: 1.1, tap: () => env.change("q", k) });
    const paint = (on, sel) => tag.redraw((g, W, H) => {
      round(g, 0, 0, W, H, H * 0.3, sel ? "#ffc233" : on ? "#0a4f46" : "#ffffff");
      fit(g, (on ? "✓ " : "") + BUGS[k].name, W / 2, H / 2, W * 0.94, H * 0.7, on && !sel ? "#eafff8" : "#0c2633", 900);
    });
    return { bug, paint, x, y, z };
  });
  benchBox(s, [-2.05, 0.05, -0.6, 2.05, 5.05, 0.8]);
  s.view = { yaw: 0.02, pitch: 0.16 };
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    screen.show(`đã bắt ${caught.size}/6`, { title: "bộ sưu tập bọ" });
    jars.forEach((j, i) => { j.paint(caught.has(KEYS[i]), KEYS[i] === p.q); j.bug.group.visible = caught.has(KEYS[i]); });
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const i = KEYS.indexOf(p.q), j = jars[i], name = res.error.split(":")[0], early = p.q === "indent";
    j.bug.group.visible = false;
    for (const st of res.trace) {
      env.line(st.line);
      await env.wait(280);
      if (!env.live(me)) return null;
    }
    document.getElementById("code").classList.add("err");
    env.line(res.errorInfo.line);
    screen.show(`${name}\ndòng ${res.errorInfo.lineNo}`, { bad: true, title: early ? "cổng chặn: chưa chạy" : "đang chạy, dừng" });
    smoke(0, 3.95, 0.3);
    sfx.off();
    j.bug.group.visible = true;
    j.bug.group.position.set(0, 3.6, 0.5);
    await fly(j.bug.group, [j.x, j.y, j.z], 640, 0.5);
    if (!env.live(me)) return null;
    squash(j.bug.group, 0.2);
    sfx.clack(1);
    const fresh = !caught.has(p.q);
    caught.add(p.q);
    j.paint(true, true);
    const done = caught.size === 6;
    const cap = early ? "Thụt lề sai: máy chặn trước khi chạy, như lỗi cú pháp."
      : done && fresh ? "Đủ sáu con bọ trong lọ!" : `Bắt được ${name}. Đã có ${caught.size}/6.`;
    return { ok: done, cap, out: `<span class="err">${name}</span>` };
  };
  return s;
}
