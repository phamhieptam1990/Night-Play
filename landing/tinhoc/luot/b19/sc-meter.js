/* Cảnh 6: trạm sạc robot. Vặn đồng hồ điện, bi lăn theo hai ngã rẽ vào cốc bậc 1, 2, 3; tiền hiện trên biên lai. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "./sc-base.js";
import { ground, mesh, tag } from "./world.js";

/* hai cách xếp: đứng cho chỗ cao (máy dọc), trải ngang cho chỗ thấp và rộng (máy dọc thấp, máy ngang) */
const TALL = { dial: [-0.55, 2.55], d1: [-0.55, 1.68], d2: [0.42, 1.02], c1: [-1.25, 0.12], c2: [-0.05, 0.12], c3: [1.15, 0.12],
  robot: [1.33, 1.6], bill: [0.92, 2.5], q1: [-1.17, 1.76], q2: [1.08, 1.1], area: [-1.75, -0.5, 1.75, 0.75], box: [-1.7, -0.75, -0.3, 1.7, 3.35, 0.6] };
const WIDE = { dial: [-1.8, 1.25], d1: [-0.6, 1.25], d2: [0.8, 1.25], c1: [-0.6, 0.12], c2: [0.8, 0.12], c3: [2.05, 0.12],
  robot: [-1.85, -0.3], bill: [0.1, 2.06], q1: [-0.6, 1.62], q2: [0.8, 1.62], area: [-2.4, -0.5, 2.5, 0.75], box: [-2.35, -0.65, -0.3, 2.45, 2.3, 0.6] };

