/* Hàng lệnh có bọ (bài 13): ô lệnh sửa được, con bọ ló ra đúng bước đi lạc, chấm vàng chỉ đường cần đi, robot đi chậm từng bước. */
import { shape, group } from "../core/world.js";
import { key3d, arrowArt, playArt, textArt, DIRS } from "../core/nut3d.js";
import { yard, TILT } from "../core/lenh.js";
import { prize, G } from "../core/san.js";
import { makeRobot } from "../core/robot.js";
import { bug } from "../core/bo.js";

/* sân và chỗ đặt; không có bốn mũi tên thì nút chạy nằm giữa */
export function san13(ctx, dpad) {
  /* không có bốn mũi tên thì khung nông hơn: sân và ô lệnh to hơn */
  const y = yard(ctx, { back: 0.45, front: dpad ? 3.5 : 2.75 });
  /* máy hẹp thấp: năm ô lệnh và bốn mũi tên giãn thêm cho vùng chạm 64px không đè nhau */
  if (ctx.portrait) {
    const z = y.at.slot(0)[2];
    /* máy thấp (H < 700) cảnh bị thu theo chiều cao nên còn chỗ hai bên: giãn rộng hơn */
    const gap = ctx.world.layout().H < 700 ? 1.16 : 0.86;
    y.at.slot = (i) => [(i - 2) * gap, G + 0.2, z];
    y.at.trai = [-1.62, G + 0.2, 3.05];
    y.at.phai = [0.32, G + 0.2, 3.05];
  }
  if (!dpad) y.at.chay = ctx.portrait ? [0, G + 0.2, 2.35] : [2.3, G + 0.2, 1.15];
  return y;
}
export const cellsOf = (start, dirs) => dirs.reduce((p, d) => {
  const [c, r] = p[p.length - 1];
  return [...p, [c + DIRS[d].d[0], r + DIRS[d].d[1]]];
}, [start]);

/* đường cần đi (chấm vàng), đích và robot; trả { robot, home(), remove() } */
export function lay(ctx, san, start, way, dich) {
  const path = cellsOf(start, way), goal = path[path.length - 1];
  const dots = ctx.add(group(shape((b) => {
    for (let i = 1; i < path.length; i++) for (const k of [0.4, 0.7, 1]) {
      const a = san.pos(...path[i - 1]), z = san.pos(...path[i]);
      b.cyl(a[0] + (z[0] - a[0]) * k, G + 0.105, a[2] + (z[2] - a[2]) * k, 0.065, 0.065, 0.02, "#ffb300", { seg: 12, glow: 0.3 });
    }
  })));
  const item = ctx.add(prize(dich), ...san.pos(...goal));
  item.scale.setScalar(0.85);
  item.position.z -= san.C * 0.08;
  const robot = makeRobot(ctx, san.pos(...start), 0.95);
  return { path, goal, robot, home: san.pos(...start), remove: () => [dots, item, robot.g].forEach((o) => (o.visible = false)) };
}

/* hàng lệnh. o: { cells() -> [{ dir, off }] (dir null = ô trống), tap(i), target (nhận thả con bọ), label(i) } */
export function row(ctx, at, o) {
  for (let i = 0; i < 5; i++) {
    const hole = ctx.add(group(shape((b) => b.box(0, 0, 0, 0.68, 0.04, 0.66, "#7fb765", { r: 0.018 }))), ...at.slot(i));
    hole.position.y = G + 0.03;
  }
  const tiles = [];
  let lit = -1, on = null;
  const critter = ctx.add(bug(), 0, 0, 0);
  critter.scale.setScalar(0.58);
  critter.rotation.x = -0.45;
  critter.visible = false;
  ctx.tick((dt, t) => critter.visible && critter.userData.wiggle(t));
  function paint() {
    tiles.splice(0).forEach((t, i) => { ctx.touch.off("lenh" + i); t.removeFromParent(); });
    o.cells().forEach((c, i) => {
      const color = i === lit ? "#ffd23f" : !c.dir ? "#ffffff" : c.off ? "#d5d9e6" : "#8a93c9";
      const t = ctx.add(key3d(0.72, 0.72, color, c.dir ? arrowArt(c.dir) : textArt("+", 0.8, "#20a355"), TILT), ...at.slot(i));
      if (c.off) t.scale.setScalar(0.74);
      tiles.push(t);
      ctx.touch.add({ key: "lenh" + i, obj: t, r: 0.36, box: [0.72, 0.64], label: (o.label || "Lệnh") + " " + (i + 1), bob: false, target: o.target, tap: () => o.tap?.(i) });
    });
  }
  paint();
  return {
    paint,
    light(i) { lit = i; paint(); },
    /* con bọ đậu trên ô i (null = bay mất) */
    bug(i) {
      on = i;
      critter.visible = i !== null;
      if (i === null) return;
      const p = at.slot(i);
      critter.position.set(p[0] + 0.18, p[1] + 0.3, p[2] - 0.2);
      ctx.squash(critter, 0.4);
    },
    get bugOn() { return on; },
    critter,
  };
}

export function runKey(ctx, at, tap) {
  const go = ctx.add(key3d(0.98, 0.94, "#27b35a", playArt, TILT), ...at.chay);
  ctx.touch.add({ key: "chay", obj: go, r: 0.5, box: [0.98, 0.82], label: "Chạy", bob: false, tap() { ctx.squash(go, 0.2); tap(); } });
}

/* đi chậm từng bước, ô lệnh sáng cùng lúc robot bước. Trả { end: "toi" | "lech" | "trong" | "chua", i } */
export async function walk(ctx, { san, track, cells, row: r, onStep, speed = 1, from = 0 }) {
  const { robot, path, goal } = track;
  /* from > 0: đi tiếp từ trước bước đó, khỏi đi lại từ đầu */
  robot.put(from ? san.pos(...path[from]) : track.home);
  r.bug(null);
  let [c, y] = path[from], k = from;
  for (let i = from; i < cells.length; i++) {
    if (cells[i].off) continue;
    r.light(i);
    onStep?.(i);
    if (!cells[i].dir) {
      await ctx.sleep(500);
      robot.g.rotation.z = 0;
      return { end: "trong", i };
    }
    const [dc, dr] = DIRS[cells[i].dir].d, nc = c + dc, ny = y + dr, want = path[++k];
    const out = !san.inside(nc, ny);
    san.light(out ? c : nc, out ? y : ny);
    ctx.sfx.tick();
    await ctx.sleep(160 * speed);
    if (out) {
      const h = san.pos(c, y);
      ctx.sfx.meow();
      await robot.bump([h[0] + dc * san.C, h[1], h[2] + dr * san.C]);
      return { end: "lech", i };
    }
    c = nc; y = ny;
    await robot.hop(san.pos(c, y), 520 * speed);
    if (!ctx.alive()) return { end: "chua", i };
    if (!want || want[0] !== c || want[1] !== y) {
      ctx.sfx.meow();
      await robot.shake(600);
      return { end: "lech", i };
    }
    await ctx.sleep(280 * speed);
  }
  san.light();
  r.light(-1);
  return { end: c === goal[0] && y === goal[1] ? "toi" : "chua", i: cells.length - 1 };
}
