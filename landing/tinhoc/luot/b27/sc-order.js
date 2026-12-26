/* Cảnh 2: máy chia a viên vào b đĩa. Đổi chỗ hai đối số thì đĩa khác hẳn. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, chips, mesh, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly, wait } from "../core/kit-nha-may.js";

export function orderScene(env) {
  const s = base(env, { w: 4.4, z0: -1.1, z1: 1.7, wall: 3 }), { mat, sfx } = env;
  const m = s.machine(fnMachine(mat, { name: "chia", params: ["a", "b"], color: "#ffc233", w: 2.2, pipe: false }), 0, 0.02, -0.55);
  const plates = new THREE.Group();
  s.group.add(plates);
  const said = fnTag(s.group, 0.36, "#7a2f00").move(0, 2.85, -0.4);
  const ball = new THREE.SphereGeometry(0.1, 14, 10), berry = new THREE.MeshBasicMaterial({ color: "#ff5d8f" });
  /* đĩa: 4 đĩa 3 viên hoặc 12 đĩa một phần ba viên */
  function lay(a, b, shown) {
    plates.children.slice().forEach((o) => { plates.remove(o); o.geometry?.dispose(); o.traverse?.((x) => x.geometry !== ball && x.geometry?.dispose()); });
    const cols = b > 6 ? 6 : b, rows = Math.ceil(b / cols), w = Math.min(0.95, 4.0 / cols), r = w * 0.45;
    for (let i = 0; i < b; i++) {
      const x = (i % cols - (cols - 1) / 2) * w, z = 0.55 + Math.floor(i / cols) * 0.62 + (rows === 1 ? 0.25 : 0);
      plates.add(mesh(mat, (bd) => bd.cyl(x, 0.02, z, r, r * 0.86, 0.07, "#ffffff", { seg: 24 })));
      if (!shown) continue;
      const each = a / b;
      if (each >= 1) for (let k = 0; k < each; k++) {
        const t = (k / each) * Math.PI * 2, o = new THREE.Mesh(ball, berry);
        o.position.set(x + Math.cos(t) * r * 0.45, 0.14, z + Math.sin(t) * r * 0.45);
        plates.add(o);
      } else {
        const o = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.09, 16, 1, false, 0, Math.PI * 2 * each), new THREE.MeshBasicMaterial({ color: "#ff5d8f" }));
        o.position.set(x, 0.1, z);
        plates.add(o);
      }
    }
  }
  const c = chips([{ k: "swap", text: "⇄ Đổi chỗ hai viên", on: () => env.change("o", env.p().o === "12, 4" ? "4, 12" : "12, 4") }], "Đổi thứ tự đối số");
  s.tools = c.el;
  s.box = [-2.15, -0.15, -0.9, 2.15, 3.0, 1.75];
  s.view = { yaw: 0, pitch: 0.55 };
  const seen = new Set();
  let balls = [];
  s.set = (p) => {
    const [a, b] = p.o.split(", ").map(Number);
    s.bin.clear();
    said.set("");
    m.note(`${a} viên, ${b} đĩa`);
    m.lamp();
    lay(a, b, false);
    balls = [a, b].map((v, i) => s.bin.make(v, m.at(m.funnel(i)), { color: "#ffe08a" }));
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const [a, b] = p.o.split(", ").map(Number);
    env.line(2);
    for (let i = 0; i < 2; i++) {
      await fly(balls[i], m.at(m.mouth(i)), 340, 0.15);
      if (!env.live(me)) return null;
      s.bin.drop(balls[i]);
      sfx.tick();
    }
    env.line(1);
    m.note(`a = ${a}, b = ${b}`);
    m.lamp("run");
    m.shake();
    await wait(600);
    if (!env.live(me)) return null;
    lay(a, b, true);
    sfx.clack(1);
    const out = res.output.trim(), short = a < b ? "0.33…" : out;
    said.set(a < b ? "mỗi đĩa 1/3 viên" : `mỗi đĩa ${a / b} viên`);
    env.line(-1);
    m.note(`return ${short}`);
    m.lamp("ok");
    seen.add(p.o);
    const ok = seen.size === 2;
    return { ok, cap: ok ? "Đổi thứ tự là đổi kết quả: 3.0 khác 0.33." : `a = ${a}, b = ${b}: ra ${short}. Đổi chỗ thử!` };
  };
  return s;
}
