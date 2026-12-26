// b11: bàn phím, đường đi sai, link đố, chữ pháp lí trong sổ, đề, tiếng, giảm chuyển động, fps.
require("./extra-lib.js").run("b11", async (t) => {
  const { open, st, key, same, sleep, out } = t;

  let pg = await open(0, { vp: t.desk });
  for (let i = 0; i < 3; i++) await key(pg, "send", "Enter");
  same("phím chuyển tiếp", (await st(pg)).seen, 300);
  await key(pg, "undo", "Enter");
  same("tua lại", (await st(pg)).seen, 1);
  await key(pg, "check", "Enter", 600);
  same("phím soi nguồn", (await st(pg)).fake, true);
  await pg.close();

  pg = await open(1, { vp: t.desk });
  await key(pg, "lever", "Enter");
  await key(pg, "lever", "Enter");
  same("ngủ gật: hai tầng chưa tính xong", (await st(pg)).solved, false);
  await key(pg, "other", "Enter");
  await key(pg, "lever", "Enter");
  await key(pg, "arm", "Enter", 600);
  same("khoe điểm: hợp luật vẫn sai", (await st(pg)).solved, true);
  await pg.close();

  pg = await open(5, { vp: t.desk });
  await key(pg, "ask", "Enter"); await key(pg, "credit", "Enter"); await key(pg, "mine", "Enter");
  await key(pg, "l-share", "Enter"); await key(pg, "l-sell", "Enter");
  const lic = (await st(pg)).ok;
  same("giấy phép", [lic.share, lic.remix, lic.sell].map(Number).join(""), "001");
  await pg.close();

  pg = await open(0, { vp: t.desk });
  const print = await pg.evaluate(async () => (await import("./sotay.js")).PRINT);
  same("bản in có quyền công bố", /công bố tác phẩm/.test(print), true);
  same("bản in: tài khoản trả phí tuỳ điều khoản", /tuỳ điều khoản/.test(print), true);
  await pg.close();

  await t.quiz([[6, 1], [7, 1], [8, 0]]);
  await t.audio(0, async (p) => {
    await p.evaluate(() => { window.__luot.st.demo.send(); window.__luot.st.demo.check(); });
    await sleep(1500);
  }, /send/);
  await t.reduce(0, () => window.__luot.st.demo.send(), (s) => s.lv === 1);
  const d = "__luot.st.demo";
  await t.fps([`${d}.send();${d}.send()`, `${d}.publish();${d}.pull()`, `${d}.run("sign")`, `${d}.run("copy");${d}.run("rent")`,
    `${d}.install(0);${d}.install(1)`, `${d}.take()`]);
  out.note = "fps đo khi máy đang chạy nhiều agent";
});
