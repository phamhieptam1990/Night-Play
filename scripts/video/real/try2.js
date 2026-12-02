/* Thử một chuỗi thao tác trên app thật: node try2.js <ra.mp4> <url> '<mảng JSON: ["#sel", 800, "#sel2", ...]>' [lang] — số = chờ ms, chuỗi = chạm selector */
const { Rec } = require("./rec");
(async () => {
  const [out, url, seq, lang] = process.argv.slice(2);
  const r = await new Rec(lang || "vi").open(); await r.go(url);
  await r.start();
  for (const s of JSON.parse(seq)) { if (typeof s === "number") await r.w(s); else if (!(await r.tap(s))) console.log("  bỏ qua", s); }
  await r.stop(); const info = r.save(out); console.log(info.dur.toFixed(1) + "s", r.frames.length, "khung");
  console.log(JSON.stringify(await r.p.evaluate(() => [...document.querySelectorAll("button,a,[role=button]")].filter((b) => b.offsetParent).map((b) => b.id + "." + b.className.toString().slice(0, 20) + "|" + (b.getAttribute("aria-label") || b.textContent.trim().slice(0, 14))))));
  await r.close();
})();
