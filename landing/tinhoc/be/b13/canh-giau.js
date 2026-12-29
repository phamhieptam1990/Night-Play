/* Cảnh 5: bé giấu con bọ vào một mũi tên; Bit cầm kính lúp đi theo từng bước, tìm ra và sửa. */
import { group } from "../core/world.js";
import { DIRS } from "../core/nut3d.js";
import { G } from "../core/san.js";
import { bug, magnifier } from "../core/bo.js";
import { san13, lay, row, walk } from "./bang.js";

const WAY = ["phai", "phai", "len", "phai", "len"], START = [0, 2];

export function s5(ctx) {
  const { san, at } = san13(ctx, false);
  const st = ctx.mem("s5", () => ({ hid: null, found: 0 }));
  const track = lay(ctx, san, START, WAY, "hoa");
  /* mũi tên bị bọ làm quay: hướng khác hướng đúng, ưu tiên còn ở trong sân */
  const twisted = (i) => {
    const [c, r] = track.path[i];
    return Object.keys(DIRS).find((d) => d !== WAY[i] && san.inside(c + DIRS[d].d[0], r + DIRS[d].d[1])) || "xuong";
  };
  let fixed = -1;
  const cells = () => WAY.map((dir, i) => ({ dir: st.hid === i && fixed !== i ? twisted(i) : dir }));
  const r = row(ctx, at, { cells, target: true, label: "Chỗ giấu số" });
  const home = ctx.portrait ? [0, G + 0.05, 2.35] : [2.3, G + 0.05, 1.15];
  const pet = ctx.add(group(bug()), ...home);
  pet.children[0].rotation.x = -0.55;
  pet.scale.setScalar(1.15);
  ctx.tick((dt, t) => pet.visible && pet.children[0].userData.wiggle(t));
  const lens = ctx.add(magnifier(), 0, 0, 0);
  lens.visible = false;
  let busy = false;
  const enable = () => ctx.touch.add({ key: "bo", obj: pet, r: 0.5, off: [0, 0.3, 0], label: "Con bọ", bob: false, async drop(to) {
    if (busy || !to.startsWith("lenh")) return false;
    busy = true;
    const i = +to.slice(4), p = at.slot(i);
    ctx.sfx.clack(true);
    ctx.touch.off("bo");
    await ctx.fly(pet, [p[0], p[1] + 0.1, p[2]], 500, 0.8);
    if (!ctx.alive()) return;
    st.hid = i;
    search();
  } });
  async function search() {
    busy = true;
    const i = st.hid;
    pet.visible = false;
    r.paint();
    ctx.say("tim");
    ctx.bit.mood("wow", 2000);
    lens.visible = true;
    const over = (k) => {
      const p = at.slot(k);
      ctx.fly(lens, [p[0] + 0.12, p[1] + 0.55, p[2] + 0.1], 260, 0.2);
    };
    /* vừa nghe vừa xem Bit đi nhanh, khỏi ngồi chờ lâu */
    const res = await walk(ctx, { san, track, cells: cells(), row: r, onStep: over, speed: 0.6 });
    await ctx.voiceDone();
    if (!ctx.alive()) return;
    ctx.say("thay");
    ctx.sfx.win();
    r.bug(res.i);
    /* câu đọc chạy song song với lúc sửa và đi tiếp: cả đoạn tìm bọ còn dưới 8 giây */
    const told = ctx.voiceDone();
    await ctx.sleep(800);
    if (!ctx.alive()) return;
    fixed = i;
    r.light(-1);
    lens.visible = false;
    await walk(ctx, { san, track, cells: cells(), row: r, speed: 0.6, from: res.i });
    await told;
    if (!ctx.alive()) return;
    st.hid = null;
    st.found++;
    fixed = -1;
    track.robot.cheer();
    ctx.burst();
    pet.position.set(...home);
    pet.visible = true;
    if (st.found >= 2) {
      ctx.say("chot");
      await ctx.voiceDone();
      if (!ctx.alive()) return;
      /* xong rồi vẫn giấu bọ chơi tiếp được (cũng để xoay máy dựng lại y như cũ) */
      busy = false;
      enable();
      return ctx.done();
    }
    ctx.say("s5b");
    await ctx.sleep(600);
    if (!ctx.alive()) return;
    track.robot.put(track.home);
    busy = false;
    enable();
  }
  if (st.hid !== null) {
    pet.visible = false;
    busy = true;
    ctx.later(600, search);
  } else enable();
  if (st.found >= 2) ctx.done();
  ctx.say(st.found ? "s5b" : "s5");
  ctx.touch.hint(() => !busy && st.found < 2 && ["bo", "lenh" + (st.found ? 3 : 1)]);
}
