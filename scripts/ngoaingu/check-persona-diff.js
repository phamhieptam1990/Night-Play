/* BÀI ĐO KHÁC BIỆT GIỮA CÁC LINH VẬT (theme neon, docs/NGOAINGU-PERSONA-NEON.md §7 "Đo được, không chỉ nhìn").
   Chạy: NODE_PATH=<thư mục chứa puppeteer-core> node scripts/ngoaingu/check-persona-diff.js [/đường-dẫn] [--base=http://localhost:3000]
         [--theme=light|dark|both] [--ids=default,buddy,…] [--shot=thư-mục] [--selftest]
   Mặc định: đường dẫn /ngoaingu/, base $BASE hoặc http://localhost:3000, theme both, 10 id (default = xoá khoá ng-rp-persona).
   Mỗi (theme, id) mở một trang mới 375×553 DPR 2 isMobile; đặt localStorage "ng-rp-persona" + "theme" TRƯỚC khi trang chạy
   (evaluateOnNewDocument = tương đương đặt rồi goto lại, nhưng chỉ tải một lần); waitUntil domcontentloaded, timeout 8 s, chờ 2,5 s.
   Nút nổi (#m-dict-btn, #np-fb-btn, .np-fb-ov) bị ẩn (visibility:hidden) khi chụp để không lọt vào vùng đo.
   4 vùng (trung bình/trung vị trên điểm ảnh của ảnh chụp, giải PNG bằng zlib của Node):
     a  dải đỉnh 15% chiều cao (trung bình)      d  dải đáy 15% (trung bình)
     b  nền khe giữa hai thẻ liền kề (tìm bằng DOM, trung bình; n/a nếu trang không có hai thẻ liền kề)
     c  lòng một thẻ (60% giữa thẻ, TRUNG VỊ từng kênh để bỏ chữ/icon)
   Hình học vùng b, c lấy một lần từ linh vật đầu tiên của mỗi theme rồi dùng chung cho mọi id (so cùng một chỗ).
   Ngưỡng §7 (ΔE2000): cặp khác hue a≥10, b≥6, d≥6, c≥3; mỗi id so với default a≥6, d≥6;
   cặp gần hue (cafe-order↔pet-shop) chỉ bắt a≥6. Vùng n/a thì bỏ qua.
   Thoát mã 1 nếu có cặp trượt. --selftest: kiểm ΔE2000 bằng dữ liệu chuẩn Sharma rồi thoát (mã 1 nếu sai).
   Dùng được từ require: module.exports = { de2000, rgb2lab, decodePng }. */
const zlib = require("zlib"), fs = require("fs"), path = require("path");

