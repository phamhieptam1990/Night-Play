/* Phần kiểm bộ màu của check.js (PLAN §14): mã màu cứng, chớp màu, chỉ tải ảnh của bộ đang dùng, chọn/giữ lựa chọn. */
"use strict";
const fs = require("fs"), path = require("path");
const BO = ["duong", "ngoc", "la", "dem"];
const G = "/tomgionghuyhoang/";
const root = path.join(__dirname, "..", "..", "landing", "tomgionghuyhoang");
const nghi = ms => new Promise(r => setTimeout(r, ms));
const MA = /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|hwb|oklch|oklab)\(|(?<![-\w])(white|black)(?![-\w(])/;

/* css (trừ mau.css) và hình SVG trong trang không được ghi mã màu; mặt nạ (mask) chỉ là độ trong nên bỏ qua */
function doMaCung(bao) {
  for (const f of fs.readdirSync(path.join(root, "css"))) {
    if (!f.endsWith(".css") || f === "mau.css") continue;
    const chu = fs.readFileSync(path.join(root, "css", f), "utf8").replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " "));
    chu.split("\n").forEach((dong, i) => {
      /* pha với đen để làm tối một màu của bộ thì được */
      const con = dong.replace(/(var\(--[\w-]+\)\s+\d+%,\s*)black\)/g, "$1)").replace(/(-webkit-)?mask(-image)?\s*:[^;}]*[;}]?|--mo-\w+\s*:[^;}]*[;}]?/g, "");
      const m = MA.exec(con);
      if (m) bao("css/" + f + ":" + (i + 1), "mã màu cứng " + m[0]);
    });
  }
  for (const d of ["", "tom-giong", "cham-soc", "van-chuyen", "lam-ao", "benh", "tai-lieu", "lien-he", "tinh-nhanh"]) {
    const html = fs.readFileSync(path.join(root, d, "index.html"), "utf8");
    const m = html.match(/(fill|stroke|stop-color|color)="(#[0-9a-fA-F]{3,8}|rgba?\([^"]*)"|style="[^"]*#[0-9a-fA-F]{3,8}/);
    if (m) bao((d || "chu") + "/index.html", "mã màu cứng " + m[0]);
    if (!(html.indexOf("tom-mau") > 0 && html.indexOf("tom-mau") < html.indexOf('rel="stylesheet"'))) bao(d || "chu", "script đặt data-mau phải đứng trước CSS");
  }
}

/* đổi bộ màu trên trang đang mở (cho đo tương phản) */
const doiMau = async (p, id) => { await p.evaluate(m => window.TomMau.dat(m), id); await nghi(220); };

/* chữ trong bảng Kỹ thuật, tấm trượt, bảng chọn màu: nền đậm (không trắng/ngà), tương phản ≥ 4.5 kể cả khi nền lót phía sau là trắng */
const TUONG_PHAN_BANG = may => {
  const rgba = s => { const m = /color\(srgb ([^)]+)\)|rgba?\(([^)]+)\)/.exec(s), c = (m[1] || m[2]).split(/[ ,/]+/).filter(Boolean).map(Number), k = m[1] ? 255 : 1; return [c[0] * k, c[1] * k, c[2] * k, c.length > 3 ? c[3] : 1]; };
  const sang = c => [0, 1, 2].reduce((t, i) => { const v = c[i] / 255; return t + [.2126, .7152, .0722][i] * (v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); }, 0);
  const loi = [];
  for (const g of document.querySelectorAll(may ? ".bang-kt, .bm-dau .bm-bang" : ".tam, .bm-noi .bm-bang")) {
    const n = rgba(getComputedStyle(g).backgroundColor), nen = [0, 1, 2].map(i => n[i] * n[3] + 255 * (1 - n[3])), ten = g.className;
    if (sang(nen) > .1) loi.push(ten + ": nền không đậm " + getComputedStyle(g).backgroundColor);
    for (const e of g.querySelectorAll("b, small, h2, legend, .bm-muc > span, button")) {
      const k = (sang(rgba(getComputedStyle(e).color)) + .05) / (sang(nen) + .05);
      if (k < 4.5) loi.push(ten + ": tương phản " + k.toFixed(2) + " " + e.textContent.trim().slice(0, 20));
    }
  }
  return [...new Set(loi)];
};

