/* Cảnh 6: trạm sạc robot. Vặn đồng hồ điện, bi lăn theo hai ngã rẽ vào cốc bậc 1, 2, 3; tiền hiện trên biên lai. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "./sc-base.js";
import { mesh, tag } from "./world.js";

const P = { dial: [-0.55, 2.55], d1: [-0.55, 1.68], d2: [0.42, 1.02], c1: [-1.25, 0.12], c2: [-0.05, 0.12], c3: [1.15, 0.12] };

export function meterScene(env) {
  const s = base(env, { seed: 29, area: [-1.75, -0.5, 1.75, 0.75], robot: 0.8 }), { mat, sfx } = env;
  const rail = (b, [x1, y1], [x2, y2]) => {
    const dx = x2 - x1, dy = y2 - y1;
    b.box((x1 + x2) / 2, (y1 + y2) / 2 - 0.1, -0.08, Math.hypot(dx, dy), 0.07, 0.14, "#7b8f97", { rz: Math.atan2(dy, dx), r: 0.02 });
  };
  s.group.add(mesh(mat, (b) => {
    rail(b, P.dial, P.d1); rail(b, P.d1, P.c1); rail(b, P.d1, P.d2); rail(b, P.d2, P.c2); rail(b, P.d2, P.c3);
    for (const [x, y] of [P.d1, P.d2]) b.box(x, y, -0.14, 0.4, 0.4, 0.14, "#ffd23f", { rz: Math.PI / 4, r: 0.05, glow: 0.3 });
    for (const [x] of [P.c1, P.c2, P.c3]) {
      b.cyl(x, -0.06, 0, 0.3, 0.22, 0.5, "#e07a4a", { seg: 14 });
      b.torus(x, 0.19, 0, 0.3, 0.045, "#ffd9b0", { rx: Math.PI / 2 });
    }
    b.cyl(P.dial[0], P.dial[1], -0.16, 0.45, 0.45, 0.16, "#3c5a63", { rx: Math.PI / 2, seg: 28 });
    b.cyl(P.dial[0], P.dial[1], -0.06, 0.37, 0.37, 0.06, "#ffffff", { rx: Math.PI / 2, seg: 28, glow: 0.5 });
  }));
  const needle = new THREE.Group();
  needle.position.set(P.dial[0], P.dial[1], 0.02);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.02), new THREE.MeshBasicMaterial({ color: "#e8452c" }));
  hand.position.y = 0.13;
  needle.add(hand);
  s.group.add(needle);
  const kwh = tag(s.group, 0.34).move(P.dial[0], 3.14, 0.05);
  tag(s.group, 0.3).move(P.d1[0] - 0.62, P.d1[1] + 0.08, 0.1).set("k ≤ 50?");
  tag(s.group, 0.3).move(P.d2[0] + 0.66, P.d2[1] + 0.08, 0.1).set("k ≤ 100?");
  [P.c1, P.c2, P.c3].forEach(([x], i) => tag(s.group, 0.32).move(x, -0.14, 0.45).set(`bậc ${i + 1}`));
  const bill = tag(s.group, 0.42, "#7a2f00").move(0.92, 2.5, 0.1);
  const marble = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 12), new THREE.MeshBasicMaterial({ color: "#2f8fe8" }));
  s.group.add(marble);
  const to = new THREE.Vector3(P.dial[0], P.dial[1] - 0.45, 0.06);
  marble.position.copy(to);
  let angle = 0, want = 0;
  s.add({ tick(dt) {
    marble.position.lerp(to, Math.min(1, dt * 8));
    angle += (want - angle) * Math.min(1, dt * 8);
    needle.rotation.z = angle;
  } });
  s.robot.group.position.set(1.33, 1.6, 0);
  s.group.add(mesh(mat, (b) => b.box(1.33, 1.54, -0.05, 0.74, 0.08, 0.42, "#8a5a3c", { r: 0.02 })));
  s.box = [-1.7, -0.75, -0.3, 1.7, 3.35, 0.6];
  s.view = { yaw: 0.02, pitch: 0.12 };
  const seen = new Set();
  const paint = (p) => {
    kwh.set(`${p.k} kWh`);
    want = 2.3 - (p.k / 150) * 4.6;
    to.set(P.dial[0], P.dial[1] - 0.45, 0.06);
    bill.set("? nghìn");
  };
  const turn = (d) => env.change("k", Math.max(0, Math.min(150, env.p().k + d)));
  let x0 = null, k0 = 0;
  s.hots.push({ key: "dial", label: "Đồng hồ điện, chạm thêm 10 kWh, kéo ngang để vặn", at: [P.dial[0], P.dial[1], 0], size: 1.05, hint: true,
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
    const go = ([x, y], k) => { to.set(x, y + 0.02, 0.08); sfx.roll(k); };
    const money = res.trace.find((x) => x.act?.name === "print")?.act.text;
    const bac = p.k <= 50 ? 1 : p.k <= 100 ? 2 : 3;
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.act?.name === "test") {
        const second = st.line === 4;
        go(second ? P.d2 : P.d1, second ? 2 : 1);
        await env.wait(480);
        if (!env.live(me)) return 0;
        sfx[p.k <= (second ? 100 : 50) ? "yes" : "no"]();
        return 320;
      }
      if (st.act?.name === "print") {
        go([P.c1, P.c2, P.c3][bac - 1], 3);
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
