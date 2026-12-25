/* Cảnh 5: chậu đất trượt qua ba cổng if / elif / else; cổng đầu tiên đúng thì giữ chậu lại. Đảo cổng là lọt nhầm. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "./sc-base.js";
import { makeBed, mesh, tag } from "./world.js";
import { moodOf } from "./levels.js";

const Z = [-1.15, 0.2, 1.55], START = -2.2, ADD = { "tưới nhiều": 45, "tưới ít": 10, "nghỉ": 0 };

export function gateLine(env) {
  const s = base(env, { seed: 21, area: [-1.6, -2.55, 2.45, 2.05] }), { mat, sfx } = env;
  s.group.add(mesh(mat, (b) => {
    b.box(0, -0.29, -0.2, 0.92, 0.07, 4.4, "#cfa06a", { r: 0.02 });
    for (let i = 0; i < 12; i++) b.box(0, -0.245, -2.2 + i * 0.37, 0.8, 0.03, 0.08, "#a9794a", { r: 0.01 });
    for (const z of Z) b.box(1.22, -0.29, z, 1.4, 0.06, 0.62, "#e3c393", { r: 0.02 });
  }));
  const gates = Z.map((z, i) => {
    const bars = mesh(mat, (b) => {
      for (const x of [-0.58, 0.58]) b.box(x, 0.3, z, 0.11, 1.24, 0.11, "#3c5a63", { r: 0.03 });
      b.box(0, 0.94, z, 1.3, 0.13, 0.12, "#3c5a63", { r: 0.03 });
    });
    s.group.add(bars);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), new THREE.MeshBasicMaterial({ color: "#8a9aa0" }));
    lamp.position.set(-0.58, 1.12, z);
    s.group.add(lamp);
    return { lamp, name: tag(s.group, 0.34).move(0.25, 1.17, z) };
  });
  const pot = s.add(makeBed(s.group, mat, 0, START, { dat: 15, w: 0.72, num: 0.36, scale: 1.05 }));
  pot.group.scale.setScalar(0.86);
  const to = new THREE.Vector3(0, -0.24, START);
  let speed = 5;
  s.add({ tick(dt) { pot.group.position.lerp(to, Math.min(1, dt * speed)); } });
  s.home(-1.2, 0.2);
  let wrong = false;
  s.box = [-1.45, -0.75, -2.4, 1.95, 1.3, 1.95];
  s.view = { yaw: 0.04, pitch: 0.9 };
  const rules = (p) => (p.swap ? ["dat < 50", "dat < 30", "else"] : ["dat < 30", "dat < 50", "else"]);
  const paint = (p) => {
    rules(p).forEach((r, i) => { gates[i].name.set(r); gates[i].lamp.material.color.set("#8a9aa0"); });
    pot.set(p.dat);
    to.set(0, -0.24, START);
  };
  s.hots.push(...Z.slice(0, 2).map((z, i) => ({ key: "gate" + i, label: `Cổng ${i + 1}, chạm để đảo hai cổng`, at: [-0.58, 1.05, z], size: 0.7,
    tap: () => env.change("swap", env.p().swap ? 0 : 1) })));
  s.hots.push({ key: "pot", label: "Chậu đất, chạm để đổi độ ẩm", at: () => [pot.group.position.x, 0.15, pot.group.position.z], size: 0.8, hint: true,
    tap: () => env.change("dat", { 15: 40, 40: 70, 70: 15 }[env.p().dat]) });
  s.set = (p) => { paint(p); pot.group.position.copy(to); };
  s.run = async (p, res, me) => {
    paint(p);
    s.robot.home();
    pot.group.position.copy(to);
    const said = res.trace.find((x) => x.act?.name === "print")?.act.text;
    let gate = 0;
    const go = (z, x = 0) => { to.set(x, -0.24, z); sfx.roll(gate); };
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.act?.name === "test") {
        /* test thứ nhất ứng với cổng 1, test thứ hai với cổng 2 */
        const line = st.line, g = line === 1 ? 0 : 1, rule = rules(p)[g], yes = p.dat < +rule.split("<")[1];
        gate = g;
        go(Z[g]);
        await env.wait(520);
        if (!env.live(me)) return 0;
        gates[g].lamp.material.color.set(yes ? "#2fd36c" : "#e05b4a");
        sfx[yes ? "yes" : "no"]();
        return 420;
      }
      if (st.act?.name === "print") {
        const g = st.line === 2 ? 0 : st.line === 4 ? 1 : 2;
        gate = g;
        if (g === 2) { go(Z[2]); await env.wait(520); if (!env.live(me)) return 0; gates[2].lamp.material.color.set("#2fd36c"); }
        go(Z[g], 1.25);
        await env.wait(480);
        if (!env.live(me)) return 0;
        s.robot.go(2.05, Z[g] - 0.1, { arc: 0.7, dur: 0.5 });
        await env.wait(520);
        if (!env.live(me)) return 0;
        if (ADD[said]) { sfx.water(ADD[said] > 20 ? 3 : 0); s.spray.at(1.3, 0.85, Z[g], ADD[said] > 20 ? 32 : 6); }
        pot.set(p.dat + ADD[said]);
        sfx.day(g * 2, moodOf(p.dat + ADD[said]));
        return 500;
      }
      return 130;
    });
    if (!ok) return null;
    const lost = p.dat < 30 && said === "tưới ít", right = p.dat < 30 && said === "tưới nhiều";
    if (lost) wrong = true;
    const cap = lost ? "Lọt nhầm cổng! Cây vẫn héo." : right ? (wrong ? "Điều kiện hẹp phải xét trước." : "Trúng cổng đầu. Đảo cổng thử!")
      : said === "nghỉ" ? "Sai hết thì vào else." : p.swap ? "Vẫn ổn. Thử đất 15 xem." : "Cổng 1 False, sang elif.";
    return { ok: right && wrong, cap };
  };
  return s;
}
