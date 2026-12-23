/* Sinh icon game (squircle 112px) cho kệ "Game" trang chủ từ chính ảnh linh vật của hub Pop/Cozy (thumb tạo trong trang).
   Cần máy chủ ở BASE (mặc định http://localhost:3000, gốc repo). Chạy: NODE_PATH=<puppeteer-core> node scripts/home/build-games-icons.js */
const pp = require("puppeteer-core"), sharp = require("sharp"), path = require("path");
const base = process.env.BASE || "http://localhost:3000", OUT = path.join(__dirname, "..", "..", "landing/lp/img/games");
const WANT = { "/popplay/": ["pop-fly", "con-vat-an-so", "dau-toan-danh-quai", "thap-vong-mau"], "/cozyplay/": ["dap-deadline", "shipper-sieu-toc", "ban-bi-khe-hep", "noi-doi", "xay-cau-tre"] };
(async () => {
  const br = await pp.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--no-sandbox"] });
  for (const u in WANT) {
    const p = await br.newPage(); await p.setViewport({ width: 900, height: 900 });
    await p.goto(base + u, { waitUntil: "networkidle2" });
    const m = await p.evaluate((ids) => { const o = {}; document.querySelectorAll(".tile").forEach((b) => { const i = b.querySelector("img"); if (i && ids.includes(b.dataset.id)) o[b.dataset.id] = i.src; }); return o; }, WANT[u]);
    for (const id of WANT[u]) {
      if (!m[id]) { console.log("THIẾU", id); continue; }
      const q = await br.newPage(); await q.setViewport({ width: 224, height: 224 });   // Chrome vẽ được emoji trong SVG (sharp thì ra bóng đen)
      await q.setContent(`<body style="margin:0"><img src="${m[id]}" width="224" height="224" style="display:block">`); await new Promise((r) => setTimeout(r, 400));
      const png = await q.screenshot({ type: "png" }); await q.close();
      const r = await sharp(png).resize(112, 112).webp({ quality: 82 }).toFile(path.join(OUT, id + ".webp"));
      console.log(id, r.size);
    }
    await p.close();
  }
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
