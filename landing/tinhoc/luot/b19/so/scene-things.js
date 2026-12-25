/* Sổ: chẵn lẻ (xếp bi thành cặp), tiền điện (ba chồng đồng xu theo bậc), năm nhuận (tờ lịch tháng 2), đề 3. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { mesh, tag } from "../world.js";
import { island, add, robotIn, player, sfx } from "./world.js";
import { SRC, QUIZ, source } from "./code.js";

const basic = (color) => new THREE.MeshBasicMaterial({ color });

/* n viên bi xếp từng cặp; lẻ thì dư một viên đỏ */
function pairs(ctx) {
  island(ctx, [-2, -0.9, 2, 1.1], 41);
  ctx.group.add(mesh(ctx.mat, (b) => b.box(0, 1.55, -0.3, 1.5, 3.4, 0.16, "#ffffff", { r: 0.12, glow: 0.5 })));
  const geo = new THREE.SphereGeometry(0.15, 14, 10);
  const balls = Array.from({ length: 20 }, (_, i) => {
    const m = new THREE.Mesh(geo, basic("#2f8fe8"));
    m.position.set(i % 2 ? 0.3 : -0.3, 0.1 + Math.floor(i / 2) * 0.32, 0);
    m.visible = false;
    ctx.group.add(m);
    return m;
  });
  const num = tag(ctx.group, 0.5).move(0, 3.6, 0);
  robotIn(ctx, -1.35, 0.06, 0.45);
  let shown = 0, want = 0, wait = 0;
  ctx.tick((dt) => {
    wait -= dt;
    if (shown >= want || wait > 0) return;
    wait = ctx.reduce ? 0 : 0.06;
    balls[shown].visible = true;
    sfx.pop(ctx, shown % 8);
    shown++;
  });
  return {
    put(n, instant) {
      want = n;
      shown = instant ? n : 0;
      balls.forEach((m, i) => { m.visible = instant && i < n; m.material.color.set(n % 2 && i === n - 1 ? "#ff4f6d" : "#2f8fe8"); });
      num.set(String(n));
    },
    box: [-1.65, -0.5, -0.5, 1.6, 4.45, 0.7],
  };
}
export function evenScene(ctx) {
  const s = pairs(ctx), play = player(ctx);
  return {
    box: s.box, view: { yaw: 0.06, pitch: 0.14 },
    set(v, io) {
      s.put(v.n, io.instant);
      play.go(source(SRC.else(), v), (st) => { io.mark(st.line); return 320; }, ({ out }) => { io.mark(-1); io.out(`in ra <b>${out}</b>`); }, io.instant);
    },
  };
}
export function quizPairs(ctx) {
  const s = pairs(ctx), play = player(ctx);
  return {
    box: s.box, view: { yaw: -0.08, pitch: 0.14 },
    set() { play.stop(); ctx.stopTimers(); s.put(0, true); },
    run(done) {
      s.put(17);
      play.go(QUIZ.quiz3.join("\n"), () => 420, () => ctx.later(900, () => { sfx.done(ctx); done(); }));
    },
  };
}

