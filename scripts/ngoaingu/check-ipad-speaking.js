/* KIỂM TƯƠNG PHẢN nút loa (.speaking và .loading) trên iPad bằng PIXEL ảnh chụp thật (DPR 2, UA iPad).
   Chạy: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-ipad-speaking.js [--base=http://localhost:3000] [--ids=default,buddy,lost-toy] [--fs=1,4]
         [--vp=768x1024,820x1180,1024x1366,1180x820,1366x1024] [--theme=both] [--cb=0,1] [--shot=thư-mục] [--phoneui=1]
   Ép trạng thái lên mọi nút loa (.spk-btn .vc-round.hear .vc-tile .m-dk-hear .sa-hear .vc-more-s), chụp 2 ảnh (có / ẩn icon) ⇒ icon = pixel khác nhau,
   nền nút = pixel chủ đạo. Đo: icon/nền ≥4.5 (chữ biểu tượng; ngưỡng 3 cho icon đồ hoạ lớn nếu --icon3), vòng sáng/nền thẻ lân cận ≥3. Exit 1 nếu có ✗. */
const pp = require("puppeteer-core");
const A = process.argv.slice(2), opt = (k, d) => { const a = A.find((x) => x.startsWith("--" + k + "=")); return a ? a.split("=").slice(1).join("=") : d; };
const BASE = opt("base", "http://localhost:3000"), IDS = opt("ids", "default,buddy,lost-toy").split(","), FS = opt("fs", "1,4").split(",");
const VP = opt("vp", "768x1024,820x1180,1024x1366,1180x820,1366x1024").split(",").map((s) => s.split("x").map(Number));
const THEMES = opt("theme", "both") === "both" ? ["light", "dark"] : [opt("theme", "light")], CBS = opt("cb", "0,1").split(","), SHOT = opt("shot", ""), PHONE = opt("phoneui", "0") === "1";
const UA = "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const SEL = ".spk-btn,.vc-round.hear,.vc-tile,.m-dk-hear,.sa-hear,.vc-more-s,.spk-on";

function pageFn(SEL, mode) {   // chạy trong trang: ép trạng thái, trả về danh sách hộp
  document.querySelectorAll(".speaking,.loading").forEach((e) => e.classList.remove("speaking", "loading"));
  const out = [];
  document.querySelectorAll(SEL).forEach((e, i) => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (r.width < 20 || r.height < 20 || cs.visibility === "hidden" || cs.display === "none") return;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || r.width > 140) return;
    e.dataset.cs = i; e.classList.add(mode); if (mode === "speaking") e.setAttribute("aria-pressed", "true"); else e.setAttribute("aria-busy", "true");
    out.push({ i, cls: e.tagName.toLowerCase() + "." + [...e.classList].filter((c) => !/^(speaking|loading)$/.test(c)).slice(0, 3).join("."), x: r.left, y: r.top, w: r.width, h: r.height, ic: !!e.querySelector(".ic,svg") });
  });
  return out;
}
const lumOf = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// phân tích trong trang (canvas): nhận 2 ảnh base64 (có icon / ẩn icon) + hộp → {icon, ring}
function analyze(a64, b64, boxes, dpr) {
  const load = (s) => new Promise((ok) => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); ok(x); }; im.src = "data:image/png;base64," + s; });
  return Promise.all([load(a64), load(b64)]).then(([ca, cb]) => boxes.map((b) => {
    const lum = (p) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2]); };
    const rt = (p, q) => { const x = lum(p), y = lum(q); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const X = Math.round(b.x * dpr), Y = Math.round(b.y * dpr), W = Math.round(b.w * dpr), H = Math.round(b.h * dpr), pad = Math.round(14 * dpr);
    const x0 = Math.max(0, X - pad), y0 = Math.max(0, Y - pad), w = Math.min(ca.canvas.width - x0, W + 2 * pad), h = Math.min(ca.canvas.height - y0, H + 2 * pad);
    const A = ca.getImageData(x0, y0, w, h).data, B = cb.getImageData(x0, y0, w, h).data;
    // nền nút: pixel chủ đạo trong lõi nút (ảnh ẩn icon)
    const cnt = new Map(); let cx0 = X - x0 + Math.round(W * .15), cy0 = Y - y0 + Math.round(H * .15), cw = Math.round(W * .7), ch = Math.round(H * .7);
    for (let y = cy0; y < cy0 + ch; y++) for (let x = cx0; x < cx0 + cw; x++) { const k = (y * w + x) * 4, key = B[k] + "," + B[k + 1] + "," + B[k + 2]; cnt.set(key, (cnt.get(key) || 0) + 1); }
    const bg = [...cnt.entries()].sort((p, q) => q[1] - p[1])[0][0].split(",").map(Number);
    // icon: pixel khác nhau giữa hai ảnh, lấy phân vị 80% xa nền nhất
    const ds = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]) > 60) ds.push(rt([A[k], A[k + 1], A[k + 2]], bg)); }
    ds.sort((p, q) => p - q); const icon = ds.length > 12 ? ds[Math.floor(ds.length * 0.8)] : null;
    // vòng sáng: quét 4 hướng từ giữa mỗi cạnh ra ngoài, nền lân cận = pixel cách 13px; lấy tương phản lớn nhất của dải pixel ngoài mép
    const ring = []; const mid = [[X - x0 + W / 2, 0, 0, 1], [X - x0 + W / 2, h - 1, 0, -1], [0, Y - y0 + H / 2, 1, 0], [w - 1, Y - y0 + H / 2, -1, 0]];
    for (const [sx, sy, dx, dy] of mid) {
      const px = (t) => { const x = Math.round(sx + dx * t), y = Math.round(sy + dy * t), k = (y * w + x) * 4; return [A[k], A[k + 1], A[k + 2]]; };
      const near = px(0); let best = 1; for (let t = 1; t < pad - 2; t++) best = Math.max(best, rt(px(t), near));
      ring.push(+best.toFixed(2));
    }
    return { bg, icon: icon && +icon.toFixed(2), ring: Math.max(...ring), n: ds.length };
  }));
}

