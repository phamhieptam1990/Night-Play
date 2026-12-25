/* Kiểm 8 trang Trại Tôm trên Chrome thật. Chỉ in lỗi.
   Chạy: node scripts/tomgiong/3d/server.js <cổng>  rồi
         NODE_PATH=<thư mục có puppeteer-core> node scripts/tomgiong/check.js [http://localhost:8793] [--trang=chu,tom-giong,…,mau] [--anh=<thư mục>]
   --trang chia việc thành nhóm nhỏ chạy riêng ("chu" là trang chủ, "mau" là lượt kiểm chọn màu); bỏ trống là kiểm tất cả.
   Chạy ở chế độ giảm chuyển động: KHÔNG kiểm cảnh 3D (có scripts/tomgiong/3d/check.js riêng). */
"use strict";
const fs = require("fs"), path = require("path");
const pp = require("puppeteer-core");
const { TRONG, contrast } = require("./check-trang.js");
const M = require("./check-mau.js");
const thuTn = require("./check-tn.js");

const args = process.argv.slice(2);
const GOC = args.find(a => a.startsWith("http")) || "http://localhost:8793";
const NHOM = (args.find(a => a.startsWith("--trang=")) || "").slice(8).split(",").filter(Boolean);
const ANH = (args.find(a => a.startsWith("--anh=")) || "").slice(6);
const G = "/tomgionghuyhoang/";
const TRANG = ["", "tom-giong", "cham-soc", "van-chuyen", "lam-ao", "benh", "tai-lieu", "lien-he", "tinh-nhanh"];
const CO = [[375, 553], [390, 844], [844, 390], [820, 1180], [1180, 820], [1440, 900], [375, 553, 1], [820, 1180, 1]];
const loi = [], link = new Map();
const bao = (ai, s) => loi.push(ai + ": " + s);
const nghi = ms => new Promise(r => setTimeout(r, ms));