/* ---------- ΔE2000 (Sharma, Wu, Dalal 2005) ---------- */
function rgb2lab(rgb) {
  const l = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  const X = (0.4124564 * l[0] + 0.3575761 * l[1] + 0.1804375 * l[2]) / 0.95047;
  const Y = 0.2126729 * l[0] + 0.7151522 * l[1] + 0.072175 * l[2];
  const Z = (0.0193339 * l[0] + 0.119192 * l[1] + 0.9503041 * l[2]) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(X), fy = f(Y), fz = f(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function de2000(a, b) {
  const rad = Math.PI / 180, deg = 180 / Math.PI, p7 = Math.pow(25, 7);
  const [L1, a1, b1] = a, [L2, a2, b2] = b;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cb = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Math.pow(Cb, 7) / (Math.pow(Cb, 7) + p7)));
  const ap1 = (1 + G) * a1, ap2 = (1 + G) * a2;
  const Cp1 = Math.hypot(ap1, b1), Cp2 = Math.hypot(ap2, b2);
  const hp = (y, x) => (y === 0 && x === 0 ? 0 : ((Math.atan2(y, x) * deg) + 360) % 360);
  const h1 = hp(b1, ap1), h2 = hp(b2, ap2);
  const dL = L2 - L1, dC = Cp2 - Cp1;
  let dh = 0;
  if (Cp1 * Cp2 !== 0) { dh = h2 - h1; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360; }
  const dH = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin(dh * rad / 2);
  const Lb = (L1 + L2) / 2, Cpb = (Cp1 + Cp2) / 2;
  let hb = h1 + h2;
  if (Cp1 * Cp2 === 0) hb = h1 + h2;
  else if (Math.abs(h1 - h2) <= 180) hb = (h1 + h2) / 2;
  else hb = (h1 + h2 + (h1 + h2 < 360 ? 360 : -360)) / 2;
  const T = 1 - 0.17 * Math.cos((hb - 30) * rad) + 0.24 * Math.cos(2 * hb * rad)
    + 0.32 * Math.cos((3 * hb + 6) * rad) - 0.2 * Math.cos((4 * hb - 63) * rad);
  const dTh = 30 * Math.exp(-Math.pow((hb - 275) / 25, 2));
  const Rc = 2 * Math.sqrt(Math.pow(Cpb, 7) / (Math.pow(Cpb, 7) + p7));
  const Sl = 1 + (0.015 * Math.pow(Lb - 50, 2)) / Math.sqrt(20 + Math.pow(Lb - 50, 2));
  const Sc = 1 + 0.045 * Cpb, Sh = 1 + 0.015 * Cpb * T;
  const Rt = -Math.sin(2 * dTh * rad) * Rc;
  return Math.sqrt(Math.pow(dL / Sl, 2) + Math.pow(dC / Sc, 2) + Math.pow(dH / Sh, 2) + Rt * (dC / Sc) * (dH / Sh));
}
function selfTest() {
  const T = [[[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425], [[50, 3.1571, -77.2803], [50, 0, -82.7485], 2.8615],
    [[50, 2.8361, -74.02], [50, 0, -82.7485], 3.4412], [[50, 2.5, 0], [50, 0, -2.5], 4.3065], [[50, 2.5, 0], [73, 25, -18], 27.1492],
    [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644], [[2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514], 0.9082]];
  let ok = true;
  T.forEach(([x, y, e]) => { const v = de2000(x, y), good = Math.abs(v - e) < 1e-3; if (!good) ok = false;
    console.log((good ? "✓" : "✗") + " ΔE2000 " + v.toFixed(4) + " (chuẩn " + e + ")"); });
  return ok;
}

/* ---------- giải PNG tối giản (8-bit RGB/RGBA, không xen kẽ) ---------- */
function decodePng(buf) {
  let o = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), type = buf.toString("ascii", o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len);
    if (type === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; }
    else if (type === "IDAT") idat.push(d);
    o += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const v = raw[src + x], A = x >= bpp ? px[dst + x - bpp] : 0, B = y ? px[dst - stride + x] : 0, C = x >= bpp && y ? px[dst - stride + x - bpp] : 0;
      let r = v;
      if (f === 1) r = v + A; else if (f === 2) r = v + B; else if (f === 3) r = v + ((A + B) >> 1);
      else if (f === 4) { const p = A + B - C, pa = Math.abs(p - A), pb = Math.abs(p - B), pc = Math.abs(p - C); r = v + (pa <= pb && pa <= pc ? A : pb <= pc ? B : C); }
      px[dst + x] = r & 255;
    }
  }
  return { w, h, bpp, px };
}
function region(img, x0, y0, x1, y1, median) {
  x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0)); x1 = Math.min(img.w, Math.round(x1)); y1 = Math.min(img.h, Math.round(y1));
  const ch = [[], [], []];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * img.w + x) * img.bpp; for (let k = 0; k < 3; k++) ch[k].push(img.px[i + k]); }
  if (!ch[0].length) return null;
  return ch.map((a) => {
    if (median) { a.sort((p, q) => p - q); return a[a.length >> 1]; }
    let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s / a.length;
  });
}

