// b10: bàn phím, đường đi của xe, nhánh sai, câu dịch soạn sẵn (không gọi mạng ngoài), đề, tiếng, giảm chuyển động, fps.
require("./extra-lib.js").run("b10", async (t) => {
  const { open, st, key, same, sleep, out } = t;

  let pg = await open(0, { vp: t.desk });
  const outside = [];
  pg.on("request", (r) => !/^(http:\/\/127\.0\.0\.1:8124|data:|blob:)/.test(r.url()) && outside.push(r.url()));
  await key(pg, "go", "Enter"); await key(pg, "back", "Enter"); await key(pg, "send", "Enter");
  same("gửi câu méo chưa tính xong", (await st(pg)).solved, false);
  await key(pg, "fix", "Enter"); await key(pg, "send", "Enter");
  same("sửa tay rồi gửi", (await st(pg)).solved, true);
  same("dịch không gọi ra ngoài", outside.length, 0);
  await pg.close();

  pg = await open(1, { vp: t.desk });
  await key(pg, "paste", "Enter"); await key(pg, "run", "Enter");
  same("một đoạn: dịch đủ", (await st(pg)).done, true);
  await key(pg, "paste", "Enter", 900); await key(pg, "paste", "Enter");
  same("đầy thì không dán thêm", (await st(pg)).n, 6000);
  await key(pg, "half", "Enter");
  same("chia hai lần", (await st(pg)).solved, true);
  await pg.close();

  pg = await open(3, { vp: t.desk });
  await key(pg, "web", "Enter", 4000);
  same("chưa có số thì không có trang", (await st(pg)).parts, 0);
  await key(pg, "dns", "Enter", 6000);
  await key(pg, "web", "Enter", 7000);
  same("có số thì trang về đủ", (await st(pg)).parts, 3);
  await pg.close();

  /* DNS tắt: đường tới máy chủ vẫn còn, đường hỏi tên thì không */
  pg = await open(4, { vp: t.desk });
  await key(pg, "power", "Enter"); await key(pg, "name", "Enter", 5000);
  same("tắt DNS gõ tên: không có trang", (await st(pg)).parts, 0);
  await key(pg, "ip", "Enter", 7000);
  same("tắt DNS gõ số: vẫn tới", (await st(pg)).parts, 3);
  same("đã thấy cả hai", (await st(pg)).solved, true);
  await pg.close();

  pg = await open(0, { vp: t.desk });
  const print = await pg.evaluate(async () => (await import("./sotay.js")).PRINT);
  same("bản ghi: giới hạn ghi theo sách", /Theo sách, mỗi lần nhập tối đa 5 000/.test(print), true);
  same("bản ghi: học liệu mở", print.includes("igiaoduc.vn") && print.includes("2002"), true);
  await pg.close();

  await t.quiz([[6, 1], [7, 1], [8, 0]]);
  await t.audio(0, async (p) => {
    await p.evaluate(() => { window.__luot.st.demo.run(); });
    await sleep(1500);
  }, /send/);
  await t.reduce(5, () => { const d = window.__luot.st.demo; d.choose(0); d.choose(0); d.choose(0); d.open(); d.play(); }, (s) => s.t === 1);
  const d = "__luot.st.demo";
  await t.fps([`${d}.run();${d}.reverse()`, `${d}.paste();${d}.paste()`, `${d}.type("igiaoduc");${d}.type(".vn");${d}.ask()`, `${d}.lookup()`,
    `${d}.go("name")`, `${d}.choose(0);${d}.choose(0);${d}.choose(0);${d}.open();${d}.play()`]);
  out.note = "fps đo khi máy đang chạy nhiều agent";
});
