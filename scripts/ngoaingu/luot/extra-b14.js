// b14: toán Bézier (thêm điểm không đổi hình, trơn thẳng hàng, chữ bám đường), bàn phím, đề trong sổ.
require("./extra-draw-lib.js").run("b14", async (t) => {
  const { open, st, key, same } = t;
  await t.common(7);
  let pg = await open(0, { vp: { width: 1280, height: 720 } });
  const math = await pg.evaluate(async () => {
    const B = await import("/tinhoc/luot/core/draw-bezier.js"), T = await import("/tinhoc/luot/core/draw-textpath.js"), D = await import("/tinhoc/luot/b14/docs.js");
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, bad = [];
    for (let n = 0; n < 200; n++) {
      const P = () => [rnd() * 100, rnd() * 100], nodes = [B.anchor(...P(), ...P(), ...P()), B.anchor(...P(), ...P(), ...P())];
      const old = B.four(nodes, 0), cut = 0.1 + rnd() * 0.8;
      B.split(nodes, 0, cut);
      for (let k = 0; k <= 10; k++) {
        const u = k / 10, q = u <= cut ? B.cubic(B.four(nodes, 0), u / cut) : B.cubic(B.four(nodes, 1), (u - cut) / (1 - cut)), p = B.cubic(old, u);
        if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6) bad.push("split " + n);
      }
      const m = B.anchor(50, 50, 30, 50, 80, 50);
      B.moveHandle(m, "o", ...P());
      const cross = (m.ox - m.x) * (m.iy - m.y) - (m.oy - m.y) * (m.ix - m.x);
      if (Math.abs(cross) > 1e-6 || Math.abs(Math.hypot(m.ix - 50, m.iy - 50) - 20) > 1e-6) bad.push("smooth " + n);
    }
    /* mỗi chữ cách đường đúng bằng độ nhấc, giữ đủ số chữ (trừ dấu cách) */
    for (const id in D.PATHS) {
      const nodes = D.PATHS[id].make(), list = T.glyphs(nodes, { text: "TRÀ NÓNG THƠM", size: 9, offset: 0.5, open: D.PATHS[id].open });
      if (list.length !== 11) bad.push(id + " số chữ " + list.length);
      for (const g of list) {
        const d = B.nearest(nodes, g.x, g.y, D.PATHS[id].open).d;
        if (d < 3 || d > 6.5) bad.push(`${id} chữ ${g.text} cách ${d.toFixed(1)}`);
      }
    }
    return bad.slice(0, 6);
  });
  same("toán đường và chữ", math.join(), "");
  await pg.close();
  pg = await open(0, { vp: { width: 1280, height: 720 } });
  await key(pg, "g-n1", "ArrowRight", 400);
  same("phím dời điểm neo", (await st(pg)).smoke[1].x, 53);
  await pg.close();
  pg = await open(1, { vp: { width: 1280, height: 720 } });
  await key(pg, "g-h1o", "ArrowUp", 400);
  same("phím kéo tay cầm", (await st(pg)).bent, true);
  await pg.close();
  pg = await open(3, { vp: { width: 1280, height: 720 } });
  await key(pg, "topath", "Enter", 500); await key(pg, "g-b2", "ArrowLeft", 400);
  same("phím kéo góc đường", (await st(pg)).box[2][0], 71);
  await pg.close();
  await t.quiz([[6, 2]]);
});
