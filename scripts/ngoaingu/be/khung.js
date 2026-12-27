/* Đo khung hình từng cảnh lớp 1: phần vật chạm chiếm bao nhiêu % chiều cao dưới chữ dẫn, vật nhỏ nhất, vật ra ngoài mép; chụp ảnh.
   node scripts/ngoaingu/be/khung.js <bNN[,…]> <WxH[,…]> [light|dark]  (ảnh: $OUT/<bNN>/<WxH>-<cảnh>.png) */
const { launch, open, sleep, BASE, outDir } = require("./lib.js");

(async () => {
  const [ids, sizes, theme = "light"] = process.argv.slice(2);
  const browser = await launch(), cases = [];
  for (const id of ids.split(",")) for (const s of sizes.split(",")) cases.push([id, s]);
  const out = [];
  async function worker() {
    for (let c = cases.shift(); c; c = cases.shift()) {
      const [id, s] = c, [w, h] = s.split("x").map(Number), row = [];
      const r = await open(browser, { w, h, fontSize: "1", theme, dir: outDir(id), storage: { "th-luot-mute": "1" } });
      for (let n = 1; n <= 5; n++) {
        await r.page.goto(`${BASE}/tinhoc/be/${id}/?canh=${n}`, { waitUntil: "networkidle0" });
        await r.page.waitForFunction(() => window.__be?.ready, { timeout: 15000 });
        await r.settle(900);
        const m = await r.page.evaluate(() => {
          const all = [...document.querySelectorAll("#hots .hot")].map((e) => e.getBoundingClientRect());
          const cap = document.querySelector("#cap").getBoundingClientRect().bottom;
          if (!all.length) return null;
          const top = Math.min(...all.map((a) => a.top)), bot = Math.max(...all.map((a) => a.bottom));
          return { pct: Math.round((100 * (bot - top)) / (innerHeight - cap)), min: Math.round(Math.min(...all.map((a) => Math.min(a.width, a.height)))),
            out: all.filter((a) => a.left < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1).length };
        });
        await r.shot(`${s}-${theme}-${n}`);
        row.push(m ? `${m.pct}%/${m.min}${m.out ? "/NGOÀI" + m.out : ""}` : "-");
      }
      if (r.errs.length) row.push(r.errs.slice(0, 3).join(" | "));
      out.push(`${id} ${s} ${theme}: ${row.join("  ")}`);
      await r.context.close();
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  await browser.close();
  console.log(out.sort().join("\n"));
})();
