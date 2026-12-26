/* Sổ: bi rơi qua các bậc if / elif / else (trang elif và đề 2), và lưu đồ hai hình thoi chạm từng bước. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { mesh, tag } from "../world.js";
import { island, add, robotIn, player, sfx } from "./world.js";
import { SRC, QUIZ, source } from "./code.js";

const marbleOf = (ctx, r = 0.2) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), new THREE.MeshBasicMaterial({ color: "#2f8fe8" }));
  const to = m.position.clone();
  ctx.group.add(m);
  ctx.tick((dt) => m.position.lerp(to, ctx.reduce ? 1 : Math.min(1, dt * 7)));
  return { go(x, y, instant) { to.set(x, y, 0.12); if (instant) m.position.copy(to); } };
};
/* ba bậc từ cao xuống; bi dừng ở bậc đầu tiên đúng */
function stairs(ctx, names) {
  island(ctx, [-2, -0.9, 2, 1], 23);
  const Y = [2.55, 1.6, 0.65];
  const steps = Y.map((y, i) => {
    ctx.group.add(mesh(ctx.mat, (b) => {
      b.box(0.55, y - 0.22, 0, 1.5, 0.12, 0.6, "#c98a55", { r: 0.03 });
      for (const x of [-0.1, 1.2]) b.box(x, (y - 0.6) / 2, -0.2, 0.09, y + 0.12, 0.09, "#8a5238", { r: 0.02 });
    }));
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), new THREE.MeshBasicMaterial({ color: "#8a9aa0" }));
    lamp.position.set(1.12, y + 0.02, 0.15);
    ctx.group.add(lamp);
    tag(ctx.group, 0.32).move(0.5, y - 0.45, 0.35).set(names[i]);
    return lamp;
  });
  const ball = marbleOf(ctx);
  robotIn(ctx, -1.25, 0.06, 0.45);
  const rest = () => { ball.go(-0.75, 3.15, true); steps.forEach((l) => l.material.color.set("#8a9aa0")); };
  /* tới bậc i: đúng thì nằm lại, sai thì rơi tiếp */
  const at = (i, yes, instant) => {
    ball.go(yes ? 0.45 : -0.6, Y[i] + (yes ? 0.04 : 0.1), instant);
    steps[i].material.color.set(yes ? "#2fd36c" : "#e05b4a");
    if (!instant) sfx[yes ? "yes" : "no"](ctx);
  };
  return { rest, at, box: [-1.7, -0.5, -0.5, 1.6, 3.5, 0.7] };
}
/* dịch vết chạy sang bậc: print ở dòng nào thì bậc ấy đúng, bậc trên nó đều sai */
const follow = (s3, lineOfPrint) => (s, instant) => {
  if (s.act?.name !== "print") return null;
  const g = lineOfPrint.indexOf(s.line);
  s3.at(g, true, instant);
  return 420;
};

export function elifStairs(ctx) {
  const s3 = stairs(ctx, ["dat < 30", "dat < 50", "else"]), play = player(ctx);
  return {
    box: s3.box, view: { yaw: 0.06, pitch: 0.18 },
    set(v, io) {
      s3.rest();
      const print = follow(s3, [2, 4, 6]);
      play.go(source(SRC.elif(), v), (s, instant) => {
        io.mark(s.line);
        if (s.act?.name === "test") {
          const g = s.line === 1 ? 0 : 1, yes = v.dat < [30, 50][g];
          if (!yes) { s3.at(g, false, instant); if (!instant) sfx.roll(ctx, g); }
          return 420;
        }
        return print(s, instant) ?? 150;
      }, ({ out }) => { io.mark(-1); io.out(`in ra <b>${out}</b>`); }, io.instant);
    },
  };
}
export function quizStairs(ctx) {
  const s3 = stairs(ctx, ["k <= 50", "k <= 100", "else"]), play = player(ctx);
  return {
    box: s3.box, view: { yaw: -0.1, pitch: 0.18 },
    set() { play.stop(); ctx.stopTimers(); s3.rest(); },
    run(done) {
      s3.rest();
      const print = follow(s3, [2, 4, 6]);
      play.go(QUIZ.quiz2.join("\n"), (s) => {
        if (s.act?.name === "test" && s.line === 1) { s3.at(0, false); sfx.roll(ctx, 0); return 800; }
        return print(s) ?? 200;
      }, () => { sfx.done(ctx); done(); });
    },
  };
}

/* lưu đồ rẽ nhánh: hình thoi hỏi, chữ nhật làm, một đường duy nhất sáng lên */
export function chartScene(ctx) {
  island(ctx, [-2.1, -0.9, 2.1, 1], 31);
  const N = { top: [-0.55, 3.75], d1: [-0.55, 2.8], r1: [-1.25, 1.55], d2: [0.55, 1.8], r2: [0, 0.55], r3: [1.3, 0.55] };
  const EDGE = [["top", "d1"], ["d1", "r1"], ["d1", "d2"], ["d2", "r2"], ["d2", "r3"]];
  const bars = EDGE.map(([a, b]) => {
    const [x1, y1] = N[a], [x2, y2] = N[b];
    const m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x2 - x1, y2 - y1), 0.07, 0.04), new THREE.MeshBasicMaterial({ color: "#5d7680" }));
    m.position.set((x1 + x2) / 2, (y1 + y2) / 2, -0.12);
    m.rotation.z = Math.atan2(y2 - y1, x2 - x1);
    ctx.group.add(m);
    return m;
  });
  ctx.group.add(mesh(ctx.mat, (b) => {
    for (const k of ["d1", "d2"]) b.box(N[k][0], N[k][1], -0.08, 0.66, 0.66, 0.1, "#ffd23f", { rz: Math.PI / 4, r: 0.06, glow: 0.45 });
    for (const k of ["r1", "r2", "r3"]) b.box(N[k][0], N[k][1], -0.08, 0.72, 0.44, 0.1, "#ffffff", { r: 0.07, glow: 0.55 });
  }));
  tag(ctx.group, 0.3).move(-0.55, 4.05, 0.05).set("nhập k");
  tag(ctx.group, 0.3).move(-1.35, 2.82, 0.05).set("k ≤ 50?");
  tag(ctx.group, 0.3).move(1.42, 1.82, 0.05).set("k ≤ 100?");
  ["r1", "r2", "r3"].forEach((k, i) => tag(ctx.group, 0.27).move(N[k][0], N[k][1], 0.1).set(`bậc ${i + 1}`));
  tag(ctx.group, 0.25).move(-1.18, 2.3, 0.05).set("đúng");
  tag(ctx.group, 0.25).move(0.14, 2.45, 0.05).set("sai");
  tag(ctx.group, 0.25).move(-0.02, 1.25, 0.05).set("đúng");
  tag(ctx.group, 0.25).move(1.22, 1.22, 0.05).set("sai");
  const ball = marbleOf(ctx, 0.17);
  const num = tag(ctx.group, 0.36, "#0b4f8a").move(0.85, 3.45, 0.1);
  robotIn(ctx, -1.35, 0.06, 0.5, 0.75);
  return {
    box: [-1.75, -0.5, -0.4, 1.85, 4.3, 0.6], view: { yaw: 0.04, pitch: 0.1 },
    set({ k, at, path }, o) {
      num.set(`k = ${k}`);
      ball.go(N[at][0], N[at][1] + (at[0] === "r" ? 0.36 : 0), o?.instant);
      bars.forEach((m, i) => m.material.color.set(path.includes(i) ? "#1fb457" : "#5d7680"));
      if (!o?.instant) sfx[at[0] === "r" ? "leap" : "roll"](ctx, 1);
    },
  };
}