export function meterScene(env) {
  const s = base(env, { robot: 0.8 }), { mat, sfx } = env;
  const rail = (b, [x1, y1], [x2, y2]) => {
    const dx = x2 - x1, dy = y2 - y1;
    b.box((x1 + x2) / 2, (y1 + y2) / 2 - 0.1, -0.08, Math.hypot(dx, dy), 0.07, 0.14, "#7b8f97", { rz: Math.atan2(dy, dx), r: 0.02 });
  };
  const board = (P) => {
    const g = new THREE.Group();
    s.group.add(g);
    ground(g, mat, P.area, 29);
    g.add(mesh(mat, (b) => {
      rail(b, P.dial, P.d1); rail(b, P.d1, P.c1); rail(b, P.d1, P.d2); rail(b, P.d2, P.c2); rail(b, P.d2, P.c3);
      for (const [x, y] of [P.d1, P.d2]) b.box(x, y, -0.14, 0.4, 0.4, 0.14, "#ffd23f", { rz: Math.PI / 4, r: 0.05, glow: 0.3 });
      for (const [x] of [P.c1, P.c2, P.c3]) {
        b.cyl(x, -0.06, 0, 0.3, 0.22, 0.5, "#e07a4a", { seg: 14 });
        b.torus(x, 0.19, 0, 0.3, 0.045, "#ffd9b0", { rx: Math.PI / 2 });
      }
      b.cyl(P.dial[0], P.dial[1], -0.16, 0.45, 0.45, 0.16, "#3c5a63", { rx: Math.PI / 2, seg: 28 });
      b.cyl(P.dial[0], P.dial[1], -0.06, 0.37, 0.37, 0.06, "#ffffff", { rx: Math.PI / 2, seg: 28, glow: 0.5 });
      if (P === TALL) b.box(P.robot[0], P.robot[1] - 0.06, -0.05, 0.74, 0.08, 0.42, "#8a5a3c", { r: 0.02 });
    }));
    return g;
  };
  const boards = [board(TALL), board(WIDE)];
  const needle = new THREE.Group();
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.02), new THREE.MeshBasicMaterial({ color: "#e8452c" }));
  hand.position.y = 0.13;
  needle.add(hand);
  s.group.add(needle);
  const kwh = tag(s.group, 0.34), q1 = tag(s.group, 0.3).set("k ≤ 50?"), q2 = tag(s.group, 0.3).set("k ≤ 100?");
  const cups = [1, 2, 3].map((i) => tag(s.group, 0.32).set(`bậc ${i}`));
  const bill = tag(s.group, 0.42, "#7a2f00");
  const marble = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 12), new THREE.MeshBasicMaterial({ color: "#2f8fe8" }));
  s.group.add(marble);
  const to = new THREE.Vector3();
  let P = null, spot = "dial", angle = 0, want = 0;
  const aim = (name) => {
    spot = name;
    const [x, y] = P[name];
    to.set(x, name === "dial" ? y - 0.45 : y + 0.02, name === "dial" ? 0.06 : 0.08);
  };
  const arrange = (next) => {
    if (next === P) return;
    P = next;
    boards[0].visible = P === TALL;
    boards[1].visible = P === WIDE;
    needle.position.set(P.dial[0], P.dial[1], 0.02);
    kwh.move(P.dial[0], P.dial[1] + 0.6, 0.05);
    q1.move(P.q1[0], P.q1[1], 0.1);
    q2.move(P.q2[0], P.q2[1], 0.1);
    cups.forEach((c, i) => c.move(P["c" + (i + 1)][0], -0.14, 0.45));
    bill.move(P.bill[0], P.bill[1], 0.1);
    s.robot.setHome(P.robot[0], 0);
    s.robot.group.position.set(P.robot[0], P.robot[1], 0);
    s.box = P.box;
    aim(spot);
    marble.position.copy(to);
  };
  arrange(TALL);
  s.layout = (r) => arrange(r.w / r.h > 1.35 ? WIDE : TALL);
  s.add({ tick(dt) {
    marble.position.lerp(to, Math.min(1, dt * 8));
    angle += (want - angle) * Math.min(1, dt * 8);
    needle.rotation.z = angle;
  } });
  s.view = { yaw: 0.02, pitch: 0.12 };
  const seen = new Set();
  const paint = (p) => {
    kwh.set(`${p.k} kWh`);
    want = 2.3 - (p.k / 150) * 4.6;
    aim("dial");
    bill.set("? nghìn");
  };
  const turn = (d) => env.change("k", Math.max(0, Math.min(150, env.p().k + d)));
  let x0 = null, k0 = 0;
  s.hots.push({ key: "dial", label: "Đồng hồ điện, chạm thêm 10 kWh, kéo ngang để vặn", at: () => [P.dial[0], P.dial[1], 0], size: 1.05, hint: true,
    tap: () => turn(env.p().k >= 150 ? -150 : 10),
    drag: (e) => {
      if (x0 === null) { x0 = e.clientX; k0 = env.p().k; return; }
      const k = Math.max(0, Math.min(150, k0 + Math.round((e.clientX - x0) / 22) * 10));
      if (k !== env.p().k) { sfx.meter(k / 10); env.change("k", k); }
    },
    drop: () => (x0 = null) });
  s.set = (p) => { paint(p); marble.position.copy(to); angle = want; };
  s.run = async (p, res, me) => {
    paint(p);
    marble.position.copy(to);
    const go = (name, k) => { aim(name); sfx.roll(k); };
    const money = res.trace.find((x) => x.act?.name === "print")?.act.text;
    const bac = p.k <= 50 ? 1 : p.k <= 100 ? 2 : 3;
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.act?.name === "test") {
        const second = st.line === 4;
        go(second ? "d2" : "d1", second ? 2 : 1);
        await env.wait(480);
        if (!env.live(me)) return 0;
        sfx[p.k <= (second ? 100 : 50) ? "yes" : "no"]();
        return 320;
      }
      if (st.act?.name === "print") {
        go("c" + bac, 3);
        await env.wait(480);
        if (!env.live(me)) return 0;
        sfx.coin();
        bill.set(`${money.split(" ")[0]} nghìn`);
        s.robot.cheer();
        return 400;
      }
      return 110;
    });
    if (!ok) return null;
    seen.add(bac);
    const done = seen.has(2) && seen.has(3);
    return { ok: done, cap: `Bậc ${bac}: ${p.k} kWh hết ${money}.`.replace(" đồng.", " đồng.") + (done ? "" : p.k < 80 ? " Thử 80." : seen.has(3) ? "" : " Thử 120.") };
  };
  return s;
}
