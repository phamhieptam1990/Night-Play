/* Robot đi hết bài lớp 1 bằng chạm/kéo thật, nhiều ca song song trong MỘT Chrome.
   node scripts/ngoaingu/be/walk.js <bNN|nha[,…]> <WxH[,…]> [fs=1[,4]] [theme=light[,dark]] [--xoay] [--im] [--n=4]
   --im: tắt tiếng (không phải đợi giọng đọc xong, chạy nhanh hơn; vẫn giữ ít nhất một lượt có tiếng). fs: khoá ng-rp-fs. --xoay: giữa mỗi cảnh xoay máy rồi xoay lại, việc đã làm phải còn. Kịch bản: plans/bNN.js (cú pháp bước: lib.js).
   Ảnh: $OUT/<bNN>/. Máy chủ: serve-tinhoc.py (BASE=http://127.0.0.1:8124). Mỗi ca hỏng in một dòng; cuối cùng in tổng. */
const { launch, open, sleep, BASE, outDir } = require("./lib.js");

async function lesson(browser, id, w, h, fontSize, theme, tag, xoay) {
  const plan = require("./plans/" + id + ".js");
  const im = process.argv.includes("--im") ? { "th-luot-mute": "1" } : {};
  const r = await open(browser, { w, h, fontSize, theme, dir: outDir(id), storage: im });
  const { page, fail, errs, tap, step, audit, shot, settle, size } = r;
  const state = () => page.evaluate(() => [...document.querySelectorAll("#hots .hot")].map((e) => e.dataset.k).sort().join(",") + " done=" + window.__be.done + " cảnh=" + window.__be.scene);
  /* xoay máy rồi xoay lại: tập vật chạm (việc đã làm) phải y nguyên */
  async function turn(where) {
    await settle(200);
    const before = await state();
    await size(h, w);
    await settle(500);
    const mid = await state();
    await audit(where + " xoay");
    await shot(`${tag}-${where.replace(/\D/g, "")}x`);
    await size(w, h);
    await settle(500);
    const after = await state();
    if (mid !== before || after !== before) fail.push(`${where}: xoay máy mất việc [${before}] -> [${mid}] -> [${after}]`);
  }
  let info = {};
  try {
    await page.goto(`${BASE}/tinhoc/be/${id}/`, { waitUntil: "networkidle0" });
    await page.waitForFunction(() => window.__be?.ready, { timeout: 15000 });
    await settle(500);
    await audit("mở");
    await shot(tag + "-0");
    await tap("start", 500);
    for (let i = 0; i < plan.length; i++) {
      await settle(700);
      await audit("cảnh " + (i + 1));
      await shot(`${tag}-${i + 1}a`);
      /* đứng yên: bàn tay chỉ phải hiện sau 4 giây, không sớm hơn (chỉ kiểm cảnh đầu) */
      if (i === 0) {
        if (await page.$eval(".hand", (e) => !e.hidden)) fail.push("bàn tay hiện quá sớm");
        await page.waitForSelector(".hand:not([hidden])", { timeout: 6000 }).catch(() => fail.push("bàn tay không hiện sau 4 giây"));
        await shot(`${tag}-${i + 1}h`);
      }
      const half = Math.ceil(plan[i].length / 2);
      for (let k = 0; k < plan[i].length; k++) {
        if (xoay && k === half) await turn("cảnh " + (i + 1));
        await step(plan[i][k]);
      }
      const ok = await page.waitForSelector("#next:not([hidden])", { timeout: 15000 }).then(() => true, () => false);
      if (!ok) { fail.push(`cảnh ${i + 1} không xong`); await shot(`${tag}-${i + 1}x`); break; }
      if (xoay) await turn("cảnh " + (i + 1));
      await settle(500);
      await audit(`cảnh ${i + 1} xong`);
      await shot(`${tag}-${i + 1}c`);
      await tap("next", 400);
    }
    await settle(1200);
    await audit("kết");
    await shot(tag + "-end");
    info = await page.evaluate(() => ({ save: localStorage.getItem("th-progress-lop-1"), stats: window.__be.stats }));
    if (!(info.save || "").includes(id)) fail.push("chưa lưu tiến độ");
    await tap("parent", 400);
    const sheet = await page.evaluate(() => { const s = document.querySelector(".sheet"); return s && { over: s.scrollHeight - s.clientHeight, w: s.scrollWidth - s.clientWidth }; });
    if (!sheet) fail.push("không mở được góc bố mẹ");
    else if (sheet.w > 1) fail.push("góc bố mẹ tràn ngang");
    await shot(tag + "-sheet");
  } catch (e) {
    fail.push("hỏng: " + e.message);
    await shot(tag + "-crash").catch(() => {});
  }
  await r.context.close();
  return { id, tag, fail, errs, stats: info.stats };
}

(async () => {
  const args = process.argv.slice(2), pos = args.filter((a) => !a.startsWith("--"));
  const opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d;
  const [ids, sizes, fss = "1", themes = "light"] = pos;
  if (!sizes) { console.log("cách dùng: node walk.js bNN|nha[,…] WxH[,…] [fs] [theme] [--xoay] [--n=4]"); process.exit(2); }
  const xoay = args.includes("--xoay"), cases = [];
  for (const id of ids.split(",")) for (const s of sizes.split(",")) for (const fontSize of fss.split(",")) for (const theme of themes.split(","))
    cases.push({ id, s, fontSize, theme });
  const browser = await launch();
  let bad = 0, fps = [];
  const t0 = Date.now();
  async function worker() {
    for (let c = cases.shift(); c; c = cases.shift()) {
      const [w, h] = c.s.split("x").map(Number), tag = `${c.s}-${c.fontSize}-${c.theme}${xoay ? "-xoay" : ""}`;
      const run = c.id === "nha" ? require("./nha.js")(browser, w, h, c.fontSize, c.theme, tag) : lesson(browser, c.id, w, h, c.fontSize, c.theme, tag, xoay);
      const out = await run;
      if (out.stats) fps.push(out.stats.fps);
      if (out.fail.length || out.errs.length) { bad++; console.log(JSON.stringify({ id: out.id, tag, fail: out.fail.slice(0, 8), errs: out.errs.slice(0, 4) })); }
    }
  }
  const total = cases.length;
  await Promise.all(Array.from({ length: Math.min(+opt("n", 4), total) }, worker));
  await browser.close();
  console.log(`${ids} ${sizes} fs${fss} ${themes}${xoay ? " xoay" : ""}: ${total - bad}/${total} đạt, ${((Date.now() - t0) / 1000) | 0}s`);
  process.exit(bad ? 1 : 0);
})();
