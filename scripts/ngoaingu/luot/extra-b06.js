// b06: số trong bài so với python3; nén PNG/JPEG đo thật; bàn phím, đề, tiếng, giảm chuyển động, fps.
require("./extra-lib.js").run("b06", async (t) => {
  const { open, st, key, same, sleep, py, out } = t;
  same("điểm ảnh", py("print(8*6, 16*12, 32*24, 64*48, 128*96, 1280*720)"), "48 192 768 3072 12288 921600");
  same("màu", py("print(2**1, 2**4, 2**8, 2**24, 3*8)"), "2 16 256 16777216 24");
  same("âm", py("print(8000*8, 8000*8*1//8, 44100)"), "64000 8000 44100");
  same("byte ảnh", py("print(16*12*3, 128*96*3, 128*96*3/1024)"), "576 36864 36.0");

  let pg = await open(3, { vp: t.desk });
  for (let i = 0; i < 3; i++) await key(pg, "less", "Enter", 250);
  const s4 = await st(pg);
  same("phím giảm", s4.size.join("x"), "16x12");
  await pg.close();

  pg = await open(1, { vp: t.desk });
  await key(pg, "ch0", "End"); await key(pg, "ch1", "End"); await key(pg, "ch2", "Home");
  same("phím cần màu", (await st(pg)).rgb.join(","), "255,255,0");
  await key(pg, "ch2", "ArrowUp");
  same("bước 15", (await st(pg)).rgb.join(","), "255,255,15");
  if ((await pg.evaluate(() => window.__luot.floor)) !== 1) t.fail.push("phím trên cần lại lật cảnh");
  await pg.close();

  pg = await open(0, { vp: t.desk });
  await key(pg, "photo", "ArrowRight"); await key(pg, "photo", "ArrowUp"); await key(pg, "photo", "Enter");
  out.probe = await st(pg);
  if (!out.probe.at) t.fail.push("bàn phím kính lúp");
  await pg.close();

  pg = await open(4, { vp: t.desk });
  for (let i = 0; i < 4; i++) await key(pg, "wave", "Enter", 150);
  await key(pg, "mine", "Enter", 800);
  const s5 = await st(pg);
  if (s5.n !== 4 || !s5.solved) t.fail.push("phím cọc " + JSON.stringify(s5));
  await pg.close();

  pg = await open(5, { vp: t.desk });
  await key(pg, "png", "Enter", 2200);
  const z = (await st(pg)).packed;
  await key(pg, "open", "Enter", 800);
  await key(pg, "jpx", "Enter", 2200);
  const j = (await st(pg)).packed;
  out.zip = { raw: 36864, png: z, jpeg: j };
  same("PNG không đổi điểm", z.changed, 0);
  if (!(j.bytes < z.bytes && z.bytes < 36864 && j.changed > 30)) t.fail.push("nén " + JSON.stringify(out.zip));
  await pg.close();

  pg = await open(6, { vp: t.desk });
  await key(pg, "board", "ArrowRight"); await key(pg, "board", "Enter"); await key(pg, "fmt", "Enter");
  const s7 = await st(pg);
  same("phím tô", s7.painted, 1);
  same("định dạng", s7.format, "jpeg");
  await pg.close();

  await t.quiz([[8, 1], [9, 2], [10, 0]]);
  await t.audio(4, async (pg) => {
    await pg.evaluate(() => { for (const x of [0.1, 0.4, 0.6, 0.9]) window.__luot.st.demo.stake(x); window.__luot.st.demo.listen(true); });
    await sleep(1800);
  }, /wave/);
  await t.reduce(3, () => window.__luot.st.demo.set(0), (s) => s.k === 0);
  const d = "__luot.st.demo";
  await t.fps([`${d}.probe(5,5);${d}.probe(16,12)`, `${d}.set(0,255)`, `${d}.set(1)`, `${d}.set(0)`, `${d}.dense();${d}.dense()`, `${d}.zip("png")`, `${d}.set(0);${d}.format()`]);
});
