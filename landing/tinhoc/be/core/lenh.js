/* Bảng điều khiển robot (b10-b13): bốn mũi tên xếp hình chữ thập, hàng lệnh (chạm lệnh để bỏ), nút chạy, và chạy từng lệnh trên sân.
   Màn dọc: hàng lệnh trên sân, mũi tên dưới sân. Màn ngang: sân bên trái, hàng lệnh và mũi tên bên phải. */
import { THREE, shape, group } from "./world.js";
import { key3d, arrowArt, playArt, DIRS } from "./nut3d.js";
import { makeSan, G } from "./san.js";

export const TILT = 1.02;

/* khung máy ảnh + sân; trả { san, at } với at = chỗ đặt hàng lệnh và mũi tên */
export function yard(ctx, opts = {}) {
  /* back: hàng lệnh lùi xa sân thêm chừng này (bài có đồ cao ở hàng ô trên) */
  const tall = ctx.portrait, { queue = true, dpad = true, back = 0, front = dpad ? 3.5 : 1.6 } = opts;
  const box = tall ? [-1.98, G, queue ? -2.6 - back : -1.75, 1.98, G + 0.6, front]
    : [dpad ? -3.55 : -2.2, G, -1.75, dpad ? 3.85 : 2.2, G + 0.6, 2.05];
  ctx.frame(box, { yaw: 0, pitch: TILT, lift: 0 }, true, { san: true, gon: true });
  const san = makeSan(ctx, { ...opts, x: tall || !dpad ? 0 : -1.55, z: 0 });
  const y = G + 0.2;
  /* hàng phím cách nhau đủ xa: nhìn nghiêng thì chiều sâu bị ngắn lại */
  const at = tall
    ? { slot: (i) => [-1.56 + i * 0.78, y, -2.15 - back],
      len: [-0.65, y, 2.05], trai: [-1.55, y, 3.05], xuong: [-0.65, y, 3.05], phai: [0.25, y, 3.05], chay: [1.42, y, 2.55] }
    : { slot: (i) => [1.45 + (i % 3) * 0.82, y, -1.35 + Math.floor(i / 3) * 0.95],
      len: [1.75, y, 0.68], trai: [0.85, y, 1.7], xuong: [1.75, y, 1.7], phai: [2.65, y, 1.7], chay: [3.45, y, 0.85] };
  return { san, at };
}

/* bốn mũi tên; press(hướng) */
export function arrows(ctx, at, press) {
  for (const dir in DIRS) {
    const k = ctx.add(key3d(0.8, 0.76, DIRS[dir].c, arrowArt(dir), TILT), ...at[dir]);
    ctx.touch.add({ key: dir, obj: k, r: 0.4, box: [0.8, 0.66], label: DIRS[dir].ten, bob: false,
      tap() { ctx.sfx.clack(true); ctx.squash(k, 0.18); press(dir); } });
  }
}

/* hàng lệnh: list = mảng trong ctx.mem (còn nguyên khi xoay máy); max ô; onRun() khi bấm chạy */
export function queue(ctx, at, list, { max = 5, onRun, say }) {
  const tiles = [];
  for (let i = 0; i < max; i++) {
    const hole = ctx.add(group(shape((b) => b.box(0, 0, 0, 0.68, 0.04, 0.66, "#7fb765", { r: 0.018 }))), ...at.slot(i));
    hole.position.y = G + 0.03;
  }
  let running = false, lit = -1;
  const paint = () => {
    tiles.splice(0).forEach((t, i) => { ctx.touch.off("lenh" + i); t.removeFromParent(); });
    list.forEach((dir, i) => {
      const t = ctx.add(key3d(0.72, 0.72, i === lit ? "#ffd23f" : "#8a93c9", arrowArt(dir), TILT), ...at.slot(i));
      tiles.push(t);
      ctx.touch.add({ key: "lenh" + i, obj: t, r: 0.36, box: [0.72, 0.64], label: "Bỏ lệnh " + (i + 1), bob: false,
        tap() {
          if (running) return;
          list.splice(i, 1);
          ctx.sfx.tick();
          paint();
        } });
    });
  };
  const go = ctx.add(key3d(0.98, 0.94, "#27b35a", playArt, TILT), ...at.chay);
  ctx.touch.add({ key: "chay", obj: go, r: 0.5, box: [0.98, 0.82], label: "Chạy", bob: false,
    async tap() {
      if (running) return;
      if (!list.length) return say("trong");
      running = true;
      ctx.sfx.power();
      ctx.squash(go, 0.2);
      await onRun();
      if (!ctx.alive()) return;
      lit = -1;
      running = false;
      paint();
    } });
  paint();
  return {
    get running() { return running; },
    add(dir) {
      if (running) return;
      if (list.length >= max) return say("day");
      list.push(dir);
      paint();
    },
    light(i) { lit = i; paint(); },
    clear() { list.length = 0; paint(); },
  };
}

/* robot đi theo list từ ô start = [c, r]. Trả "toi" (đứng ở goal), "nuoc", "tuong" (ra ngoài sân) hay "chua". Vấp thì về chỗ cũ, lệnh giữ nguyên. */
export async function drive(ctx, { san, robot, list, start, goal, q, onStep }) {
  let [c, r] = start;
  const home = san.pos(...start);
  for (let i = 0; i < list.length; i++) {
    const [dc, dr] = DIRS[list[i]].d, nc = c + dc, nr = r + dr;
    q?.light(i);
    if (!san.inside(nc, nr) || san.wet(nc, nr)) {
      const out = !san.inside(nc, nr);
      san.light();
      ctx.sfx.meow();
      await robot.bump([home[0] + (nc - start[0]) * san.C, home[1], home[2] + (nr - start[1]) * san.C]);
      await robot.hop(home, 500, 0.6);
      return out ? "tuong" : "nuoc";
    }
    c = nc; r = nr;
    san.light(c, r);
    ctx.sfx.tick();
    await robot.hop(san.pos(c, r));
    if (!ctx.alive()) return "chua";
    onStep?.(c, r, i);
    await ctx.sleep(180);
    if (goal && c === goal[0] && r === goal[1]) { san.light(); robot.cheer(); return "toi"; }
  }
  san.light();
  if (goal) { await ctx.sleep(500); await robot.hop(home, 600, 0.6); }
  return "chua";
}
