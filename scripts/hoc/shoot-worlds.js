/* Dựng 3 ảnh "thế giới" Học Vui cho trang /hoc/ từ ĐÚNG file hình của app (không vẽ mới): cảnh Khu Vườn g3 + cây trồng + vật nuôi (shared/art/garden),
   Vườn Thú = chuồng + thú + trứng (learn/vuon-thu/art + shared/art/learn/icons), Khu Chợ = nền chợ + sạp + khách + đài phun (learn/khu-cho/art).
   Vì app mới mở thì vườn trống, chuồng khoá, sạp khoá nên chụp thẳng màn app không nhìn ra thế giới là gì.
   Cần máy chủ tĩnh ở gốc repo: `python3 -m http.server 3412`. Chạy: NODE_PATH=<puppeteer-core> node scripts/hoc/shoot-worlds.js
   -> landing/lp/img/hoc/{vuon,vuon-thu,khu-cho}.webp (390x600 chụp ở DPR2, nét; chủ thể nằm ở ~45% phía trên vì thẻ có lớp phủ tối ở dưới). */
const path = require("path"), puppeteer = require("puppeteer-core");
const B = process.env.BASE || "http://localhost:3412", OUT = path.join(__dirname, "../../landing/lp/img/hoc"), G = B + "/shared/art/garden/", I = B + "/shared/art/learn/icons/", K = B + "/learn/khu-cho/art/", V = B + "/learn/vuon-thu/art/";
const im = (src, x, y, w, extra = "") => `<img src="${src}" style="position:absolute;left:${x - w / 2}px;top:${y - w / 2}px;width:${w}px;filter:drop-shadow(0 4px 4px rgba(0,0,0,.25));${extra}">`;
const wrap = (inner, bg = "") => `<body style="margin:0"><div style="position:relative;width:390px;height:600px;overflow:hidden;${bg}">${inner}</div>`;
/* cảnh Khu Vườn: cửa sổ 390px lấy từ x=120 của cảnh 1100x675 (tọa độ dưới đây là tọa độ trong cảnh, đã trừ 120) */
const garden = () => {
  const c = ["tomato", "corn", "sunflower", "carrot", "pumpkin", "strawberry", "cabbage"].map((k) => G + "crop_" + k + "_s3.svg"), at = (i, x, y, w = 62) => im(c[i % c.length], x - 60, y, w);
  const plots = [[225, 128], [290, 118], [345, 148], [262, 172], [318, 182], [195, 290], [200, 355], [196, 420]];
  const an = [["chicken", 120, 180, 62], ["sheep", 205, 268, 76], ["duck", 345, 262, 44], ["cow", 95, 255, 84], ["rabbit", 168, 215, 44]];
  return wrap(`<img src="${G}scene/g3/scene-01-toan-canh-na.svg" style="position:absolute;left:-60px;top:0;width:1108px;height:680px">` + plots.map((p, i) => at(i, p[0], p[1] - 14)).join("") + an.map((a) => im(G + "animal_" + a[0] + ".svg", a[1], a[2], a[3])).join(""));
};
/* Vườn Thú: bãi cỏ + 2 chuồng, mỗi chuồng một thú + trứng, cây */
const zoo = () => wrap(`<img src="${K}tree.svg" style="position:absolute;right:-18px;top:-10px;width:110px">`
  + `<img src="${V}chuong-1-sau.svg" style="position:absolute;left:-20px;top:40px;width:230px"><img src="${V}chuong-3-sau.svg" style="position:absolute;left:170px;top:140px;width:230px">`
  + im(I + "lion.svg", 95, 118, 90) + `<img src="${V}chuong-1-truoc.svg" style="position:absolute;left:-20px;top:40px;width:230px">`
  + im(I + "pig.svg", 285, 215, 86) + `<img src="${V}chuong-3-truoc.svg" style="position:absolute;left:170px;top:140px;width:230px">`
  + im(I + "egg.svg", 50, 225, 66) + im(I + "egg.svg", 112, 250, 54) + im(I + "rabbit.svg", 245, 50, 66) + im(I + "duck.svg", 340, 80, 58) + im(I + "bear.svg", 160, 262, 56),
  "background:linear-gradient(180deg,#9fe3a0,#5cc46a 55%,#3da656)");
/* Khu Chợ: nền chợ + 3 sạp có mái + khách ghé quán + đài phun */
const market = () => {
  const stall = (n, x, y, w) => `<img src="${K}stall-back-${n}.svg" style="position:absolute;left:${x}px;top:${y}px;width:${w}px"><img src="${K}stall-front-${n}.svg" style="position:absolute;left:${x}px;top:${y + w * .42}px;width:${w}px">`;
  return wrap(`<img src="${K}bg-p.svg" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`
    + stall(1, -8, 28, 190) + stall(3, 208, 28, 190)
    + im(K + "khach-us-vui.svg", 70, 215, 100) + im(K + "khach-jp-vui.svg", 195, 225, 100) + im(K + "khach-fr-vui.svg", 318, 215, 96)
    + `<img src="${K}tree.svg" style="position:absolute;right:-10px;top:-20px;width:100px"><img src="${K}fountain.svg" style="position:absolute;left:110px;top:330px;width:190px">`);
};
(async () => {
  const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  for (const [id, html] of [["vuon", garden()], ["vuon-thu", zoo()], ["khu-cho", market()]]) {
    const p = await b.newPage(); await p.setViewport({ width: 390, height: 600, deviceScaleFactor: 2 });
    await p.setContent(html, { waitUntil: "networkidle0" }); await new Promise((r) => setTimeout(r, 1200));
    await p.screenshot({ path: path.join(OUT, id + ".webp"), type: "webp", quality: +(process.env.Q || 70) }); await p.close();
  }
  await b.close();
})();
