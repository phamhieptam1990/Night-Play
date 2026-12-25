/* Rê chuột thật lên từng thứ bấm được, so kiểu trước/sau (cả con, ::before/::after; thanh kéo so bằng ảnh), đo tương phản chữ lúc rê.
   Chạy: node scripts/tomgiong/3d/server.js <cổng>  rồi
         NODE_PATH=<puppeteer-core> node scripts/tomgiong/check-re-chuot.js [http://localhost:8793] [--mau=duong,ngoc,la,dem] [--trang=benh,…]
   Rê vào mà tâm phần tử lệch quá 6px là lỗi (chạy cả khi giảm chuyển động).
   Màu phải đổi thấy được, cả khi rê lẫn khi đi bàn phím (doi-mau.js).
   Bỏ qua mục đang chọn (aria-current / aria-pressed / aria-selected / ô đã đánh dấu). Chỉ in chỗ thiếu. */
"use strict";
const P = require("puppeteer-core");
const args = process.argv.slice(2), co = (k, d) => (args.find(a => a.startsWith("--" + k + "=")) || "=" + d).split("=")[1];
const GOC = args.find(a => a.startsWith("http")) || "http://localhost:8793";
const TRANG = co("trang", "chu,tom-giong,cham-soc,van-chuyen,lam-ao,benh,tai-lieu,tinh-nhanh,lien-he").split(",");
const MAU = co("mau", "duong").split(",");
const CHON = "a[href],button,summary,label,input:not([type=radio]):not([type=checkbox]):not([type=hidden]),select,textarea,[role=button]";
const { CAN, mauSac, khacMau } = require("./doi-mau.js");
const nghi = ms => new Promise(r => setTimeout(r, ms));
const loi = [];
let tong = 0;

const kieu = e => [e, ...e.querySelectorAll("*")].slice(0, 30).map(x => [null, "::before", "::after"].map(g => {
  const c = getComputedStyle(x, g);
  return [c.color, c.backgroundColor, c.backgroundImage, c.boxShadow, c.transform, c.translate, c.scale, c.rotate, c.opacity, c.filter,
    c.borderColor, c.outlineStyle, c.fill, c.stroke, c.textShadow, c.left, c.width].join();
}).join()).join("|");

const tim = e => {
  if (e.matches("[aria-current],[aria-pressed=true],[aria-selected=true],:disabled") || e.querySelector("input:checked")) return null;
  if (!e.getBoundingClientRect().width || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return null;
  return 1;
};
/* một điểm trên phần tử mà chuột chạm tới được (không bị che) */
const diem = e => {
  const r = e.getClientRects()[0];
  if (!r) return null;
  for (const [fx, fy] of [[.5, .5], [.2, .5], [.8, .5], [.5, .25], [.5, .75]]) {
    const x = r.x + r.width * fx, y = r.y + r.height * fy, t = document.elementFromPoint(x, y);
    if (t && e.contains(t)) return { x, y };
  }
  return null;
};
const ten = e => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().replace(/\s+/g, ".") : "") +
  " «" + (e.textContent.trim() || e.getAttribute("aria-label") || e.getAttribute("type") || "").replace(/\s+/g, " ").slice(0, 26) + "»";
const khung = e => { const r = e.getBoundingClientRect(); return { x: r.x + scrollX - 8, y: r.y + scrollY - 8, width: r.width + 16, height: r.height + 16 }; };
const tam = e => { const r = e.getBoundingClientRect(); return [r.x + scrollX + r.width / 2, r.y + scrollY + r.height / 2]; };
const num = e => {
  const r = e.getBoundingClientRect(), f = (e.value - (+e.min || 0)) / ((+e.max || 100) - (+e.min || 0));
  return r.width > r.height ? { x: r.x + 14 + (r.width - 28) * f, y: r.y + r.height / 2 } : { x: r.x + r.width / 2, y: r.bottom - 14 - (r.height - 28) * f };
};

const baoNhay = (ai, id, a, z) => {
  const x = Math.round(z[0] - a[0]), y = Math.round(z[1] - a[1]);
  if (Math.max(Math.abs(x), Math.abs(y)) > 6) loi.push(ai + " nhảy " + x + "," + y + "px lúc rê: " + id);
};
/* tương phản: chụp nền (chữ làm trong suốt) rồi so màu chữ với điểm nền bất lợi (phân vị 90) */
async function tuongPhan(p, h) {
  const t = await h.evaluate(e => {
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const c = n.parentElement;
      if (!n.textContent.trim() || c.closest("sup,.an") || !c.getClientRects().length) continue;
      const rg = document.createRange();
      rg.selectNodeContents(n);
      const r = rg.getClientRects()[0];
      if (!r || r.width < 8) continue;
      const s = getComputedStyle(c), cv = document.createElement("canvas").getContext("2d");
      cv.fillStyle = s.color;
      cv.fillRect(0, 0, 1, 1);
      c.classList.add("do-chu");
      const px = parseFloat(s.fontSize);
      return {
        r: { x: r.x + scrollX, y: r.y + scrollY, width: Math.min(r.width, 600), height: r.height },
        mau: [...cv.getImageData(0, 0, 1, 1).data], lon: px >= 24 || (px >= 18.6 && +s.fontWeight >= 700)
      };
    }
    return null;
  });
  if (!t) return null;
  const anh = await p.screenshot({ clip: t.r, encoding: "base64", captureBeyondViewport: false });
  const ti = await p.evaluate(async (b64, mau) => {
    document.querySelectorAll(".do-chu").forEach(e => e.classList.remove("do-chu"));
    const im = new Image();
    im.src = "data:image/png;base64," + b64;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = im.width;
    c.height = im.height;
    const g = c.getContext("2d");
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const L = (r, gg, b) => [r, gg, b].map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
      .reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    const nen = [];
    for (let i = 0; i < d.length; i += 4) nen.push(L(d[i], d[i + 1], d[i + 2]));
    nen.sort((a, b) => a - b);
    const chu = L(...mau), tb = nen[nen.length >> 1], n = nen[Math.floor(nen.length * (chu > tb ? .9 : .1))];
    return (Math.max(chu, n) + .05) / (Math.min(chu, n) + .05);
  }, anh, t.mau.slice(0, 3));
  return { ti, can: t.lon ? 3 : 4.5 };
}

