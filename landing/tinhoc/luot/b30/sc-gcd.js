/* Cảnh 5: hai dãy khối m và n rút ngắn dần; gắn loa print(m, n) thì nghe được từng cặp. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, mesh, fnTag } from "../core/fn-room.js";
import { squash } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { run } from "../core/py.js";
import { gcdCode } from "./levels.js";

const STEP = 0.17, X0 = -1.7;

export function gcdScene(env) {
  const s = base(env, { w: 4.5, z0: -1.2, z1: 1.2, wall: 3.9 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 2.95, z: -0.9, w: 3.4, h: 1.25 });
  const bars = [["m", 20, 1.45, "#ff8a5c"], ["n", 16, 0.55, "#5ac8fa"]].map(([name, size, y, color]) => {
    s.group.add(mesh(mat, (b) => b.box(0, y - 0.22, 0, 4, 0.1, 0.6, "#2f8f86", { r: 0.03 })));
    const cubes = Array.from({ length: size }, (_, i) => {
      const c = new THREE.Group();
      c.add(mesh(mat, (b) => b.box(0, 0, 0, STEP * 0.86, 0.34, 0.34, color, { r: 0.04 })));
      c.position.set(X0 + i * STEP, y, 0.05);
      s.group.add(c);
      return c;
    });
    const tag = fnTag(s.group, 0.34, "#123c34").move(0, y + 0.42, 0.4);
    return { name, cubes, tag, size, set(v) {
      tag.set(`${name} = ${v}`);
      cubes.forEach((c, i) => {
        if (c.visible && i >= v) squash(c, 0.4).then(() => { c.visible = false; });
        else if (i < v) c.visible = true;
      });
    } };
  });
  const horn = new THREE.Group();
  horn.add(mesh(mat, (b) => {
    b.cone(0, 0, 0, 0.3, 0.55, "#ffc233", { rz: -Math.PI / 2 + 0.5 });
    b.box(-0.24, -0.14, 0, 0.18, 0.2, 0.2, "#31535c", { r: 0.04 });
  }));
  horn.position.set(-1.6, 2.15, 0.2);
  s.group.add(horn);
  benchBox(s, [-1.95, 0.1, -0.7, 1.95, 3.65, 0.6]);
  s.view = { yaw: 0.03, pitch: 0.2 };
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    horn.visible = !!p.l;
    bars.forEach((b) => b.set(b.size));
    screen.show(p.l ? "chờ chạy…" : "(chưa có loa)", { title: p.l ? "loa nói" : "im lặng" });
  };
  s.run = async (p, _, me) => {
    s.set(p);
    const res = run(gcdCode(p.l).join("\n"), { host: {} }), said = [];
    for (const st of res.trace) {
      env.line(st.line);
      if (st.act.name === "print") {
        said.push(st.act.text);
        /* mỗi dòng màn hình hai cặp cho chữ đủ to */
        const rows = [];
        for (let i = 0; i < said.length; i += 2) rows.push(said.slice(i, i + 2).map((t) => `(${t})`).join(" "));
        screen.show(rows.join("\n"), { title: p.l ? "loa nói" : "in ra" });
        if (p.l) squash(horn, 0.4);
        sfx.clack(1);
      }
      bars.forEach((b) => { if (st.vars[b.name] !== undefined) b.set(st.vars[b.name]); });
      await env.wait(st.act.name === "print" ? 420 : 170);
      if (!env.live(me)) return null;
    }
    bars.forEach((b) => b.set(res.vars[b.name]));
    env.line(-1);
    const out = res.output.trim().split("\n");
    screen.show(p.l ? `${out.slice(0, 2).map((t) => `(${t})`).join(" ")}\n${out.slice(2, -1).map((t) => `(${t})`).join(" ")}\nra ${out.at(-1)}` : `ra ${out.at(-1)}`, { title: p.l ? "loa nói" : "in ra" });
    return { ok: !!p.l, cap: p.l ? "Nghe rõ từng cặp, dừng khi m = n = 4." : "Chỉ thấy 4 ở cuối. Gắn loa mà nghe!", out: "in ra: " + out.join(" · ") };
  };
  return s;
}
