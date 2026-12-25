/* Tải ảnh bìa video về landing/tomgionghuyhoang/img/video/ dạng webp (chạy một lần khi thêm video).
   NODE_PATH=<puppeteer-core> node scripts/tomgiong/bia-video.js
   Video ngang: 480 và 960. Video dọc của trại: cắt phần giữa 9:16 (bỏ hai dải mờ), rộng 405. */
"use strict";
const fs = require("fs"), path = require("path"), pp = require("puppeteer-core");
const { V } = require("./video.js");
const RA = path.join(__dirname, "..", "..", "landing", "tomgionghuyhoang", "img", "video");
(async () => {
  fs.mkdirSync(RA, { recursive: true });
  const br = await pp.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const p = await br.newPage();
  for (const id of Object.keys(V)) {
    const co = V[id].doc ? [405] : [480, 960];
    if (co.every(w => fs.existsSync(path.join(RA, id + "-" + w + ".webp")))) continue;
    let r = await fetch("https://i.ytimg.com/vi/" + id + "/" + "maxresdefault.jpg");
    if (!r.ok) r = await fetch("https://i.ytimg.com/vi/" + id + "/hqdefault.jpg");
    if (!r.ok) throw new Error(id + " " + r.status);
    const src = "data:image/jpeg;base64," + Buffer.from(await r.arrayBuffer()).toString("base64");
    for (const w of co) {
      const ra = await p.evaluate(async (src, w, doc) => {
        const i = new Image();
        i.src = src;
        await i.decode();
        const sw = doc ? i.height * 9 / 16 : i.width, c = document.createElement("canvas");
        c.width = w;
        c.height = Math.round(w * i.height / sw);
        const g = c.getContext("2d");
        g.imageSmoothingQuality = "high";
        g.drawImage(i, (i.width - sw) / 2, 0, sw, i.height, 0, 0, c.width, c.height);
        return c.toDataURL("image/webp", .78);
      }, src, w, !!V[id].doc);
      const b = Buffer.from(ra.split(",")[1], "base64");
      fs.writeFileSync(path.join(RA, id + "-" + w + ".webp"), b);
      console.log(id + "-" + w + ".webp " + Math.round(b.length / 1024) + " KB");
    }
  }
  await br.close();
})();
