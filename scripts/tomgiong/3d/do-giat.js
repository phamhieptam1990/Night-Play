/* Đo độ giật trang chủ Trại Tôm trên Chrome thật (khoảng 1 phút).
   Chạy: NODE_PATH=<puppeteer-core> node scripts/tomgiong/3d/do-giat.js [http://localhost:8795] [--safari] [--co=1440,390,414]
   --safari: bỏ requestIdleCallback và KHR_parallel_shader_compile (như Safari trên iPhone).
   Đạt: từ lúc tôm hiện, 10 giây: máy tính không khung nào > 50 ms và p95 <= 20 ms; điện thoại (CPU chậm 4 lần) không khung nào > 120 ms;
   độ nét không tự hạ; cuộn nhanh 7 chặng ngay sau khi mở không khựng > 100 ms (máy tính); phóng to lúc bơi vào đều. */
"use strict";
const P = require("puppeteer-core");
const args = process.argv.slice(2), URL0 = (args.find(a => !a.startsWith("--")) || "http://localhost:8795") + "/tomgionghuyhoang/";
const SAFARI = args.includes("--safari");
const CO = { 1440: [1440, 900, 2, false, 1], 390: [390, 844, 3, true, 4], 414: [414, 720, 2, true, 4] };
const chon = (args.find(a => a.startsWith("--co=")) || "--co=1440,390,414").slice(5).split(",");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const loi = [];

async function mo(b, [w, h, d, m, cpu]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: d, isMobile: m, hasTouch: m });
  if (cpu > 1) await (await p.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: cpu });
  p.on("pageerror", e => loi.push(e.message));
  p.on("console", c => c.type() === "error" && loi.push(c.text().slice(0, 200)));
  await p.evaluateOnNewDocument(safari => {
    if (safari) {
      delete window.requestIdleCallback;
      const goc = WebGL2RenderingContext.prototype.getExtension;
      WebGL2RenderingContext.prototype.getExtension = function (n) { return n === "KHR_parallel_shader_compile" ? null : goc.call(this, n); };
    }
    const g = window.__g = { khung: [], hien: 0, co: [], doCo: false };
    let truoc = 0;
    const f = () => {
      const now = performance.now(), ph = document.getElementById("phim"), cv = ph && ph.querySelector("canvas"), c = ph && ph.tom && ph.tom.canh;
      if (truoc) g.khung.push([now, now - truoc, cv ? cv.width : 0]);
      truoc = now;
      if (c && (!g.hien || g.doCo)) {
        const k = +getComputedStyle(cv).opacity > .5 && c.danKhung();
        if (k) { g.hien ||= now; if (g.doCo) g.co.push([now, Math.sqrt(k.w * k.h)]); }
      }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }, SAFARI);
  await p.goto(URL0, { waitUntil: "load" });
  return p;
}

async function do10(b, ten) {
  const p = await mo(b, CO[ten]);
  await p.waitForFunction("window.__g.hien", { timeout: 40000 });
  await sleep(10000);
  const r = await p.evaluate(() => {
    const g = window.__g, sau = g.khung.filter(k => k[0] > g.hien && k[0] <= g.hien + 10000), ms = sau.map(k => k[1]).sort((a, b) => a - b);
    const truoc = g.khung.filter(k => k[0] <= g.hien).map(k => k[1]);
    return { "tôm hiện s": +(g.hien / 1000).toFixed(2), p95: +ms[Math.floor(ms.length * .95)].toFixed(1), max: Math.round(ms[ms.length - 1]), "khung>50": ms.filter(x => x > 50).length,
      "trước đó max": Math.round(Math.max(0, ...truoc)), canvas: sau[0][2] + "->" + sau[sau.length - 1][2] };
  });
  console.log(ten.padEnd(5), JSON.stringify(r));
  await p.close();
}

/* độ đều lúc bơi vào: tốc độ phóng to (d ln cỡ / giây) theo từng 0,25 giây */
async function deu(b, ten) {
  const p = await mo(b, CO[ten]);
  await p.evaluate(() => { window.__g.doCo = true; });
  await p.waitForFunction("window.__g.hien", { timeout: 40000 });
  await sleep(3600);
  const co = await p.evaluate(() => window.__g.co);
  const t0 = co[0][0], toc = [];
  for (let a = 0; a + 250 <= 3000; a += 250) {
    const c = co.filter(x => x[0] - t0 >= a && x[0] - t0 <= a + 250);
    if (c.length > 2) toc.push(Math.log(c[c.length - 1][1] / c[0][1]) / ((c[c.length - 1][0] - c[0][0]) / 1000));
  }
  let nhay = 0;
  for (let i = 1; i < co.length; i++) nhay = Math.max(nhay, Math.abs(Math.log(co[i][1] / co[i - 1][1])));
  const tb = toc.reduce((s, x) => s + x, 0) / toc.length;
  console.log(ten.padEnd(5), "bơi vào: cỡ x" + (co[co.length - 1][1] / co[0][1]).toFixed(2), "| nhịp phóng/0,25s", toc.map(x => x.toFixed(2)).join(" "),
    "| đỉnh/trung bình", (Math.max(...toc) / tb).toFixed(2), "| bước lớn nhất 1 khung " + (nhay * 100).toFixed(1) + "%");
  await p.close();
}

async function cuonNhanh(b, ten) {
  const p = await mo(b, CO[ten]);
  await sleep(700);
  const max = await p.evaluate(() => new Promise(R => {
    const dich = document.querySelectorAll("#phim .chang")[6].getBoundingClientRect().top + scrollY;
    let truoc = performance.now(), worst = 0;
    const t0 = truoc;
    const f = () => {
      const now = performance.now();
      worst = Math.max(worst, now - truoc); truoc = now;
      const k = (now - t0) / 2500;
      scrollTo({ top: dich * Math.min(1, k), behavior: "instant" });
      k < 2 ? requestAnimationFrame(f) : R(Math.round(worst));
    };
    requestAnimationFrame(f);
  }));
  console.log(ten.padEnd(5), "cuộn 7 chặng ngay sau khi mở: khung chậm nhất " + max + " ms");
  await p.close();
}

(async () => {
  const b = await P.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    for (const t of chon) await do10(b, t);
    await deu(b, chon[0]);
    await cuonNhanh(b, chon[0]);
  } finally { await b.close(); }
  console.log("lỗi console:", loi.length ? loi.slice(0, 5) : 0);
})();