(async () => {
  const fs = require("fs"), path = require("path");
  const br = await pp.launch({ executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const agg = new Map(); let cases = 0;
  async function run(vp, th, id, fsz, cb) {
    const p = await br.newPage(); await p.setUserAgent(UA);
    try {
      await p.evaluateOnNewDocument((th, id, fsz, cb, ph) => { localStorage.setItem("theme", th); localStorage.setItem("ng-rp-fs", fsz - 1 < 0 ? "0" : String(fsz)); if (id !== "default") localStorage.setItem("ng-rp-persona", id); if (cb !== "0") localStorage.setItem("ng-cb", "rg"); localStorage.setItem("ng-phone-ui", ph ? "1" : "0"); }, th, id, +fsz, cb, PHONE);
      await p.setViewport({ width: vp[0], height: vp[1], deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await p.goto(BASE + "/ngoaingu/tu-vung/", { waitUntil: "domcontentloaded", timeout: 20000 }); await new Promise((r) => setTimeout(r, 1800));
      await p.waitForSelector(".vs-topic", { timeout: 6000 }).catch(() => {}); await p.evaluate(() => document.querySelector(".vs-topic")?.click());
      await p.waitForSelector(".vc-tile", { timeout: 6000 }).catch(() => {}); await new Promise((r) => setTimeout(r, 900));
      await p.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}.spk-toast{display:none!important}" });
      for (const mode of ["speaking", "loading"]) {
        const boxes = await p.evaluate(pageFn, SEL, mode); await new Promise((r) => setTimeout(r, 200));
        const a = await p.screenshot({ encoding: "base64", type: "png" });
        await p.addStyleTag({ content: ".ic,.vc-tile>svg,.spk-btn>svg{visibility:hidden!important}" }).then(async (h) => { await new Promise((r) => setTimeout(r, 120)); const b = await p.screenshot({ encoding: "base64", type: "png" }); await h.evaluate((n) => n.remove()); const res = await p.evaluate(analyze, a, b, boxes, 2);
          res.forEach((r, k) => { const bx = boxes[k]; if (!bx.ic) return; const need = 4.5; const bad = (r.icon != null && r.icon < need) || r.ring < 3;
            const key = [mode, bx.cls].join("|"); const e = agg.get(key) || { mode, cls: bx.cls, minIcon: 99, minRing: 99, n: 0, worst: "" }; e.n++;
            if (r.icon != null && r.icon < e.minIcon) { e.minIcon = r.icon; e.worstIcon = [vp.join("x"), th, id, "fs" + fsz, "cb" + cb].join(" ") + " bg=" + r.bg; }
            if (r.ring < e.minRing) { e.minRing = r.ring; e.worstRing = [vp.join("x"), th, id, "fs" + fsz, "cb" + cb].join(" "); } void bad; agg.set(key, e); }); });
        if (SHOT && id !== "x") { fs.mkdirSync(SHOT, { recursive: true }); await p.screenshot({ path: path.join(SHOT, [vp.join("x"), th, id, "fs" + fsz, "cb" + cb, mode].join("_") + ".png") }); }
      }
      cases++;
    } catch (e) { console.log("! " + vp + " " + th + " " + id + ": " + e.message.slice(0, 90)); } finally { await p.close(); }
  }
  const jobs = []; for (const vp of VP) for (const th of THEMES) for (const id of IDS) for (const f of FS) for (const cb of CBS) jobs.push([vp, th, id, f, cb]);
  const q = jobs.slice(); await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) await run(...q.shift()); }));
  await br.close();
  let bad = 0;
  for (const e of [...agg.values()].sort((a, b) => a.mode.localeCompare(b.mode))) {
    const fail = e.minIcon < 4.5 || e.minRing < 3; if (fail) bad++;
    console.log((fail ? "✗ " : "✓ ") + e.mode.padEnd(8) + e.cls.padEnd(34) + " icon≥" + e.minIcon + " (" + (e.worstIcon || "-") + ")  ring≥" + e.minRing + " (" + (e.worstRing || "-") + ")  n=" + e.n);
  }
  console.log((bad ? "✗ " + bad + " nhóm vi phạm" : "✓ đạt") + " (" + cases + "/" + jobs.length + " ca)");
  process.exit(bad ? 1 : 0);
})();
