/* Phần chạy trong trang của check.js: bố cục (TRONG) và tương phản (dùng lại measure() của scripts/check-contrast.js). */
"use strict";
const fs = require("fs"), path = require("path");
const nguon = fs.readFileSync(path.join(__dirname, "..", "check-contrast.js"), "utf8");
const measure = new Function("return (" + nguon.slice(nguon.indexOf("function measure()"), nguon.indexOf("(async () => {")).trim() + ")")();

async function TRONG() {
  const loi = [], W = document.documentElement.clientWidth;
  const ten = e => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/)[0] : "") + " «" + (e.textContent || "").trim().slice(0, 30) + "»";
  const hien = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== "hidden" && r.width > 1 && r.height > 1 && !e.closest("[hidden],.an,.bo-qua,dialog:not([open])"); };
  scrollTo(0, 0);
  /* nằm trong dải cuộn ngang (cố ý ló mục kế) thì ra ngoài mép là đúng; khung cuộn phải tự nó nằm trong màn */
  const trongDaiCuon = e => {
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      if (!/auto|scroll/.test(getComputedStyle(a).overflowX) || a.scrollWidth <= a.clientWidth + 1) continue;
      const k = a.getBoundingClientRect();
      return k.left >= -1 && k.right <= W + 1;
    }
    return false;
  };
  /* màn đầu (chưa cuộn) phải thấy tiêu đề, không bị thanh nào che */
  const tieuDe = document.querySelector("main h1:not(.an)"), dayCao = document.querySelector(".day").offsetHeight;
  /* Tính nhanh trên máy tính: tên việc đang chọn dưới vật nổi là tiêu đề nhìn thấy, h1 ẩn khỏi mắt */
  const anMat = tieuDe && tieuDe.matches(".tn-tit") && getComputedStyle(tieuDe).clipPath !== "none";
  if (!tieuDe) loi.push("không có tiêu đề hiện");
  else if (!anMat) {
    const tw = document.createTreeWalker(tieuDe, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.textContent.trim() && !n.parentElement.closest(".an") ? 1 : 3) });
    const rg = document.createRange(), chu = tw.nextNode();
    if (chu) rg.selectNodeContents(chu);
    const r = chu && rg.getClientRects()[0], tren = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!r || r.top < 0 || r.bottom > innerHeight - dayCao + 2 || !tren || !tieuDe.contains(tren) || getComputedStyle(tieuDe).opacity === "0") loi.push("màn đầu không thấy tiêu đề");
  }
  if (document.documentElement.scrollWidth > W + 1) loi.push("tràn ngang " + document.documentElement.scrollWidth + " > " + W);

  /* chữ: tràn mép, bị cắt, chồng nhau */
  const dong = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const e = n.parentElement;
    if (!n.textContent.trim() || !hien(e) || e.closest("svg,script,style,noscript,sup")) continue;
    if (e.closest("details:not([open])") && !e.closest("summary")) continue;
    if (e.closest(".day.chi-icon span, .co-js .bn-ds li:not(.dang) div, .hieu span") && getComputedStyle(e).position === "absolute") continue;
    const rg = document.createRange(); rg.selectNodeContents(n);
    let ghim = false;
    for (let a = e; a && a !== document.body; a = a.parentElement) if (/fixed|sticky/.test(getComputedStyle(a).position)) ghim = true;
    const lh = parseFloat(getComputedStyle(e).lineHeight);
    for (let r of rg.getClientRects()) {
      if (r.width < 1) continue;
      /* phông có phần trên/dưới cao hơn dòng: so chồng theo chiều cao dòng, không theo khung chữ */
      const du = lh && r.height > lh ? (r.height - lh) / 2 : 0;
      if (du) r = { left: r.left, right: r.right, top: r.top + du, bottom: r.bottom - du, width: r.width, height: lh };
      if ((r.left < -1 || r.right > W + 1) && !trongDaiCuon(e)) loi.push("chữ ra ngoài mép: " + ten(e));
      if (!ghim) dong.push({ e, r });
    }
    const s = getComputedStyle(e);
    if (s.overflow !== "visible" && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)) loi.push("chữ bị cắt: " + ten(e));
  }
  for (let i = 0; i < dong.length; i++) for (let j = i + 1; j < dong.length; j++) {
    const a = dong[i], b = dong[j];
    if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (x > 3 && y > Math.min(a.r.height, b.r.height) * .3) loi.push("chữ chồng: " + ten(a.e) + " / " + ten(b.e));
  }
  /* hình SVG có chữ số: phải nằm trong khung hình */
  for (const t of document.querySelectorAll("main svg text")) {
    const v = t.ownerSVGElement;
    if (!hien(v)) continue;
    const r = t.getBoundingClientRect(), k = v.getBoundingClientRect();
    if (r.left < Math.max(-1, k.left - 2) || r.right > Math.min(W + 1, k.right + 2) || r.bottom > k.bottom + 2 || r.top < k.top - 2) loi.push("số trong hình bị cắt: " + ten(v) + " " + t.textContent);
    if (r.height < 9) loi.push("số trong hình quá nhỏ (" + Math.round(r.height) + "px): " + ten(v) + " " + t.textContent);
  }
  /* nút giọt màu nổi không che chữ nào ở đầu trang */
  const giot = document.querySelector(".bm-noi summary"), g = giot && giot.getBoundingClientRect();
  if (g && g.width) for (const x of dong) if (x.r.left < g.right && x.r.right > g.left && x.r.top < g.bottom && x.r.bottom > g.top) { loi.push("nút màu che chữ: " + ten(x.e)); break; }
  /* vùng chạm */
  const bam = 'button, summary, .nut, .di, .day a, .dau a, .cuoi li a, .mang a, .so-lon, .tn button, .tn-duoi .nut, .muc-luc a, .bien-dt a, input:not([type=radio]), .chon label span';
  for (const e of document.querySelectorAll(bam)) {
    if (!hien(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.height < 43.5 || r.width < 43.5) loi.push("nút nhỏ " + Math.round(r.width) + "×" + Math.round(r.height) + ": " + ten(e));
    if (e.scrollWidth > e.clientWidth + 1 && e.tagName !== "INPUT") loi.push("chữ nút bị tràn: " + ten(e));
  }
  /* không chữ nào gạch chân */
  for (const e of document.querySelectorAll("body, body *")) if (getComputedStyle(e).textDecorationLine.includes("underline")) { loi.push("gạch chân: " + ten(e)); break; }
  /* cuộn hết trang: thanh đáy không che nút cuối */
  scrollTo(0, document.body.scrollHeight);
  /* ảnh (kể cả chưa tải xong) phải giữ chỗ đúng khung */
  for (const e of document.querySelectorAll("main img.anh-that, .cuoi-anh img")) if (e.getBoundingClientRect().height < 80) loi.push("ảnh không giữ chỗ: " + e.getAttribute("src").split("/").pop());
  const day = document.querySelector(".day");
  if (day.offsetWidth) {
    const cuoi = [...document.querySelectorAll("main a, main button, footer a")].filter(e => hien(e) && !(e.closest("details:not([open])") && !e.closest("summary"))).pop();
    if (cuoi && cuoi.getBoundingClientRect().bottom > document.querySelector(".day a.goi").getBoundingClientRect().top + 1) loi.push("thanh đáy che nút cuối");
    if (day.scrollWidth > day.clientWidth + 1) loi.push("thanh đáy tràn");
  }
  const dau = document.querySelector(".dau");
  if (dau.offsetWidth && [...dau.querySelectorAll("a, summary")].some(e => !e.closest(".bang-kt") && e.getBoundingClientRect().right > W + 1)) loi.push("thanh đầu trang ra ngoài mép");
  if (dau.offsetWidth && dau.scrollWidth > dau.clientWidth + 1) loi.push("thanh đầu trang tràn " + dau.scrollWidth + " > " + dau.clientWidth);
  scrollTo(0, 0);
  return [...new Set(loi)].slice(0, 12);
}

