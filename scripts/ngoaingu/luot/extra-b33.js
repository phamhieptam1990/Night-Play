// b33: phần chung + bàn phím trên bàn vẽ (bố cục), luật "khách liếc", đề trong sổ.
require("./extra-draw-lib.js").run("b33", async (t) => {
  const { open, st, key, same, sleep, out } = t;
  await t.common(6);
  const pg = await open(2, { vp: { width: 1280, height: 720 } });
  await key(pg, "board", "Enter"); await key(pg, "board", "ArrowRight"); await key(pg, "board", "+");
  const l = (await st(pg)).layers || [];
  same("phím chọn và dời khối đầu", l[0] && `${l[0].x},${l[0].w > 34}`, "33,true");
  await key(pg, "look", "Enter", 500);
  out.look = await pg.evaluate(() => document.querySelector("#cap").textContent);
  const r = await pg.evaluate(async () => {
    const { verdict } = await import("/tinhoc/luot/b33/acts2.js"), { posterStart } = await import("/tinhoc/luot/b33/docs.js");
    const bad = posterStart(), good = posterStart().filter((o) => o.id !== "deco");
    const by = (list, id) => list.find((o) => o.id === id);
    Object.assign(by(good, "pic"), { y: 64, x: 50, w: 62, h: 62 }); Object.assign(by(good, "title"), { y: 20, w: 90, h: 20 });
    const hidden = posterStart().filter((o) => o.id !== "deco");
    Object.assign(by(hidden, "title"), { w: 12, h: 4 });
    return [verdict(bad).ok, verdict(good).ok, verdict(hidden).ok];
  });
  same("liếc: rối, rõ, tên bé", r.join(), "false,true,false");
  await pg.close();
  await t.quiz([[7, 0], [8, 1]]);
});