/* ba chồng xu: số kWh nằm ở mỗi bậc; bậc cao thì xu đỏ hơn */
export function coinScene(ctx) {
  island(ctx, [-2, -0.9, 2, 1.1], 43);
  const COL = ["#ffd23f", "#ff9d1c", "#ff5d5d"], X = [-0.95, 0, 0.95], geo = new THREE.CylinderGeometry(0.31, 0.31, 0.1, 20);
  const coins = X.map((x, t) => Array.from({ length: t === 2 ? 6 : 5 }, (_, i) => {
    const m = new THREE.Mesh(geo, basic(COL[t]));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.025, 6, 20), basic("#fff1c2"));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.05;
    m.add(rim);
    m.position.set(x, -0.27 + i * 0.13, 0);
    m.visible = false;
    ctx.group.add(m);
    return m;
  }));
  const tops = X.map((x) => tag(ctx.group, 0.27).move(x, 1.2, 0.25));
  ["1,678", "1,734", "2,014"].forEach((t, i) => tag(ctx.group, 0.25).move(X[i], 0.82, 0.25).set(t));
  const bill = tag(ctx.group, 0.46, "#7a2f00").move(0, 2.1, 0);
  robotIn(ctx, -1.5, 0.06, 0.75, 0.7);
  const play = player(ctx);
  let queue = [], wait = 0;
  ctx.tick((dt) => {
    wait -= dt;
    if (!queue.length || wait > 0) return;
    wait = 0.07;
    const [m, k] = queue.shift();
    m.visible = true;
    sfx.coin(ctx, k);
  });
  return {
    box: [-1.7, -0.6, -0.5, 1.55, 2.4, 1], view: { yaw: 0.05, pitch: 0.3 },
    set(v, io) {
      const part = [Math.min(v.k, 50), Math.max(0, Math.min(v.k, 100) - 50), Math.max(0, v.k - 100)];
      queue = [];
      let k = 0;
      coins.forEach((list, t) => list.forEach((m, i) => {
        m.visible = false;
        if (i < Math.ceil(part[t] / 10)) queue.push([m, k++]);
      }));
      if (io.instant || ctx.reduce) queue.splice(0).forEach(([m]) => (m.visible = true));
      tops.forEach((t, i) => t.set(part[i] ? `${part[i]} số` : "0 số"));
      bill.set("…");
      play.go(source(SRC.money(), v), (s) => { io.mark(s.line); return 280; },
        ({ out }) => { io.mark(-1); bill.set(`${out} nghìn`); io.out(`in ra <b>${out}</b> (nghìn đồng)`); }, io.instant);
    },
  };
}

/* tờ lịch tháng 2: năm nhuận thì ô ngày 29 bật lên */
export function calendarScene(ctx) {
  island(ctx, [-2, -0.9, 2, 1], 47);
  ctx.group.add(mesh(ctx.mat, (b) => {
    b.box(0, 1.65, -0.18, 3.1, 3.3, 0.14, "#ffffff", { r: 0.1, glow: 0.55 });
    b.box(0, 3.15, -0.1, 3.1, 0.5, 0.1, "#e8452c", { r: 0.06, glow: 0.3 });
    for (const x of [-0.9, 0.9]) b.torus(x, 3.45, -0.08, 0.13, 0.035, "#5d7680");
  }));
  const at = (d) => [((d % 7) - 3) * 0.4, 2.55 - Math.floor(d / 7) * 0.46];
  const geo = new THREE.BoxGeometry(0.32, 0.38, 0.08);
  const days = Array.from({ length: 29 }, (_, d) => {
    const m = new THREE.Mesh(geo, basic(d === 28 ? "#ffb627" : "#bfe0f2"));
    m.position.set(...at(d), -0.06);
    ctx.group.add(m);
    return m;
  });
  const [lx, ly] = at(28);
  const last = tag(ctx.group, 0.3).move(lx, ly, 0.1);
  const head = tag(ctx.group, 0.36).move(0, 3.85, 0);
  const robot = robotIn(ctx, 1.4, 0.06, 0.45);
  const play = player(ctx);
  let k = 1;
  ctx.tick((dt) => { k = Math.min(1, k + dt * 2.5); days[28].scale.setScalar(1 + Math.sin(k * Math.PI) * 0.7); });
  return {
    box: [-1.65, -0.5, -0.4, 1.75, 4.65, 0.7], view: { yaw: 0.04, pitch: 0.14 },
    set(v, io) {
      days[28].visible = false;
      last.set("");
      head.set(`tháng 2 / ${v.n}`);
      play.go(source(SRC.year(), v), (s) => { io.mark(s.line); return 280; }, ({ out }) => {
        io.mark(-1);
        const leap = out === "nhuận";
        days[28].visible = leap;
        last.set(leap ? "29" : "");
        k = io.instant ? 1 : 0;
        if (!io.instant) { if (leap) { sfx.leap(ctx); robot.cheer(); } else sfx.no(ctx); }
        io.out(`${v.n}: <b>${out}</b>, tháng 2 có ${leap ? 29 : 28} ngày`);
      }, io.instant);
    },
  };
}
