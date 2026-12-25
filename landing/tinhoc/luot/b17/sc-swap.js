/* Cảnh 3: đổi chỗ hai giỏ. Gán lần lượt thì mất một củ; x, y = y, x đổi gọn. */
import { base, walk } from "../b19/sc-base.js";
import { makeBasket, makeRadish, tag } from "./world.js";

export function swapScene(env) {
  const s = base(env, { seed: 47, area: [-1.85, -1.1, 1.85, 1.35], robot: 0.75 }), { mat, sfx } = env;
  const AX = [-0.85, 0.42, -0.2], AY = [0.85, 0.42, -0.2], LOST = [-1.35, -0.02, 0.85];
  s.add(makeBasket(s.group, mat, AX[0], AX[2], { name: "x", r: 0.54, size: 0.4 }));
  s.add(makeBasket(s.group, mat, AY[0], AY[2], { name: "y", r: 0.54, size: 0.4 }));
  const a = s.add(makeRadish(s.group, mat, env.reduce)), b = s.add(makeRadish(s.group, mat, env.reduce)), c = s.add(makeRadish(s.group, mat, env.reduce));
  const note = tag(s.group, 0.34, "#a01533").move(0, 0.02, 0.95);
  s.home(0, 0.55);
  s.box = [-1.65, -0.55, -0.75, 1.65, 1.55, 1.15];
  s.view = { yaw: 0.02, pitch: 0.6 };
  const reset = () => { a.set(null); b.set(null); c.set(null); note.set(""); };
  const fill = () => { a.set(10).put(...AX); b.set(7).put(...AY); c.set(null); note.set(""); };
  s.set = () => { reset(); fill(); };
  s.run = async (p, res, me) => {
    reset();
    /* xr, yr = củ đang nằm trong giỏ x, y */
    let xr = a, yr = b, spare = c;
    const copy = async (src, from, to, oldR, lost) => {
      spare.set(src.value).put(...from);
      sfx.swap();
      oldR.fly(...lost, { arc: 1, spin: 1, dur: 0.6 });
      await spare.fly(...to, { arc: 0.9, dur: 0.6 });
      return spare;
    };
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.line === 0) { fill(); sfx.roll(0); return 420; }
      if (st.act?.name === "print") { sfx.coin(); return 300; }
      if (p.way) {
        sfx.swap();
        xr.fly(...AY, { arc: 1.1, dur: 0.8 });
        await yr.fly(...AX, { arc: 0.45, dur: 0.8 });
        [xr, yr] = [yr, xr];
        sfx.yes();
        return 300;
      }
      if (st.line === 1) {
        const old = xr;
        xr = await copy(yr, AY, AX, old, LOST);
        if (!env.live(me)) return 0;
        note.set("mất củ 10!");
        sfx.no();
        return 620;
      }
      /* y = x: giỏ y nhận lại đúng số 7 đang nằm trong x; củ 10 đã mất nằm lại dưới đất */
      const old = yr;
      sfx.roll(2);
      await old.fly(AY[0], 1.5, AY[2], { arc: 0, dur: 0.3 });
      await old.fly(...AY, { arc: 0, dur: 0.3 });
      return 300;
    });
    if (!ok) return null;
    return p.way ? { ok: true, cap: "Đổi gọn: x = 7, y = 10." } : { ok: false, cap: "Cả hai giỏ đều là 7. Thử đổi 1 dòng!" };
  };
  return s;
}