/* mục menu đang xem (và khi rê chuột, bảng đang mở) không được có nền, ở cả 4 bộ */
async function thuNenMuc(p, GOC, bao) {
  const MUC = ".dau nav > ul > li > a, .kt > summary, .bang-kt li a, .tam li a, .day a:not(.goi)";
  const do_ = ai => p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.matches("[aria-current], .dang > summary, :hover, [open] > summary"))
    .filter(e => { const k = getComputedStyle(e); return k.backgroundColor !== "rgba(0, 0, 0, 0)" || k.backgroundImage !== "none"; }).map(e => e.textContent.trim()), MUC)
    .then(ds => ds.forEach(t => bao(ai, "mục menu có nền: " + t)));
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await p.setViewport({ width: w, height: h });
    for (const slug of ["", "tom-giong", "tinh-nhanh"]) {
      await p.goto(GOC + G + slug + "/", { waitUntil: "load" });
      for (const id of BO) {
        await doiMau(p, id);
        const ai = "menu " + w + " /" + slug + " [" + id + "]";
        await do_(ai);
        (await p.evaluate(TUONG_PHAN_BANG, w > 1000)).forEach(s => bao(ai, s));
        if (w > 1000) {
          await p.hover(".dau nav > ul > li:first-child > a"); await nghi(30); await do_(ai);
          await p.click(".kt > summary"); await nghi(30); await do_(ai); await p.click(".kt > summary");
        }
      }
    }
  }
  await p.setViewport({ width: 390, height: 844, hasTouch: true });
}

/* điện thoại: mạng xã hội (chân trang, Liên hệ) và màu trang không rớt dòng, không tràn */
async function thuChan(p, GOC, bao) {
  for (const [w, to] of [[320], [357], [375], [390], [430], [320, 1], [357, 1], [390, 1]]) {
    await p.setViewport({ width: w, height: 780, hasTouch: true });
    for (const slug of ["", "lien-he"]) {
      await p.goto(GOC + G + (slug ? slug + "/" : ""), { waitUntil: "load" });
      if (to) await p.addStyleTag({ content: "html{font-size:130%}" });
      const loi = await p.evaluate(async () => {
        await document.fonts.ready;
        const loi = [], mot = (ds, ten) => {
          if (!ds.length) return;
          const g = ds.map(e => { const r = e.getBoundingClientRect(); return { y: r.top + r.height / 2, l: r.left, r: r.right }; });
          if (g.some(x => Math.abs(x.y - g[0].y) > 3)) loi.push(ten + " rớt dòng");
          if (g.some(x => x.l < -1 || x.r > innerWidth + 13)) loi.push(ten + " tràn mép");
        };
        if (location.pathname.includes("lien-he")) { const m = [...document.querySelectorAll(".lh-mo .mang a")]; if (m.length !== 3) loi.push("thiếu liên kết mạng xã hội"); mot(m, "hàng mạng xã hội"); }
        const x = [...document.querySelectorAll(".cuoi-mxh a[aria-label]")];
        if (x.length !== 3) loi.push("chân trang thiếu 3 mạng xã hội"); mot(x, "mạng xã hội ở chân trang");
        if (x.some(e => e.getBoundingClientRect().width < 43.5 || e.getBoundingClientRect().height < 43.5)) loi.push("vùng chạm mạng xã hội < 44px");
        for (let i = 0; i < 3; i++) { scrollTo({ top: 1e6, behavior: "instant" }); await new Promise(r => setTimeout(r, 150)); } // trang còn cao thêm sau lần cuộn đầu
        const day = document.querySelector(".day a.goi"), hang = document.querySelector(".bm-cuoi");
        if (day.offsetWidth && Math.min(day.getBoundingClientRect().top, document.querySelector(".day").getBoundingClientRect().top) - hang.getBoundingClientRect().bottom < 23) loi.push("hàng Màu trang sát thanh đáy");
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) loi.push("tràn ngang");
        if (document.querySelector(".mang a:not([aria-label])")) loi.push("liên kết mạng xã hội thiếu aria-label");
        return loi;
      });
      loi.forEach(s => bao("chân " + w + (to ? " chữ130%" : "") + " /" + slug, s));
    }
  }
  await p.setViewport({ width: 390, height: 844, hasTouch: true });
}

