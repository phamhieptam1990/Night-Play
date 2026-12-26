// b13: đúng hình học các phép ghép (đối chiếu từng điểm với phép logic, khuôn dời ngẫu nhiên), bàn phím, link thách, đề trong sổ.
require("./extra-draw-lib.js").run("b13", async (t) => {
  const { open, st, key, same, sleep } = t;
  await t.common(7);
  let pg = await open(0, { vp: { width: 1280, height: 720 } });
  const geo = await pg.evaluate(async () => {
    const B = await import("/tinhoc/luot/core/draw-bool.js"), D = await import("/tinhoc/luot/b13/docs.js");
    let seed = 7, cases = 0;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, bad = [];
    const has = (loops, p) => loops.filter((l) => B.inside(l, p)).length % 2 === 1;
    const cuts = { union: (a, b) => a || b, inter: (a, b) => a && b, diff: (a, b) => a && !b, excl: (a, b) => a !== b };
    const kinds = ["square", "circle", "star"];
    for (let n = 0; n < 240; n++) {
      const sh = () => ({ t: kinds[Math.floor(rnd() * 3)], x: 25 + rnd() * 50, y: 25 + rnd() * 50, r: 10 + rnd() * 22, n: 3 + Math.floor(rnd() * 9), ratio: 0.3 + rnd() * 0.5, round: n % 2 ? rnd() : 0 });
      const a = sh(), b = n % 40 === 0 ? { ...a } : sh(), A = D.polyOf(a), C = D.polyOf(b);
      const made = { ...Object.fromEntries(Object.keys(cuts).map((op) => [op, B.bool(A, C, op)])), div: B.divide(A, C) };
      for (let k = 0; k < 150; k++) {
        const p = [rnd() * 100, rnd() * 100], ia = B.inside(A, p), ib = B.inside(C, p);
        /* bỏ điểm sát viền, nơi đa giác xấp xỉ không phân định được; hai hình trùng khít thì viền lệch nhau đúng phần xê */
        const near = [A, C].some((l) => l.some((q, i) => { const r = l[(i + 1) % l.length], dx = r[0] - q[0], dy = r[1] - q[1], u = Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - q[0] - u * dx, p[1] - q[1] - u * dy) < 0.05; }));
        if (near) continue;
        cases++;
        for (const op in cuts) if (has(made[op], p) !== cuts[op](ia, ib)) bad.push(`${n} ${op} ${a.t}/${b.t}`);
        const inPieces = made.div.filter((piece) => has(piece, p)).length;
        if (inPieces !== (ia ? 1 : 0)) bad.push(`${n} div ${a.t}/${b.t} ${inPieces}`);
      }
      /* Cut Path: tổng chiều dài các sợi đúng bằng chu vi hình dưới */
      const len = (q, closed) => q.reduce((s, v, i) => (i || closed ? s + Math.hypot(v[0] - q[(i + q.length - 1) % q.length][0], v[1] - q[(i + q.length - 1) % q.length][1]) : s), 0);
      const parts = B.cutPath(A, C).reduce((s, c) => s + len(c.pts, c.closed), 0);
      if (Math.abs(parts - len(A, true)) > 0.05) bad.push(`${n} cut ${parts} != ${len(A, true)}`);
    }
    return { cases, bad: bad.length, first: bad.slice(0, 5) };
  });
  t.out.geo = geo;
  same("phép ghép đúng hình học", geo.bad, 0);
  await pg.close();
  pg = await open(0, { vp: { width: 1280, height: 720 } });
  await key(pg, "board", "ArrowRight"); await key(pg, "board", "ArrowRight"); await key(pg, "board", "ArrowRight");
  same("phím đổi số đỉnh", (await st(pg)).n, 8);
  await pg.close();
  pg = await open(1, { vp: { width: 1280, height: 720 } });
  await key(pg, "g-ratio", "ArrowDown", 300);
  same("phím đổi tỉ lệ", (await st(pg)).shaped, true);
  await pg.close();
  pg = await open(2, { vp: { width: 1280, height: 720 } });
  await key(pg, "op-diff", "Enter", 400); await key(pg, "board", "Enter"); await key(pg, "board", "Enter"); await key(pg, "board", "ArrowDown", 300);
  same("phím dời khuôn", (await st(pg)).c3.ro[1], 37);
  await pg.close();
  pg = await open(0, { vp: { width: 1280, height: 720 } });
  await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b13/?bong=leaf", { waitUntil: "networkidle0" }); await sleep(900);
  same("link thách mở đúng cảnh và bóng", [await pg.evaluate(() => window.__luot.floor), (await st(pg)).tgt].join(), "5,leaf");
  await pg.close();
  await t.quiz([[7, 1]]);
});