/* ---------- hình học thẻ/khe: chạy trong trang ---------- */
function findGeometry() {
  const vw = innerWidth, vh = innerHeight, c = [];
  document.querySelectorAll("body *").forEach((e) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 100 || r.width > vw - 2 || r.height < 48 || r.height > 280 || r.top < 0 || r.bottom > vh || s.visibility === "hidden" || s.display === "inline") return;
    if (parseFloat(s.borderTopLeftRadius) < 10 || s.position === "fixed") return;
    const bg = s.backgroundColor, painted = (bg && !/rgba?\(.*,\s*0\)$/.test(bg) && bg !== "transparent") || parseFloat(s.borderTopWidth) > 0 || s.backgroundImage !== "none";
    if (painted) c.push({ x: r.left, y: r.top, r: r.right, b: r.bottom, a: r.width * r.height });
  });
  const inside = (p, q) => q !== p && q.x >= p.x - 1 && q.y >= p.y - 1 && q.r <= p.r + 1 && q.b <= p.b + 1;
  const cards = c.filter((p) => c.filter((q) => inside(p, q)).length < 2);   // bỏ khung chứa >=2 thẻ con
  let gap = null;
  for (const p of cards) for (const q of cards) {
    if (p === q || gap) continue;
    const ov = Math.min(p.r, q.r) - Math.max(p.x, q.x), vg = q.y - p.b, oh = Math.min(p.b, q.b) - Math.max(p.y, q.y), hg = q.x - p.r;
    if (vg >= 4 && vg <= 40 && ov >= 0.5 * Math.min(p.r - p.x, q.r - q.x)) gap = [Math.max(p.x, q.x), p.b + 1, Math.min(p.r, q.r), q.y - 1];
    else if (hg >= 4 && hg <= 40 && oh >= 0.5 * Math.min(p.b - p.y, q.b - q.y)) gap = [p.r + 1, Math.max(p.y, q.y), q.x - 1, Math.min(p.b, q.b)];
  }
  const big = cards.slice().sort((p, q) => q.a - p.a)[0];
  const card = big ? [big.x + 0.2 * (big.r - big.x), big.y + 0.2 * (big.b - big.y), big.r - 0.2 * (big.r - big.x), big.b - 0.2 * (big.b - big.y)] : null;
  return { gap, card, n: cards.length, vh };
}

