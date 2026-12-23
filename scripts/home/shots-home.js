/* Chụp THẬT từ trang hiện tại (cần máy chủ landing/ ở BASE, mặc định http://localhost:3411) các ảnh dải kệ trang chủ mới:
   Rubik khối 3×3 + 5×5 (sau khi bỏ hướng dẫn lần đầu), Mặt Trăng (đi bộ); Việt Nam / dạo phố 360° lấy từ ảnh 360° có sẵn. Ra: landing/lp/img/{rubik,vutru}/*.webp.
   Chạy: NODE_PATH=<puppeteer-core> node scripts/home/shots-home.js */
const pp = require("puppeteer-core"), sharp = require("sharp"), path = require("path");
const base = process.env.BASE || "http://localhost:3411", L = path.join(__dirname, "..", "..", "landing/lp/img"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ARGS = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--mute-audio"];
const save = (buf, file, box) => sharp(buf).extract(box).resize(640, 640).webp({ quality: 78 }).toFile(path.join(L, file)).then((i) => console.log(file, i.size));
async function shot(br, url, ls, ms, act) {
  const p = await br.newPage(); await p.setViewport({ width: 900, height: 900 });
  await p.evaluateOnNewDocument((ls) => { for (const k in ls) localStorage.setItem(k, ls[k]); localStorage.setItem("theme", "dark"); }, ls);
  await p.goto(base + url, { waitUntil: "load" }); await wait(ms); if (act) await act(p);
  const b = await p.screenshot({ type: "png" }); await p.close(); return b;
}
const skip = async (p) => { await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Bỏ qua|Skip/.test(x.textContent)); b && b.click(); }); await wait(2500); };
(async () => {
  const br = await pp.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ARGS });
  for (const n of [3, 5]) await save(await shot(br, "/rubik/", { "rb-set": JSON.stringify({ size: n }) }, 12000, skip), n === 3 ? "rubik/khoi.webp" : "rubik/co-5x5.webp", { left: 170, top: 140, width: 560, height: 560 });
  await save(await shot(br, "/vu-tru/#walk-mat-trang", {}, 32000), "vutru/mat-trang.webp", { left: 150, top: 200, width: 600, height: 600 });
  await br.close();
  // ảnh lịch sử / ảnh phố có sẵn trong repo (nguồn ghi ở titanic/img/NGUON.md, docs/titanic-ref, vu-tru/img/NGUON.md)
  const R = path.join(__dirname, "..", "..");
  await sharp(path.join(R, "docs/titanic-ref/carpathia-malta.jpg")).resize(800, 600, { fit: "cover", position: "centre" }).webp({ quality: 74 }).toFile(path.join(L, "titanic/carpathia.webp")).then((i) => console.log("titanic/carpathia.webp", i.size));
  await sharp(path.join(R, "landing/titanic/img/archive/cherbourg.webp")).resize(800, 600, { fit: "cover" }).webp({ quality: 72 }).toFile(path.join(L, "titanic/chuyen-di.webp")).then((i) => console.log("titanic/chuyen-di.webp", i.size));
  await sharp(path.join(R, "landing/titanic/img/archive/belfast-launch.webp")).resize(800, 600, { fit: "cover" }).webp({ quality: 38 }).toFile(path.join(L, "titanic/boi-canh.webp")).then((i) => console.log("titanic/boi-canh.webp", i.size));
  await sharp(path.join(R, "landing/vu-tru/img/pano/VNM-2-m.webp")).extract({ left: 500, top: 0, width: 1366, height: 1024 }).resize(800, 600, { fit: "cover" }).webp({ quality: 60 }).toFile(path.join(L, "vutru/viet-nam.webp")).then((i) => console.log("vutru/viet-nam.webp", i.size));
  await sharp(path.join(R, "landing/vu-tru/img/pano/VNM-1-m.webp")).extract({ left: 0, top: 0, width: 1366, height: 1024 }).resize(800, 600, { fit: "cover" }).webp({ quality: 72 }).toFile(path.join(L, "vutru/pho-360.webp")).then((i) => console.log("vutru/pho-360.webp", i.size));
})().catch((e) => { console.error(e); process.exit(1); });