/* đo tương phản từng khung màn từ trên xuống cuối trang (mở hết mục hỏi đáp) */
async function contrast(p) {
  await p.evaluate(() => document.querySelectorAll("details").forEach(d => { d.open = true; }));
  const cao = await p.evaluate(() => [document.body.scrollHeight, innerHeight]), ra = new Set();
  const nhan = x => x.k + " < " + x.need + " " + x.label;
  for (const x of await p.evaluate(measure)) if (x.ok === false) ra.add(nhan(x));
  /* ẩn hai thanh cố định khi đo thân trang: chúng nằm đè lên chữ đang cuộn qua và làm đo sai nền */
  await p.evaluate(() => document.querySelectorAll(".day,.dau").forEach(e => { e.style.visibility = "hidden"; }));
  for (let y = 0; y < cao[0]; y += Math.round(cao[1] * .7)) {
    await p.evaluate(y => scrollTo(0, y), y);
    for (const x of await p.evaluate(measure)) if (x.ok === false) ra.add(nhan(x));
  }
  await p.evaluate(() => document.querySelectorAll(".day,.dau").forEach(e => { e.style.visibility = ""; }));
  await p.evaluate(() => { document.querySelectorAll("details").forEach(d => { d.open = false; }); scrollTo(0, 0); });
  return [...ra].slice(0, 10);
}
module.exports = { TRONG, contrast };
