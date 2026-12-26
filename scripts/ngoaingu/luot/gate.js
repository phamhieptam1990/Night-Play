// Cổng bố cục + tương phản điểm ảnh cho bài "lướt": mọi trạm và mọi trang sổ, ở các cỡ màn × cỡ chữ.
// node gate.js <bài> [WxH,...] [fs,...] — in một dòng JSON { n, fail, errs }. Chữ vẽ trong cảnh 3D không đo được ở đây (nhìn ảnh).
const p = require("puppeteer-core");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZES = "320x568,375x553,390x664,390x844,430x932,844x390,768x1024,820x1180,1024x768,1440x900";

/* chạy trong trang: đè nhau, tràn màn, chữ bị cắt; trả danh sách khối chữ để đo tương phản */
function measure() {
  const root = document.querySelector("#so"), vw = innerWidth, vh = innerHeight, out = [], items = [];
  const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const name = (e) => e.dataset.k || e.className || e.id || e.tagName;
  const sel = root ? "#so .so-name, #so .so-line, #so .so-sub, #so .so-kick, #so .so-ask, #so .so-after, #so button:not(.so-spot):not(.so-cell), #so input, #snd"
    : "#cap, #nav button, #snd, #book, #bar button";
  const list = [...document.querySelectorAll(sel)].filter(vis);
  const boxes = list.map((e) => {
    let r = e.getBoundingClientRect();
    if (/^(H2|P)$/.test(e.tagName)) { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); }
    return [e, r];
  });
  for (const [e, r] of boxes) {
    if (r.left < -1 || r.right > vw + 1 || r.top < -1 || r.bottom > vh + 1) out.push("ngoài màn " + name(e));
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === "hidden") out.push("cắt chữ " + name(e));
    if (e.tagName === "BUTTON" && Math.min(r.width, r.height) < 43) out.push(`nhỏ ${name(e)} ${r.width | 0}x${r.height | 0}`);
    /* nút chọn/đáp án trong sổ: chữ phải cách mép nút ít nhất 4px */
    if (e.matches(".so-pick, .so-answer")) {
      const g = document.createRange();
      g.selectNodeContents(e);
      for (const t of g.getClientRects()) if (t.width > 1 && Math.min(t.left - r.left, r.right - t.right, t.top - r.top, r.bottom - t.bottom) < 4) { out.push("chữ sát mép " + name(e)); break; }
    }
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, ra] = boxes[i], [b, rb] = boxes[j];
    const x = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left), y = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    if (x > 2 && y > 2 && !a.contains(b) && !b.contains(a)) out.push(`đè ${name(a)} / ${name(b)}`);
  }
  /* vật chạm không chui xuống dưới nút chuyển cảnh, nút góc */
  if (!root) for (const h of document.querySelectorAll("#hots .hot")) {
    if (h.hidden) continue;
    const r = h.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
    if (top !== h && !h.contains(top)) out.push(`vật bị che ${h.dataset.k} bởi ${top ? name(top) : "ngoài màn"}`);
  }
  const host = root || document.body, w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode()); ) {
    const t = n.textContent.trim(), e = n.parentElement;
    if (!t || e.closest(".sr, #print, script") || !vis(e)) continue;
    const cs = getComputedStyle(e), g = document.createRange();
    g.selectNodeContents(n);
    const r = g.getBoundingClientRect();
    if (r.width < 2 || r.bottom <= 0 || r.top >= vh) continue;
    let bg = null;
    for (let a = e; a && a !== host && a !== document.body; a = a.parentElement) {
      const c = getComputedStyle(a).backgroundColor.match(/[\d.]+/g);
      if (c && (c[3] === undefined || +c[3] > 0.9)) { bg = c.slice(0, 3).map(Number); break; }
    }
    items.push({ t: t.slice(0, 22), fg: cs.color.match(/[\d.]+/g).slice(0, 3).map(Number), bg,
      big: parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700), r: [r.x, r.y, r.width, r.height] });
  }
  /* biểu tượng loa và chấm trang trong sổ (không phải chữ): tối thiểu 3:1 với nền */
  const rgba = (v) => v.match(/[\d.]+/g).map(Number);
  const icon = document.querySelector("#snd svg");
  if (icon && vis(icon)) {
    const r = icon.getBoundingClientRect();
    items.push({ t: "biểu tượng loa", ui: true, fg: rgba(getComputedStyle(icon).color).slice(0, 3), bg: null, r: [r.x, r.y, r.width, r.height] });
  }
  for (const d of root ? document.querySelectorAll("#so .so-nav .dots i") : []) {
    if (!vis(d)) continue;
    const r = d.getBoundingClientRect(), c = rgba(getComputedStyle(d).backgroundColor);
    items.push({ t: "chấm trang" + (d.classList.contains("on") ? " đang ở" : ""), ui: true, fg: c.slice(0, 3), a: c[3] ?? 1, bg: null, r: [r.x, r.y, r.width, r.height] });
  }
  return { out, items };
}
/* ẩn chữ, chụp nền thật, lấy phân vị 5% tỉ lệ tương phản dưới từng khối chữ */
async function contrast(pg, items) {
  const style = await pg.addStyleTag({ content: "body, body * { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; caret-color: transparent !important } .dots i { visibility: hidden !important } input::placeholder { color: transparent !important }" });
  await sleep(380);
  const png = await pg.screenshot({ encoding: "base64" });
  await style.evaluate((e) => e.remove());
  return pg.evaluate(async (png, items) => {
    const im = new Image();
    im.src = "data:image/png;base64," + png;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = im.width; c.height = im.height;
    const g = c.getContext("2d");
    g.drawImage(im, 0, 0);
    const k = im.width / innerWidth;
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const bad = [];
    for (const i of items) {
      const [x, y, w, h] = i.r.map((v) => v * k), L = lum(i.fg);
      const d = g.getImageData(Math.max(0, x), Math.max(0, y), Math.max(1, w), Math.max(1, h)).data, ratios = [];
      const cols = i.bg ? [i.bg] : [];
      if (!i.bg) for (let j = 0; j < d.length; j += 4) cols.push([d[j], d[j + 1], d[j + 2]]);
      for (const col of cols) {
        const B = lum(col), F = i.a === undefined ? L : lum(i.fg.map((v, k) => v * i.a + col[k] * (1 - i.a)));
        ratios.push((Math.max(F, B) + 0.05) / (Math.min(F, B) + 0.05));
      }
      ratios.sort((a, z) => a - z);
      const v = ratios[Math.floor(ratios.length * 0.05)];
      if (v < (i.ui || i.big ? 3 : 4.5)) bad.push(`tương phản "${i.t}" ${v.toFixed(2)}`);
    }
    return bad;
  }, png, items);
}

