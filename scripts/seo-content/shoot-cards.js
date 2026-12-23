#!/usr/bin/env node
/* Chụp ảnh thẻ cho hub "Tìm hiểu" (/bai-viet/, /en/learn/): MỖI thẻ một ảnh riêng, sáng, chụp thật từ app đúng ngữ cảnh -> landing/lp/img/learn/<key>.webp (640x400, <=40 KB).
   Chạy: NODE_PATH=<puppeteer-core+sharp> node scripts/seo-content/shoot-cards.js [key,key,...]   (BASE=http://localhost:3411 landing, APP=http://localhost:3000 cho /learn/).
   Khoá = slug bài, hoặc "<mục>-<trang>" (vd titanic-cau-thang-lon, rubik-cong-thuc-oll, hoc-toan). images.js/hub.js tự dùng ảnh nào có sẵn. */
"use strict";
const pp = require("puppeteer-core"), sharp = require("sharp"), fs = require("fs"), path = require("path");
const BASE = process.env.BASE || "http://localhost:3411", APP = process.env.APP || "http://localhost:3000";
const L = path.join(__dirname, "../../landing"), OUT = path.join(L, "lp/img/learn"), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const GL = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--mute-audio"];
const clickText = (pg, t) => pg.evaluate((t) => { const e = [...document.querySelectorAll("button,a,div,li,span")].filter((x) => x.children.length < 6 && x.textContent.trim().startsWith(t)).sort((a, b) => a.textContent.length - b.textContent.length)[0]; if (e) { e.click(); return true; } return false; }, t);
const RB = async (pg, fn) => { await pg.goto(BASE + "/rubik/", { waitUntil: "networkidle0" }); await sleep(1800); await fn(pg); };
const tab = async (pg, t) => { await pg.click("#rb-tab-" + t); await sleep(900); };
const moves = (pg, s) => pg.evaluate((s) => window.RB.notation.parse(s).forEach((m) => window.RB.anim.move(m, { source: "user", speed: 8 })), s);
const parent = async (pg) => { const sum = await pg.$eval("#sum", (e) => e.textContent); const v = Function('"use strict";return (' + sum.replace(/[×x]/g, "*").replace(/[=?]/g, "") + ")")(); await pg.type("#gi", String(v)); await pg.click("#gb"); await sleep(2500); };
const algOpen = async (pg, head) => { await tab(pg, "hoc"); await clickText(pg, "Thư viện công thức"); await sleep(1200); await clickText(pg, head + " ·"); await sleep(900); await pg.evaluate((h) => { const s = [...document.querySelectorAll(".rb-al-sec")].find((x) => x.textContent.trim().startsWith(h)); const b = s && s.querySelector(".rb-al-main"); if (b) b.click(); }, head); await sleep(2500); };
/* kind: app (chụp trang), copy (dùng ảnh có sẵn đã chụp thật, cắt 640x400). Mặc định 960x600, DPR2. */
const C = [
  /* Rubik */
  { k: "rubik-bit-mat-rubik", rb: async (pg) => { await tab(pg, "hoc"); await clickText(pg, "Bịt mắt"); await sleep(2000); } },
  { k: "rubik-cach-giai-tung-lop", rb: async (pg) => { await tab(pg, "hoc"); await clickText(pg, "Khoá học cơ bản"); await sleep(1500); } },
  { k: "rubik-cong-thuc-oll", rb: (pg) => algOpen(pg, "OLL") },
  { k: "rubik-cong-thuc-pll", rb: (pg) => algOpen(pg, "PLL") },
  { k: "rubik-ky-hieu-rubik", rb: async (pg) => { await tab(pg, "choi"); await moves(pg, "R U R' U' F"); await sleep(1500); await pg.click("#rb-b-keys"); await sleep(1000); } },
  { k: "khoi-rubik-3x3-co-bao-nhieu-cach-xep-so-than", rb: async (pg) => { await tab(pg, "choi"); await pg.click("#rb-b-scramble"); await sleep(3500); } },
  /* Học Vui (app /learn/ trên APP) */
  { k: "hoc-phu-huynh", url: APP + "/learn/parent/index.html?lang=vi", wait: 2500, pre: parent },
  { k: "hoc-toan", url: APP + "/learn/lop/index.html?grade=1&subj=toan&lang=vi", wait: 3500 },
  { k: "hoc-tieng-viet", url: APP + "/learn/lop/index.html?grade=1&subj=tviet&lang=vi", wait: 3500 },
  { k: "hoc-tieng-anh", url: APP + "/learn/lop/index.html?grade=3&subj=tanh&lang=vi", wait: 3500 },
  { k: "be-lop-1-hoc-toan-gi-chuong-trinh-gdpt-2018", url: APP + "/learn/lop/chu-de.html?grade=1&subj=toan&topic=g1_add_sub&lang=vi", wait: 3000 },
  { k: "cho-be-hoc-tieng-anh-lop-1-5-tai-nha-khong-can-gia-su", url: APP + "/learn/lop/index.html?grade=2&subj=tanh&lang=vi", wait: 3500 },
  { k: "hen-gio-hoc-cho-be-bao-lau-la-du", url: APP + "/learn/parent/index.html?lang=vi", wait: 2500, pre: async (pg) => { await parent(pg); await pg.evaluate(() => { const e = [...document.querySelectorAll("h2,h3,button,label,div")].find((x) => /60 phút|giờ chơi|thời gian học/i.test(x.textContent) && x.children.length < 8); if (e) e.scrollIntoView({ block: "center" }); }); await sleep(800); } },
  /* Ngoại Ngữ */
  { k: "website-hoc-tieng-anh-mien-phi", url: BASE + "/ngoaingu/", wait: 2500 },
  { k: "tu-vung-jlpt-topik-theo-cap", url: BASE + "/ngoaingu/tu-vung/", wait: 2500, pre: async (pg) => { await clickText(pg, "日本語"); await sleep(800); await pg.evaluate(() => { const e = document.querySelector("[class*=stat], .vt-stats, main"); if (e) e.scrollIntoView(); }); await sleep(500); } },
  { k: "hoc-tieng-han-online-mien-phi", url: BASE + "/ngoaingu/", wait: 2500, pre: async (pg) => { await clickText(pg, "한국어"); await sleep(1500); } },
  { k: "luyen-nghe-tieng-anh-online", url: BASE + "/ngoaingu/luyen-nghe/", wait: 2500 },
  { k: "luyen-noi-ngoai-ngu-voi-giao-vien-ai", url: BASE + "/ngoaingu/tinh-huong/", wait: 2500 },
  { k: "luyen-phat-am-tieng-anh", url: BASE + "/ngoaingu/cong-cu/", wait: 2500 },
  { k: "hoc-tieng-nhat-mien-phi-cho-nguoi-moi", url: BASE + "/ngoaingu/lo-trinh/", wait: 2500, pre: async (pg) => { await pg.evaluate(() => scrollTo(0, 0)); await sleep(500); } },
  /* Titanic: 3D thật (chậm, swiftshader) hoặc ảnh có sẵn */
  { k: "titanic-cau-thang-lon", gl: true, url: BASE + "/titanic/?walkdbg=grand-staircase&refshot=1", wait: 35000 },
  { k: "vi-sao-titanic-chim-du-khong-the-chim", gl: true, url: BASE + "/titanic/?walkdbg=dining-saloon&refshot=1", wait: 35000 },
  { k: "titanic-boi-canh-lich-su", copy: "lp/img/titanic/boi-canh.webp" },
  { k: "titanic-chuyen-di-dau-tien", copy: "lp/img/titanic/ngay.webp" },
  { k: "titanic-dem-dinh-menh", copy: "lp/img/titanic/dem.webp" },
  { k: "titanic-xac-tau", copy: "lp/img/titanic/xac-tau.webp", bright: 2.6 },
  { k: "tau-titanic-chim-nhu-the-nao-dong-thoi-gian", copy: "lp/img/titanic/chuyen-di.webp" },
  { k: "tau-carpathia-cuu-705-nguoi-titanic", copy: "lp/img/titanic/carpathia.webp" },
  { k: "xac-tau-titanic-hom-nay-o-do-sau-3800-m", copy: "lp/img/titanic/xac-tau.webp", bright: 3, crop: 0.62 },
  /* Vũ Trụ: bài viết dùng ảnh chụp thật có sẵn */
  { k: "he-mat-troi-co-bao-nhieu-hanh-tinh", copy: "lp/img/home/vt-sao-tho.webp" },
  { k: "hanh-tinh-lun-la-gi-sao-diem-vuong", copy: "lp/img/vutru/pho-360.webp" },
  { k: "nhat-thuc-toan-phan-2-8-2027-co-thay-o-viet-nam-khong", copy: "lp/img/vutru/hien-tuong.webp" },
  { k: "sao-hoa-trong-nhu-the-nao", copy: "lp/img/vutru/dat-chan-sao-hoa.webp" },
  { k: "cuc-quang-la-gi-vi-sao-viet-nam-khong-thay", copy: "lp/img/home/vt-cuc-quang.webp" },
  { k: "game-ngan-khong-quang-cao-cho-be", copy: "lp/img/articles/popplay.webp" },
];
async function enc(buf, file, o) {
  let img = sharp(buf);
  if (o.crop) { const m = await img.metadata(), w = Math.round(m.width * o.crop), h = Math.round(m.height * o.crop); img = sharp(await img.extract({ left: Math.round((m.width - w) / 2), top: Math.round((m.height - h) / 2), width: w, height: h }).toBuffer()); }
  img = img.resize(640, 400, { fit: "cover" }); if (o.bright) img = img.modulate({ brightness: o.bright }).gamma(1.6);
  let q = 78, b; do { b = await img.clone().webp({ quality: q }).toBuffer(); q -= 6; } while (b.length > 40 * 1024 && q > 20);
  fs.writeFileSync(file, b); console.log(path.basename(file), b.length);
}
(async () => {
  const only = (process.argv[2] || "").split(",").filter(Boolean), list = C.filter((c) => !only.length || only.includes(c.k));
  fs.mkdirSync(OUT, { recursive: true });
  const br = await pp.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: GL });
  for (const c of list) {
    const file = path.join(OUT, c.k + ".webp");
    try {
      if (c.copy) { await enc(fs.readFileSync(path.join(L, c.copy)), file, c); continue; }
      const pg = await br.newPage(); await pg.setViewport({ width: 960, height: 600, deviceScaleFactor: c.gl ? 1 : 2 });
      await pg.evaluateOnNewDocument(() => { try { localStorage.setItem("theme", "light"); localStorage.setItem("rb-coach", "1"); localStorage.setItem("tt-set", JSON.stringify({ theme: "light", fs: 1, lang: "vi", tod: "day", sound: false })); localStorage.setItem("tt-voyage-seen", "1"); } catch (e) { /* bỏ qua */ } });
      if (c.rb) await RB(pg, c.rb); else { await pg.goto(c.url, { waitUntil: c.gl ? "load" : "networkidle2", timeout: 40000 }).catch(() => {}); await sleep(c.wait || 2500); if (c.pre) await c.pre(pg); await pg.evaluate(() => { if (!window.__keepScroll) scrollTo(0, scrollY); }); }
      await enc(await pg.screenshot({ type: "png" }), file, c); await pg.close();
    } catch (e) { console.log("LỖI", c.k, e.message); }
  }
  await br.close();
})();
