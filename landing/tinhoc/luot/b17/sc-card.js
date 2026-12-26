/* Cảnh 7: ba biến ten, tuoi, diem trong ba giỏ; robot đi lấy từng giỏ rồi in lên tấm thẻ. */
import { base, walk } from "../b19/sc-base.js";
import { makeBasket, makeRadish, mesh, tag } from "./world.js";

const BX = [-1.15, 0, 1.15], KEYS = ["ten", "tuoi", "diem"];

export function cardScene(env) {
  const s = base(env, { seed: 67, area: [-1.9, -1.2, 1.9, 1.35], robot: 0.66 }), { mat, sfx } = env;
  BX.forEach((x, i) => s.add(makeBasket(s.group, mat, x, 0.45, { name: KEYS[i], r: 0.47 })));
  const radish = BX.map((x, i) => s.add(makeRadish(s.group, mat, env.reduce, { color: ["#8a5cf6", "#ff5d8f", "#ff8a1f"][i] })));
  s.group.add(mesh(mat, (b) => {
    for (const x of [-1.2, 1.2]) b.cyl(x, 0.3, -0.75, 0.05, 0.06, 1.25, "#8a5238", { seg: 6 });
    b.box(0, 1.35, -0.75, 2.9, 1.25, 0.1, "#fffdf2", { r: 0.07, glow: 0.55 });
    b.box(0, 1.92, -0.68, 2.9, 0.13, 0.03, "#39b6e8", { r: 0.01, glow: 0.5 });
  }));
  const l1 = tag(s.group, 0.36).move(0, 1.62, -0.6), l2 = tag(s.group, 0.3).move(0, 1.27, -0.6), l3 = tag(s.group, 0.36, "#7a2f00").move(0, 0.92, -0.6);
  s.home(-1.75, 0.8);
  s.box = [-1.92, -0.5, -0.9, 1.8, 2.05, 1.0];
  s.view = { yaw: 0.03, pitch: 0.34 };
  s.card = null;
  const seat = (i) => [BX[i], 0.42, 0.45];
  const values = (p) => [p.ten.slice(1, -1), p.tuoi, p.diem];
  const paint = (p) => {
    s.card = null;
    values(p).forEach((v, i) => radish[i].set(v).put(...seat(i)));
    l1.set("THẺ CỦA ?"); l2.set("? tuổi · điểm ?"); l3.set("? giây");
  };
  s.set = paint;
  s.run = async (p, res, me) => {
    paint(p);
    radish.forEach((r) => r.set(null));
    const v = values(p);
    /* đi theo vết chạy: biến nào vừa có giá trị thì củ của nó vào giỏ (luật viết gọn thì cả ba vào một lượt) */
    const put = new Set();
    let prints = 0;
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.act?.name === "print") {
        if (!prints++) { l1.set(`THẺ CỦA ${v[0].toUpperCase()}`); l2.set(`${v[1]} tuổi · điểm ${v[2]}`); sfx.flag(1); return 450; }
        const sec = res.output.trim().split("\n")[1];
        l3.set(`≈ ${sec} giây`);
        sfx.coin();
        s.card = { ten: v[0], tuoi: v[1], diem: v[2], giay: sec };
        return 300;
      }
      if (st.vars.giay !== undefined) { s.robot.go(BX[1], 0.95, { arc: 0.5 }); sfx.meter(5); return 420; }
      const fresh = KEYS.map((k, i) => (st.vars[k] !== undefined && !put.has(i) ? i : -1)).filter((i) => i >= 0);
      await Promise.all(fresh.map((i) => {
        put.add(i);
        radish[i].set(v[i]).put(BX[i], 1.5, 0.45);
        sfx.roll(i);
        return radish[i].fly(...seat(i), { arc: 0.1 });
      }));
      return 120;
    });
    if (!ok) return null;
    s.robot.home();
    return { ok: true, cap: `${v[0]} đã sống khoảng ${s.card.giay} giây!` };
  };
  return s;
}
