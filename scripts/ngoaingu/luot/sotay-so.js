/* Đi hết sổ tay mới (core/so) bằng chạm/vuốt thật: đủ trang, chỗ chạm không bị đè, tìm, in PDF, đóng sổ.
   Được sotay.js gọi khi bài dùng sổ mới. */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = async ({ b, pg, tag, touch, errs, DIR }) => {
  const fail = [];
  const tap = async (k, ms = 350) => {
    const r = await pg.evaluate((k) => {
      const e = document.querySelector(`[data-k="${k}"]`);
      if (!e) return null;
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
      return { x, y, w: r.width, h: r.height, cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 70) };
    }, k);
    if (!r) return fail.push("thiếu " + k);
    if (r.cover) fail.push(`bị đè ${k} bởi ${r.cover}`);
    if (Math.min(r.w, r.h) < 43) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
    if (touch) await pg.touchscreen.tap(r.x, r.y); else await pg.mouse.click(r.x, r.y);
    await sleep(ms);
  };
  const index = () => pg.evaluate(() => window.__luot.book.index);
  await tap("book", 1500);
  await tap("so-toc", 1500);
  await pg.screenshot({ path: `${DIR}${tag}-p00.png` });
  const n = await pg.evaluate(() => document.querySelectorAll(".so-cell").length);
  for (let i = 1; i <= n; i++) {
    /* nút trang sau ở trang từng bước đi hết bước rồi mới lật */
    for (let k = 0; k < 10 && (await index()) < i; k++) await tap("so-next", 700);
    await sleep(700);
    const keys = await pg.evaluate(() => [...document.querySelectorAll("#so .so-spot, #so .so-pick, #so .so-answer, #so .so-num")].map((e) => e.dataset.k));
    if (keys.length) await tap(keys[0], 3400);
    const over = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 1) fail.push(`trang ${i} tràn ngang ${over}`);
    console.log(i, await pg.evaluate(() => document.querySelector("#soT")?.textContent));
    await pg.screenshot({ path: `${DIR}${tag}-p${String(i).padStart(2, "0")}.png` });
  }
  await tap("so-toc", 1500);
  await pg.evaluate(() => { window.print = () => {}; });
  await tap("so-print");
  await pg.type(".so-find", "noi tiep");
  const found = await pg.evaluate(() => [...document.querySelectorAll(".so-cell:not(.dim)")].map((e) => e.textContent));
  await tap("so-close");
  if (await pg.evaluate(() => window.__luot.book.isOpen)) fail.push("không đóng được");
  await pg.pdf({ path: `${DIR}${tag}-in.pdf`, format: "A4" }).catch((e) => fail.push("pdf " + e.message));
  const floor = await pg.evaluate(() => window.__luot.floor);
  console.log(JSON.stringify({ tag, fail, errs: errs.slice(0, 6), found, floor }));
  await b.close();
};