(async () => {
  const [bai, sizes = SIZES, fsList = "1,4"] = process.argv.slice(2);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const fail = [], errs = [];
  let n = 0;
  try {
    for (const size of sizes.split(",")) for (const fs of fsList.split(",")) {
      const [w, h] = size.split("x").map(Number), tag = `${size}-fs${fs}`, pg = await b.newPage();
      await pg.setViewport({ width: w, height: h, hasTouch: w < 1100, isMobile: w < 1100 });
      if (process.env.THEME) await pg.emulateMediaFeatures([{ name: "prefers-color-scheme", value: process.env.THEME }]);
      pg.on("pageerror", (e) => errs.push(tag + " " + e.message));
      pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(tag + " " + m.text()));
      await pg.evaluateOnNewDocument((bai, fs) => {
        localStorage.setItem("ng-rp-fs", fs);
        localStorage.setItem("th-luot-" + bai, JSON.stringify({ i: 0, seen: 20, p: {}, done: {} }));
        localStorage.removeItem("th-so-" + bai);
      }, bai, fs);
      await pg.goto(`http://127.0.0.1:8124/tinhoc/luot/${bai}/`, { waitUntil: "networkidle0" });
      await sleep(900);
      const check = async (where) => {
        const r = await pg.evaluate(measure);
        const bad = [...r.out, ...(await contrast(pg, r.items))];
        n++;
        if (bad.length) fail.push(`${tag} ${where}: ${[...new Set(bad)].slice(0, 4).join("; ")}`);
      };
      const scenes = await pg.evaluate(() => document.querySelectorAll("#nav .dots i").length);
      for (let i = 0; i < scenes; i++) {
        await pg.evaluate((i) => window.__luot.pager.go(i), i);
        await sleep(i ? 1500 : 600);
        await check("cảnh " + (i + 1));
      }
      /* trang sổ: 0 = mục lục, cuối = hết sổ */
      await pg.evaluate(() => window.__luot.book.open(0));
      await sleep(900);
      const pages = await pg.evaluate(() => document.querySelectorAll(".so-cell").length);
      for (let k = 0; k <= pages + 1; k++) {
        await pg.evaluate((k) => window.__luot.book.open(k), k);
        await sleep(k && k <= pages ? 800 : 3000);
        await check("sổ " + k);
        const tapped = await pg.evaluate(() => {
          const e = document.querySelector("#so .so-answer, #so .so-pick, #so .so-go[data-k=so-step]");
          e?.click();
          return e?.className || "";
        });
        if (tapped) {
          await sleep(tapped === "so-answer" ? (k === pages ? 8500 : 3200) : 900);
          await check(`sổ ${k} sau chạm`);
        }
      }
      await pg.close();
      console.error(tag, "xong, lỗi:", fail.length);
    }
  } finally { await b.close(); }
  console.log(JSON.stringify({ bai, n, fail: fail.slice(0, 60), so: fail.length, errs: errs.slice(0, 6) }));
})();