/* mỗi trang: mở sẵn với từng bộ (không chớp, đúng ảnh), rồi chọn bằng giao diện và sang trang khác */
async function thuMau(br, GOC, bao, phong) {
  const ctx = await br.createBrowserContext(), p = await ctx.newPage();
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await phong(p);
  const anh = [];
  p.on("request", r => { if (r.resourceType() === "image") anh.push(new URL(r.url()).pathname); });
  p.on("pageerror", e => bao("màu", "lỗi JS: " + e.message));
  p.on("response", r => { if (r.status() >= 400) bao("màu", r.status() + " " + r.url()); });
  await p.setViewport({ width: 390, height: 844, hasTouch: true });
  await p.goto(GOC + G, { waitUntil: "load" });
  /* ghi lại màu ngay khi <body> vừa có: chưa đúng là chớp màu */
  await p.evaluateOnNewDocument(() => {
    new MutationObserver((_, o) => { if (document.body) { window.__dau = [document.documentElement.dataset.mau, getComputedStyle(document.body).backgroundColor]; o.disconnect(); } })
      .observe(document, { childList: true, subtree: true });
  });
  const trang = () => p.evaluate(() => ({ mau: document.documentElement.dataset.mau, dau: window.__dau, nen: getComputedStyle(document.body).backgroundColor,
    chon: [...document.querySelectorAll(".bm input:checked")].map(i => i.value), meta: document.querySelector('meta[name="theme-color"]').content,
    sau: getComputedStyle(document.documentElement).getPropertyValue("--sau").trim(), attr: { ...document.documentElement.dataset } }));
  const dung = (ai, t, id) => {
    if (t.mau !== id) bao(ai, "data-mau là " + t.mau + ", cần " + id);
    if (!t.dau || t.dau[0] !== id || (t.dau[1] !== t.nen && t.dau[1] !== "rgba(0, 0, 0, 0)")) bao(ai, "chớp màu: lúc đầu " + JSON.stringify(t.dau) + ", sau " + t.nen);
    if (t.chon.length < 3 || t.chon.some(c => c !== id)) bao(ai, "bảng chọn đánh dấu sai " + t.chon);
    if (t.meta !== t.sau) bao(ai, "theme-color " + t.meta + " khác --sau " + t.sau);
  };
  const nen = new Set();
  for (const id of BO) for (const slug of ["", "tom-giong"]) {
    const ai = "màu " + id + " /" + slug;
    await p.evaluate(m => localStorage.setItem("tom-mau", m), id);
    anh.length = 0;
    await p.goto(GOC + G + (slug ? slug + "/" : ""), { waitUntil: "load" });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 15)); } });
    await nghi(250);
    const t = await trang();
    dung(ai, t, id);
    if (!slug) nen.add(t.nen + t.sau);
    for (const u of anh) {
      const m = /\/img\/(?:canh|kit)\/(duong|ngoc|la|dem)\//.exec(u);
      if (m && m[1] !== id) bao(ai, "tải ảnh của bộ khác: " + u);
      if (t.attr.canh.split(" ").includes(id) && /\/img\/canh-\d/.test(u)) bao(ai, "còn tải ảnh phim cũ: " + u);
      if (t.attr.kit.split(" ").includes(id) && /\/img\/kit\/(nen-|dan-bam-thanh)/.test(u)) bao(ai, "còn tải ảnh nước cũ: " + u);
    }
  }
  if (nen.size !== 4) bao("màu", "bốn bộ phải ra bốn nền khác nhau, có " + nen.size);
  await thuNenMuc(p, GOC, bao);
  await thuChan(p, GOC, bao);

  /* chọn bằng giao diện: chạm (điện thoại), bàn phím, chân trang, thanh đầu máy tính */
  await p.evaluate(() => localStorage.setItem("tom-mau", "linh-tinh"));
  await p.goto(GOC + G, { waitUntil: "load" });
  dung("màu giá trị lạ", await trang(), "duong");
  const khung = sel => p.evaluate(s => { const g = document.querySelector(s), r = g.getBoundingClientRect(); return { thap: [...g.querySelectorAll(".bm-muc")].filter(e => e.getBoundingClientRect().height < 43.5).length, tran: r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 }; }, sel);
  const thuMo = async (ai, sel) => { const k = await khung(sel); if (k.thap || k.tran) bao(ai, "bảng chọn màu lỗi " + JSON.stringify(k)); };
  await p.tap(".bm-noi summary");
  await thuMo("màu 390", ".bm-noi .bm-bang");
  await p.tap('.bm-noi input[value="ngoc"]');
  await p.goto(GOC + G + "lien-he/", { waitUntil: "load" });
  dung("màu sang trang khác", await trang(), "ngoc");
  await p.reload({ waitUntil: "load" });
  dung("màu tải lại", await trang(), "ngoc");
  await p.focus(".bm-noi summary"); await p.keyboard.press("Enter"); await nghi(30);
  await p.keyboard.press("Tab"); await p.keyboard.press("ArrowDown");
  const sauPhim = (await trang()).mau;
  if (sauPhim !== "la") bao("màu bàn phím", "mũi tên không đổi màu: " + sauPhim);
  await p.keyboard.press("Escape");
  if (await p.evaluate(() => document.querySelector(".bm-noi").open)) bao("màu bàn phím", "Esc không đóng bảng");
  await (await p.$('.bm-cuoi input[value="dem"]')).click();
  if ((await trang()).mau !== "dem") bao("màu chân trang", "bấm không đổi");
  /* tab khác đổi thì tab này đổi theo */
  const q = await ctx.newPage(); await phong(q);
  await q.goto(GOC + G + "benh/", { waitUntil: "load" });
  await q.evaluate(() => window.TomMau.dat("ngoc"));
  await p.bringToFront(); await nghi(150);
  if ((await trang()).mau !== "ngoc") bao("màu hai tab", "tab kia không đổi theo");
  for (const [w, h] of [[1180, 820], [1440, 900]]) {
    await p.setViewport({ width: w, height: h });
    await p.goto(GOC + G + "tinh-nhanh/", { waitUntil: "load" });
    if (await p.evaluate(() => !!document.querySelector(".bm-noi").offsetWidth)) bao("màu " + w, "nút nổi phải ẩn ở máy tính");
    await p.click(".bm-dau summary");
    await thuMo("màu " + w, ".bm-dau .bm-bang");
    await p.click('.bm-dau input[value="duong"]');
    if ((await trang()).mau !== "duong") bao("màu " + w, "thanh đầu: bấm không đổi");
  }
  /* không JS: ẩn nút, màu mặc định */
  await p.setJavaScriptEnabled(false);
  await p.goto(GOC + G, { waitUntil: "load" });
  const kj = await p.evaluate(() => ({ nut: [...document.querySelectorAll(".bm")].filter(e => e.offsetWidth).length, sau: getComputedStyle(document.documentElement).getPropertyValue("--sau").trim(), anh: [...document.querySelectorAll("noscript img.anh, .anh[src]")].length }));
  if (kj.nut || kj.sau !== "#06203d") bao("không JS", JSON.stringify(kj));
  await ctx.close();
}
module.exports = { BO, doMaCung, doiMau, thuMau };