async function mo(p, url, w, h, to) {
  await p.setViewport({ width: w, height: h, hasTouch: true });
  await p.goto(url, { waitUntil: "load", timeout: 20000 });
  if (to) await p.addStyleTag({ content: "html{font-size:130%}" });
  await p.evaluate(async () => { await document.fonts.ready; window.dispatchEvent(new Event("resize")); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
}

/* server thử chỉ phục vụ landing/; phông ở shared/ (gốc kho) như khi build */
async function phong(p) {
  await p.setRequestInterception(true);
  p.on("request", r => {
    const u = new URL(r.url()).pathname, f = path.join(__dirname, "..", "..", u);
    if (u.startsWith("/shared/fonts/") && fs.existsSync(f)) r.respond({ status: 200, contentType: "font/woff2", body: fs.readFileSync(f) });
    else r.continue();
  });
}

/* tấm trượt (thanh đáy) hoặc bảng thả (thanh đầu): mở bằng bàn phím và chạm, đóng bằng Esc, bấm nền */
async function thuMenu(p, ai, slug) {
  const day = await p.evaluate(() => !!document.querySelector(".day").offsetWidth);
  const moRa = () => p.evaluate(d => (d ? document.getElementById("tam").open : document.querySelector(".kt").open), day);
  const nutMo = day ? "[data-mo-tam]" : ".kt > summary";
  const thu = async (ten, lam, muon) => { await lam(); await nghi(30); if ((await moRa()) !== muon) bao(ai, "menu Kỹ thuật: " + ten); };
  await thu("không mở bằng phím Enter", async () => { await p.focus(nutMo); await p.keyboard.press("Enter"); }, true);
  const m = await p.evaluate(d => { const g = document.querySelector(d ? "#tam" : ".bang-kt"), a = [...g.querySelectorAll("li a")]; return { n: a.length, hinh: g.querySelectorAll(".nho").length, thap: a.filter(e => e.getBoundingClientRect().height < 43.5).length, tran: g.getBoundingClientRect().right > innerWidth + 1 || g.getBoundingClientRect().left < -1 }; }, day);
  if (m.n !== 6 || m.hinh !== 6 || m.thap || m.tran) bao(ai, "menu Kỹ thuật lỗi " + JSON.stringify(m));
  await thu("không đóng bằng Esc", () => p.keyboard.press("Escape"), false);
  await thu("không mở khi chạm", () => p.tap(nutMo), true);
  await thu("không đóng khi bấm nền", () => (day ? p.mouse.click(8, 8) : p.mouse.click(8, 400)), false);
  /* mục đang xem: đúng một mục sáng */
  const dang = await p.evaluate(d => [...document.querySelectorAll(d ? ".day a[aria-current]" : ".dau nav > ul > li > a[aria-current], .kt.dang > summary")].map(e => e.textContent.trim()), day);
  const muon = slug === "" ? "Trang chủ" : slug === "tinh-nhanh" ? "Tính nhanh" : slug === "lien-he" ? "Liên hệ" : "Kỹ thuật";
  if (dang.length !== 1 || dang[0] !== muon) bao(ai, "mục đang xem sai: " + JSON.stringify(dang));
}

/* phim trang chủ: ở mỗi chặng, chữ và nút không bị thanh đáy che */
async function thuPhim(p, ai) {
  const ra = await p.evaluate(() => {
    const loi = [], day = document.querySelector(".day");
    if (!day.offsetWidth) return loi;
    const tren = document.querySelector(".day a.goi").getBoundingClientRect().top;
    [...document.querySelectorAll(".chang")].forEach((c, i) => {
      scrollTo(0, c.getBoundingClientRect().top + scrollY);
      for (const e of c.querySelectorAll("h1, h2, p, a")) {
        const r = e.getBoundingClientRect();
        if (r.height && r.bottom > tren + 1) { loi.push("phim chặng " + i + " bị thanh đáy che: " + e.textContent.trim().slice(0, 30)); break; }
      }
    });
    scrollTo(0, 0);
    return loi;
  });
  ra.forEach(s => bao(ai, s));
}

/* mỗi công cụ: đổi ô số / lựa chọn thì kết quả phải đổi; nhập sai phải báo lỗi và ẩn nút Zalo */
async function thuTinh(p, ai, slug) {
  const r = await p.evaluate(slug => {
    const ra = [];
    const ds = [...document.querySelectorAll("[data-tinh]")];
    const can = 1;
    if (ds.length !== can) ra.push("cần " + can + " công cụ, có " + ds.length);
    for (const g of ds) {
      const ten = g.dataset.tinh, kq = () => g.querySelector(".kq").textContent + "|" + g.querySelector(".kem").textContent;
      const o = g.querySelector(".o-so, .tn-go");
      if (!o) { ra.push(ten + " không dựng được"); continue; }
      const cu = kq(), v = o.value;
      const dat = x => { o.value = x; o.dispatchEvent(new Event("input", { bubbles: true })); };
      dat(ten === "thuan-man" ? "18" : "200000");
      if (kq() === cu) ra.push(ten + " đổi số mà kết quả không đổi: " + cu);
      dat("abc");
      const gui = g.querySelector(".gui");
      if (!g.querySelector("form").classList.contains("co-loi") && !g.classList.contains("co-loi")) ra.push(ten + " nhập chữ không báo lỗi");
      if (gui && !gui.hidden) ra.push(ten + " lỗi mà vẫn hiện nút Zalo");
      dat(v);
    }
    return ra;
  }, slug);
  r.forEach(s => bao(ai, s));
}

async function mot(br, slug) {
  const p = await br.newPage();
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  let ai = "";
  await phong(p);
  p.on("console", m => { if (["error", "warning"].includes(m.type())) bao(ai, "console: " + m.text().slice(0, 160)); });
  p.on("pageerror", e => bao(ai, "lỗi JS: " + e.message));
  p.on("requestfailed", r => { if (r.failure().errorText !== "net::ERR_ABORTED") bao(ai, "tải hỏng: " + r.url()); });   /* bỏ qua ảnh bị đổi src giữa chừng */
  p.on("response", r => { if (r.status() >= 400) bao(ai, r.status() + " " + r.url()); });
  for (const [w, h, to] of CO) {
    ai = (slug || "chu") + " " + w + "x" + h + (to ? " chữ130%" : "");
    await mo(p, GOC + G + (slug ? slug + "/" : ""), w, h, to);
    const tabs = slug === "tinh-nhanh" ? ["so-bao", "so-con", "voi", "thuan-man", "thuc-an"] : [null];
    for (const tab of tabs) {
      if (tab) await p.evaluate(t => document.getElementById("tab-" + t).click(), tab);
      const ten = ai + (tab ? " #" + tab : "");
      (await p.evaluate(TRONG)).forEach(s => bao(ten, s));
      if (w === 390 || w === 1440 || (w === 375 && to)) (await contrast(p)).forEach(s => bao(ten, "tương phản " + s));
      /* bố cục không đổi theo màu: chỉ đo thêm tương phản của ba bộ còn lại ở 390 và 1440 */
      if (w === 390 || w === 1440) {
        for (const id of M.BO.slice(1)) { await M.doiMau(p, id); (await contrast(p)).forEach(s => bao(ten + " [" + id + "]", "tương phản " + s)); }
        await M.doiMau(p, M.BO[0]);
      }
    }
    await thuMenu(p, ai, slug);
    if (!slug) await thuPhim(p, ai);
    if (w === 390 && ["", "van-chuyen"].includes(slug)) await thuTinh(p, ai, slug);
    if (w === 390) (await p.evaluate(() => [...document.querySelectorAll("a[href]")].map(a => a.getAttribute("href")))).forEach(u => { if (/^[/#]/.test(u)) link.set(u[0] === "#" ? G + (slug ? slug + "/" : "") + u : u, ai); });
  }
  if (slug === "tinh-nhanh") await thuTn(p, GOC + G + "tinh-nhanh/", bao);
  await p.close();
}

(async () => {
  const bd = Date.now(), hang = TRANG.filter(s => !NHOM.length || NHOM.includes(s || "chu"));
  M.doMaCung(bao);
  if (!NHOM.length || NHOM.includes("mau")) hang.unshift(null);   /* lượt kiểm chọn màu */
  const soTrang = hang.filter(s => s !== null).length;
  const tho = async () => {
    const br = await pp.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", protocolTimeout: 600000, timeout: 120000 });
    try { while (hang.length) { const s = hang.shift(); await (s === null ? M.thuMau(br, GOC, bao, phong) : mot(br, s)).catch(e => bao(s === null ? "màu" : s || "chu", "hỏng khi kiểm: " + e.message)); } }
    finally { await br.close(); }
  };
  await Promise.all(Array.from({ length: Math.min(3, hang.length) }, tho));
  const tai = new Map();
  for (const [u, ai] of link) {
    const [duong, neo] = u.split("#");
    if (!tai.has(duong)) { const r = await fetch(GOC + duong); tai.set(duong, r.ok ? await r.text() : null); }
    const html = tai.get(duong);
    if (html === null) bao(ai, "liên kết 404: " + u);
    else if (neo && !html.includes('id="' + neo + '"')) bao(ai, "neo không có: " + u);
  }
  const gop = new Map();
  for (const s of loi) { const i = s.indexOf(": "), k = s.slice(i + 2); gop.set(k, [...(gop.get(k) || []), s.slice(0, i)]); }
  for (const [k, ds] of gop) console.log("✗ " + k + "  [" + ds.slice(0, 4).join("; ") + (ds.length > 4 ? "; +" + (ds.length - 4) : "") + "]");
  console.log((loi.length ? "✗ " + gop.size + " loại lỗi" : "✓ tất cả đạt") + " (" + soTrang + " trang × " + CO.length + " cỡ, " + link.size + " liên kết, " + Math.round((Date.now() - bd) / 1000) + " giây)");
  process.exit(loi.length ? 1 : 0);
})();
