// b01: số trong bài so với python3; bàn phím, đề, tiếng, giảm chuyển động, fps.
require("./extra-lib.js").run("b01", async (t) => {
  const { open, st, key, same, sleep, py, out } = t;
  same("trung bình", py("print((7+9+6+8)/4, (7+6+8)/3)"), "7.5 7.0");
  same("bit", py("print(*[format(ord(c),'08b') for c in 'hiA'], len('hiA'.encode()))"), "01101000 01101001 01000001 3");
  same("đơn vị", py("print(2**10, 2*1024)"), "1024 2048");

  let pg = await open(2, { vp: t.desk });
  for (let i = 0; i < 4; i++) await key(pg, "s" + i, "Enter", 900);
  await sleep(1500);
  const s3 = await st(pg);
  same("phím cối xay", s3.text + " " + s3.solved, "7,5 true");
  await pg.close();

  pg = await open(3, { vp: t.desk });
  const got = [];
  for (let i = 0; i < 4; i++) {
    await key(pg, "r" + i, "Enter", 200);
    got.push((await st(pg)).avg);
    await key(pg, "r" + i, "Space", 200);
  }
  same("bỏ từng điểm", got.map((v) => v.toFixed(2)).join(" "), py("s=[7,9,6,8]\nprint(*['%.2f'%((sum(s)-x)/3) for x in s])"));
  await pg.close();

  pg = await open(4, { vp: t.desk });
  await key(pg, "k0", "Enter", 900); await key(pg, "k1", "Space", 900);
  same("phím bit", (await st(pg)).typed.join(""), "hi");
  await pg.close();

  pg = await open(5, { vp: t.desk });
  for (let i = 0; i < 4; i++) await key(pg, "box", "Enter", 900);
  same("phím bơm", (await st(pg)).unit, "GB");
  await pg.close();

  pg = await open(0, { vp: t.desk });
  await key(pg, "d-so", "Enter", 900); await key(pg, "d-am", "Enter", 900); await key(pg, "d-chu", "Space", 900);
  out.s1 = await st(pg);
  if (!out.s1.solved) t.fail.push("phím băng dữ liệu");
  await pg.close();

  await t.quiz([[7, 1], [8, 0], [9, 1]]);
  await t.audio(2, async (pg) => {
    for (let i = 0; i < 4; i++) { await pg.evaluate((i) => window.__luot.st.demo.drop(i), i); await sleep(900); }
    await sleep(1500);
  }, /grind/);
  await t.reduce(5, () => window.__luot.st.demo.pump(), (s) => s.k === 1);
  const d = "__luot.st.demo";
  await t.fps([`${d}.touch(0)`, `${d}.set("troi")`, `${d}.drop(0);${d}.drop(1)`, `${d}.toggle(1)`, `${d}.press(0)`, `${d}.pump()`, `${d}.step(1)`]);
});
