// b08: bàn phím, đường đi của xe (kể cả quay đầu), nhánh sai, chữ trong bản ghi, đề, tiếng, giảm chuyển động, fps.
require("./extra-lib.js").run("b08", async (t) => {
  const { open, st, key, same, sleep, out } = t;

  let pg = await open(0, { vp: t.desk });
  await key(pg, "pa", "Enter", 1600);
  same("chưa nối thì không in", (await st(pg)).printed.a, false);
  await key(pg, "ca", "Enter"); await key(pg, "cb", "Enter");
  await key(pg, "pa", "Enter", 1800); await key(pg, "pb", "Enter", 1800); await key(pg, "file", "Enter", 3500);
  same("phím: dùng chung máy in và gửi tệp", (await st(pg)).solved, true);
  await pg.close();

  pg = await open(1, { vp: t.desk });
  await key(pg, "ab", "Enter", 2600);
  same("LAN: chỉ qua switch", (await st(pg)).visited.join(">"), "sw>b");
  await pg.close();

  /* cắt router 1 khi xe đang trên đường tới nó: phải quay đầu rồi đi router 2 */
  pg = await open(3, { vp: t.desk });
  const turned = await pg.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), s = window.__luot.st;
    for (let k = 0; k < 200 && !s.state.heading.includes("r1"); k++) await sleep(40);
    s.demo.cut("r1");
    await sleep(7000);
    return { via: s.state.via, solved: s.state.solved, uturn: s.state.uturn };
  });
  same("đứt router 1: xe tới nơi qua router 2", turned.via + " " + turned.solved, "r2 true");
  same("xe đang tới router 1 quay đầu", turned.uturn, true);
  await key(pg, "c2", "Enter", 6000);
  const stuck = (await st(pg)).got;
  await sleep(3000);
  same("đứt cả hai: không xe nào tới", (await st(pg)).got, stuck);
  await key(pg, "c2", "Enter", 5000);
  same("nối lại: xe đang chờ đi tiếp", (await st(pg)).got > stuck, true);
  await pg.close();

  pg = await open(4, { vp: t.desk });
  await key(pg, "iaas", "Enter", 3000); await key(pg, "paas", "Enter", 3000); await key(pg, "saas", "Enter", 3000);
  same("ba kiểu thuê, chưa thử mức dùng", (await st(pg)).solved, false);
  await key(pg, "more", "Enter"); await key(pg, "less", "Enter");
  same("thử đủ", (await st(pg)).solved, true);
  await pg.close();

  pg = await open(5, { vp: t.desk });
  await key(pg, "per", "Enter"); await key(pg, "h1", "Enter", 5000);
  same("60 giây: 60 lần mỗi giờ", (await st(pg)).label, "1 giờ: " + t.py("print(3600//60)") + " lần");
  await pg.close();

  pg = await open(0, { vp: t.desk });
  const print = await pg.evaluate(async () => (await import("./sotay.js")).PRINT);
  same("bản ghi: số lần gửi", print.includes("120 lần") && print.includes("2 880 lần"), true);
  same("bản ghi: không tên hãng, không xếp nhầm", /Google|Zoom|Dropbox|bản đồ số/i.test(print), false);
  await pg.close();

  await t.quiz([[6, 1], [7, 0], [8, 1]]);
  await t.audio(0, async (p) => {
    await p.evaluate(() => { window.__luot.st.demo.plug("a"); window.__luot.st.demo.print("a"); });
    await sleep(1800);
  }, /send/);
  await t.reduce(3, () => window.__luot.st.demo.cut("r1"), (s) => s.up.r1 === false);
  const d = "__luot.st.demo";
  await t.fps([`${d}.plug("a");${d}.plug("b");${d}.print("a");${d}.send()`, `${d}.go("a","b")`, `${d}.install();${d}.send()`, `${d}.send();${d}.send()`,
    `${d}.rent("saas")`, `${d}.go(24)`, `${d}.all()`]);
  out.note = "fps đo khi máy đang chạy nhiều agent";
});