async function do1(p, h, ai, dem) {
  if (!(await h.evaluate(tim))) return;
  await h.evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await nghi(90);
  if (!(await h.evaluate(tim))) return;
  const v = await h.evaluate(diem);
  if (!v) return;
  const id = await h.evaluate(ten), keo = await h.evaluate(e => e.matches("input[type=range]"));
  const chup = async () => keo ? p.screenshot({ clip: await h.evaluate(khung), encoding: "base64", captureBeyondViewport: false }) : h.evaluate(kieu);
  await p.mouse.move(1, 450);
  await nghi(50);
  const a = await chup(), t0 = await h.evaluate(tam);
  const soMau = await h.evaluate((e, s) => e.matches(s), CAN), m0 = soMau && await h.evaluate(mauSac);
  if (keo) Object.assign(v, await h.evaluate(num));
  await p.mouse.move(v.x, v.y);
  await nghi(70);
  dem.n++;
  tong++;
  baoNhay(ai, id, t0, await h.evaluate(tam));
  if (dem.giam) return;
  if ((await chup()) === a) loi.push(ai + " không đổi: " + id);
  if (soMau && !khacMau(m0, await h.evaluate(mauSac))) loi.push(ai + " không đổi màu lúc rê: " + id);
  if (soMau) {
    await p.mouse.move(1, 450);
    await h.evaluate(e => e.focus({ preventScroll: true, focusVisible: true }));
    await nghi(40);
    if (await h.evaluate(e => e.matches(":focus-visible") && !e.matches("label,[aria-current],[aria-selected=true],[aria-pressed=true]")) && !khacMau(m0, await h.evaluate(mauSac))) loi.push(ai + " không đổi màu khi đi bàn phím: " + id);
    await h.evaluate(e => e.blur());
    await p.mouse.move(v.x, v.y);
    await nghi(40);
  }
  const tro = await h.evaluate(e => getComputedStyle(e).cursor);
  if (!(await h.evaluate(e => e.matches("input:not([type=range]),textarea"))) && !/pointer|grab/.test(tro)) loi.push(ai + " con trỏ " + tro + ": " + id);
  const gach = await h.evaluate(e => [e, ...e.querySelectorAll("*")].some(x => getComputedStyle(x).textDecorationLine.includes("underline")));
  if (gach) loi.push(ai + " gạch chân lúc rê: " + id);
  if (keo || (await h.evaluate(e => e.matches("input,textarea,select")))) return;
  const tp = await tuongPhan(p, h);
  if (tp && tp.ti < tp.can) loi.push(ai + " tương phản " + tp.ti.toFixed(2) + "<" + tp.can + " lúc rê: " + id);
}

async function trang(b, slug, mau, giam) {
  const c = await b.createBrowserContext(), p = await c.newPage(), ai = mau + " /" + slug + (giam ? " (giảm chuyển động)" : ""), dem = { n: 0, giam };
  try {
    await p.setViewport({ width: 1440, height: 900 });
    if (giam) await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await p.evaluateOnNewDocument(m => localStorage.setItem("tom-mau", m), mau);
    const r = await p.goto(GOC + "/tomgionghuyhoang/" + (slug === "chu" ? "" : slug + "/"), { waitUntil: "load" });
    if (!r.ok()) return;
    await nghi(600);
    await p.addStyleTag({
      content: "*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}" +
        ".do-chu,.do-chu *{color:transparent!important;text-shadow:none!important;-webkit-text-fill-color:transparent!important}"
    });
    for (const h of await p.$$(CHON)) await do1(p, h, ai, dem);
    /* bảng ẩn: menu Kỹ thuật, bảng màu trên thanh đầu */
    for (const mo of [".kt", ".bm-dau"]) {
      if (!(await p.$(mo))) continue;
      await p.evaluate(s => { scrollTo(0, 0); document.querySelector(s).open = true; }, mo);
      await nghi(100);
      for (const h of await p.$$(mo + " > div a, " + mo + " > div label")) await do1(p, h, ai, dem);
      await p.evaluate(s => { document.querySelector(s).open = false; }, mo);
    }
    console.log(ai + " đo " + dem.n);
  } catch (e) {
    loi.push(ai + " lỗi chạy: " + e.message.slice(0, 120));
  } finally {
    await c.close();
  }
}

(async () => {
  const viec = MAU.flatMap(m => TRANG.flatMap(t => [[t, m, false], [t, m, true]]));
  await Promise.all(Array.from({ length: +co("song", "1") }, async () => {
    const b = await P.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
    for (let v; (v = viec.shift());) await trang(b, ...v);
    await b.close();
  }));
  console.log(loi.length ? [...new Set(loi)].join("\n") + "\n✗ " + loi.length + " chỗ / " + tong + " lượt đo" : "✓ " + tong + " lượt đo, đều có phản hồi");
  process.exit(loi.length ? 1 : 0);
})();
setTimeout(() => { console.log("HẾT GIỜ"); process.exit(1); }, 570000);
