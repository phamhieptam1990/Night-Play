// b12: phần chung + số trong bài, bàn phím (kính lúp, hình), tệp SVG xuất ra đọc lại được, đề trong sổ.
require("./extra-draw-lib.js").run("b12", async (t) => {
  const { open, st, key, same, sleep, py, out } = t;
  same("cờ 2:3, hoa 8 cánh, lưới", py("print(200*3//2, 360//8, 20*20)"), "300 45 400");
  await t.common(6);
  let pg = await open(0, { s: { zoom: 8 }, vp: { width: 1280, height: 720 } });
  for (let i = 0; i < 8; i++) await key(pg, "lens", "ArrowDown", 60);
  await key(pg, "lens", "ArrowUp", 100);
  same("phím dời kính qua hai mèo", ((await st(pg)).saw || []).sort().join(), "a,b");
  await pg.close();
  pg = await open(5, { vp: { width: 1280, height: 720 } });
  await key(pg, "tool-ellipse", "Enter"); await key(pg, "board", "Enter");
  await key(pg, "tool-rect", "Enter"); await key(pg, "board", "Enter");
  await key(pg, "tool-star", "Enter"); await key(pg, "board", "Enter");
  await key(pg, "tool-pick", "Enter"); await key(pg, "board", "Enter"); await key(pg, "board", "ArrowRight");
  same("phím thêm đủ ba hình", ((await st(pg)).badge || []).map((o) => o.kind || o.id).join(), "base,ellipse,rect,star");
  const svg = await pg.evaluate(async () => {
    const { toSVGText } = await import("/tinhoc/luot/core/draw-render.js"), { makeDoc } = await import("/tinhoc/luot/core/draw-model.js");
    const text = toSVGText(makeDoc(100, 100, window.__luot.save.s.badge)), d = new DOMParser().parseFromString(text, "image/svg+xml");
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text);
    await img.decode();
    return [d.querySelector("parsererror") ? "lỗi" : "đọc được", d.querySelectorAll("path").length, img.width];
  });
  same("tệp SVG", svg.join(), "đọc được,4,800");
  await key(pg, "done", "Enter", 500);
  same("xong huy hiệu có nút lưu", await pg.evaluate(() => !!document.querySelector('[data-k="svg"]')), true);
  await pg.close();
  await t.quiz([[8, 1]]);
});
