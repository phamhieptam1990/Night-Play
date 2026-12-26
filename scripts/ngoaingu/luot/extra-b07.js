// b07: bàn phím, đường đi sai, link đố, chữ trong sổ, đề, tiếng, giảm chuyển động, fps.
require("./extra-lib.js").run("b07", async (t) => {
  const { open, st, key, same, sleep, out } = t;

  let pg = await open(0, { vp: t.desk });
  for (const k of ["cam", "loa", "sim", "pin"]) await key(pg, k, "Enter", 500);
  same("phím lắp đủ máy", (await st(pg)).solved, true);
  await pg.close();

  pg = await open(1, { vp: t.desk });
  await key(pg, "power", "Enter", 1600);
  same("phím bật máy", (await st(pg)).view, "pick");
  await key(pg, "android", "Enter");
  await key(pg, "back", "Enter");
  same("quay lại ở màn chính không tính", (await st(pg)).seen.length, 0);
  await key(pg, "open", "Enter"); await key(pg, "back", "Enter"); await key(pg, "recent", "Enter");
  same("quay lại + tổng quan", (await st(pg)).solved, true);
  await pg.close();

  pg = await open(2, { vp: t.desk });
  await key(pg, "screen", "Enter"); await key(pg, "screen", "Enter", 600);
  same("phím chụp", (await st(pg)).n, 1);
  await pg.close();

  pg = await open(3, { vp: t.desk });
  await key(pg, "row1", "Enter");
  same("vào Download", (await st(pg)).path.join("/"), "root/down");
  await key(pg, "row0", "Enter");
  same("tệp khác không mở", (await st(pg)).path.join("/"), "root/down");
  await key(pg, "up", "Enter");
  for (let i = 0; i < 3; i++) await key(pg, "row0", "Enter");
  same("tới ảnh", (await st(pg)).solved, true);
  await pg.close();

  pg = await open(4, { vp: t.desk });
  await key(pg, "push", "Enter");
  same("chưa chọn thì không đẩy", (await st(pg)).up.length, 0);
  await key(pg, "fall", "Enter", 1600); await key(pg, "fresh", "Enter"); await key(pg, "login", "Enter");
  same("chưa sao lưu: chưa xong", (await st(pg)).solved, false);
  await key(pg, "again", "Enter"); await key(pg, "pic2", "Enter"); await key(pg, "push", "Enter");
  await key(pg, "fall", "Enter", 1600); await key(pg, "fresh", "Enter"); await key(pg, "login", "Enter");
  same("sao lưu rồi vẫn còn", (await st(pg)).solved, true);
  await pg.close();

  pg = await open(5, { vp: t.desk });
  for (const z of ["cs", "ht", "dm", "cs", "ht", "dm"]) await key(pg, "z-" + z, "Enter", 600);
  same("xếp đủ sáu app", (await st(pg)).solved, true);
  const print = await pg.evaluate(async () => (await import("./sotay.js")).PRINT);
  for (const w of ["iOS", "Android", "SIM", "DCIM", "thẻ nhớ SD", "OneDrive", "PDA", "hồng ngoại", "Sao lưu"]) same("bản in có " + w, print.includes(w), true);
  await pg.close();

  await t.quiz([[7, 1], [8, 2]]);
  await t.audio(0, async (p) => {
    await p.evaluate(() => window.__luot.st.demo.put("pin"));
    await sleep(1500);
  }, /lock/);
  await t.reduce(0, () => window.__luot.st.demo.put("pin"), (s) => s.got.length === 1);
  const d = "__luot.st.demo";
  await t.fps([`["pin","cam","loa","sim"].forEach(${d}.put)`, `${d}.boot()`, `${d}.open();${d}.shoot()`, `${d}.open(0);${d}.open(0)`,
    `${d}.toggle(0);${d}.push()`, `${d}.drop(0);${d}.drop(1)`]);
  out.note = "fps đo khi máy đang chạy nhiều agent";
});