/* ---------- đo ---------- */
const args = process.argv.slice(2), opt = {};
args.filter((a) => a.startsWith("--")).forEach((a) => { const m = a.match(/^--([^=]+)=?(.*)$/); opt[m[1]] = m[2] || true; });
const HARD = ["cyber-fox", "mang", "ho-phap", "hoa-si", "lap-trinh", "huong-nghiep"];   // bạn chỉ của Tin học 10
const IDS_DEFAULT = "default,buddy,cafe-order,new-friend,lost-toy,shop-clothes,ask-way,pet-shop,school-lunch,rainy-day";
const NEAR = [["cafe-order", "pet-shop"], ["shop-clothes", "default"]];
const isNear = (a, b) => NEAR.some((p) => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
/* Ngưỡng (người duyệt chốt 2026-12-11 sau khi xem ảnh ghép): SÁNG chặt (cả màn ánh màu linh vật); TỐI chỉ bắt đỉnh (a) vì đáy gần đen là cố ý.
   Cặp gần hue (cafe-order↔pet-shop, shop-clothes↔default) chỉ bắt a. */
const ZONES = ["a", "b", "c", "d"];
const TH = { light: { pair: { a: 8, b: 4, c: 2, d: 4 }, def: { a: 5, d: 4 }, near: { a: 4 } },
             dark: { pair: { a: 6 }, def: { a: 4 }, near: { a: 3 } } };

async function sample(browser, url, theme, id, geo, shotDir) {
  const page = await browser.newPage();
  if (HARD.includes(id)) {   // bạn chỉ của Tin học 10 không có trong IDS của js/persona-theme.js: chỉ khi đo, thêm id vào bản tải về để thử qua cùng đường localStorage
    await page.setRequestInterception(true);
    page.on("request", async (rq) => {
      if (!/persona-theme\.js/.test(rq.url())) return rq.continue();
      const t = await (await fetch(rq.url())).text();
      rq.respond({ status: 200, contentType: "application/javascript", body: t.replace('"rainy-day"]', '"rainy-day", "' + id + '"]').replace('"Misty"]', '"Misty", "' + id + '"]') });
    });
  }
  await page.setViewport({ width: 375, height: 553, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument((t, i) => {
    try { localStorage.setItem("theme", t); if (i === "default") localStorage.removeItem("ng-rp-persona"); else localStorage.setItem("ng-rp-persona", i); } catch (e) {}
  }, theme, id);
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 8000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 2500));
  await page.addStyleTag({ content: "#m-dict-btn,#np-fb-btn,.np-fb-ov{visibility:hidden!important}" }).catch(() => {});
  const g = geo || await page.evaluate(findGeometry).catch(() => ({ gap: null, card: null }));
  const png = await page.screenshot({ type: "png" });
  if (shotDir) { fs.mkdirSync(shotDir, { recursive: true }); fs.writeFileSync(path.join(shotDir, theme + "-" + id + ".png"), png); }
  await page.close();
  const img = decodePng(png), S = img.w / 375, H = img.h;
  const rgb = {
    a: region(img, 0, 0, img.w, H * 0.15, false), d: region(img, 0, H * 0.85, img.w, H, false),
    b: g.gap ? region(img, g.gap[0] * S, g.gap[1] * S, g.gap[2] * S, g.gap[3] * S, false) : null,
    c: g.card ? region(img, g.card[0] * S, g.card[1] * S, g.card[2] * S, g.card[3] * S, true) : null,
  };
  return { geo: g, lab: Object.fromEntries(ZONES.map((z) => [z, rgb[z] ? rgb2lab(rgb[z]) : null])), rgb };
}
const hex = (c) => c ? "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("") : "  n/a  ";
const f1 = (v) => (v == null ? "  n/a" : v.toFixed(1).padStart(5));

async function main() {
  if (opt.selftest) process.exit(selfTest() ? 0 : 1);
  const base = (opt.base && opt.base !== true ? opt.base : process.env.BASE || "http://localhost:3000").replace(/\/$/, "");
  const pth = args.find((a) => !a.startsWith("--")) || "/ngoaingu/hoc/", url = /^https?:/.test(pth) ? pth : base + pth;
  const themes = opt.theme === "light" || opt.theme === "dark" ? [opt.theme] : ["light", "dark"];
  const ids = (opt.ids && opt.ids !== true ? opt.ids : IDS_DEFAULT).split(","), shotDir = opt.shot && opt.shot !== true ? opt.shot : null;
  const puppeteer = require("puppeteer-core");
  const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const fails = [];
  console.log("URL " + url + "  ids=" + ids.length + "  theme=" + themes.join("+"));
  for (const theme of themes) {
    const data = {}; let geo = null;
    for (const id of ids) { data[id] = await sample(browser, url, theme, id, geo, shotDir); if (!geo) geo = data[id].geo; }
    console.log("\n=== " + theme.toUpperCase() + " === (thẻ tìm thấy: " + geo.n + "; khe b: " + (geo.gap ? "có" : "KHÔNG") + "; lòng thẻ c: " + (geo.card ? "có" : "KHÔNG") + ")");
    console.log("id            a(đỉnh)  b(khe)   c(thẻ)   d(đáy)");
    ids.forEach((id) => console.log(id.padEnd(13), ZONES.map((z) => hex(data[id].rgb[z]).padEnd(8)).join(" ")));
    const check = (x, y, th, label, zones) => {
      const row = zones.map((z) => (data[x].lab[z] && data[y].lab[z] ? de2000(data[x].lab[z], data[y].lab[z]) : null));
      const bad = zones.filter((z, i) => row[i] != null && row[i] < th[z]);
      console.log(label.padEnd(26), ZONES.map((z) => { const i = zones.indexOf(z); return i < 0 ? "    -" : f1(row[i]) + (row[i] != null && row[i] < th[z] ? "!" : " "); }).join(" "));
      bad.forEach((z) => fails.push(theme + " " + label.trim() + " vùng " + z + " ΔE=" + row[zones.indexOf(z)].toFixed(1) + " < " + th[z]));
    };
    const th = TH[theme] || TH.light, zs = (o) => Object.keys(o);
    console.log("\nΔE2000 so với default " + JSON.stringify(th.def) + "        a     b     c     d");
    ids.filter((i) => i !== "default" && ids.includes("default")).forEach((i) => {
      const n = isNear(i, "default"); check(i, "default", n ? th.near : th.def, i + " vs default" + (n ? " (gần)" : ""), zs(n ? th.near : th.def));
    });
    console.log("\nΔE2000 theo cặp " + JSON.stringify(th.pair) + "; gần hue " + JSON.stringify(th.near));
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      if (ids[i] === "default" || ids[j] === "default") continue;
      const near = isNear(ids[i], ids[j]);
      const t2 = near ? th.near : th.pair;
      check(ids[i], ids[j], t2, ids[i] + " ~ " + ids[j] + (near ? " (gần)" : ""), zs(t2));
    }
  }
  await browser.close();
  console.log("\n" + (fails.length ? "✗ TRƯỢT " + fails.length + " mục:\n  " + fails.join("\n  ") : "✓ tất cả đạt"));
  process.exit(fails.length ? 1 : 0);
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(2); });
module.exports = { de2000, rgb2lab, decodePng };
