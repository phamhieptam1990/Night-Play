// b15: số trong bài (điểm ảnh, dpi), bàn phím (chọn khối, kéo nhóm, chọn món), tệp PNG xuất ra đúng cỡ, đề trong sổ.
require("./extra-draw-lib.js").run("b15", async (t) => {
  const { open, st, key, same, sleep, py } = t;
  same("điểm ảnh, dpi", py("print(300*200, 4*300, 6*300, 4*72, 6*72)"), "60000 1200 1800 288 432");
  await t.common(7);
  const desk = { width: 1280, height: 720 };
  let pg = await open(0, { vp: desk });
  for (const k of ["b-head", "b-pic", "b-txt", "b-logo"]) await key(pg, k, "Enter", 350);
  same("phím dàn đủ bốn khối", (await st(pg)).put.join(), "head,pic,txt,logo");
  await key(pg, "b-head", "Enter", 350);
  same("gỡ một khối", (await st(pg)).put.join(), "pic,txt,logo");
  await pg.close();
  pg = await open(2, { vp: desk });
  await key(pg, "group", "Enter", 500); await key(pg, "board", "Enter"); await key(pg, "board", "ArrowRight", 400);
  same("phím dời cả nhóm", [(await st(pg)).grouped, (await st(pg)).moved].join(), "true,true");
  await pg.close();
  pg = await open(3, { vp: desk });
  await key(pg, "up", "Enter"); await key(pg, "down", "Enter");
  same("phím đổi lớp nền", [(await st(pg)).top, (await st(pg)).back].join(), "true,true");
  await pg.close();
  for (const [px, want] of [[150, "150x100"], [300, "300x200"], [600, "600x400"]]) {
    pg = await open(4, { vp: desk, s: { pick: "books", scope: "sel", px } });
    same("Selection " + px, await pg.evaluate(() => { const c = document.querySelector("#world canvas"); return c.width + "x" + c.height; }), want);
    await pg.close();
  }
  pg = await open(6, { vp: desk });
  const size = await pg.evaluate(() => new Promise((done) => {
    const old = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { const i = new Image(); i.onload = () => done([i.width, i.height, this.download].join()); i.src = this.href; HTMLAnchorElement.prototype.click = old; };
    document.querySelector('[data-k="png"]').click();
  }));
  same("tải PNG tờ rơi", size, "1200,1800,to-roi-meo-may.png");
  await pg.close();
  await t.quiz([[7, 1]]);
});
