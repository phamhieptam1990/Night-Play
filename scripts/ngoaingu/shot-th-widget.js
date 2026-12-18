/* CHỤP MỘT WIDGET TIN HỌC TRONG TRANG BÀI THẬT (lop-10/#b04): mở bài, nạp CSS (theo map WCSS trong build-tinhoc.js) + JS của widget, mount vào .th-wbox, chụp ảnh.
   Chạy: NODE_PATH=<puppeteer-core> node scripts/ngoaingu/shot-th-widget.js <widget> '<paramsJSON>' [--theme=light|dark] [--fs=1..4] [--w=375|1100]
         [--base=http://localhost:3000] [--out=/đường/dẫn.png] [--lesson=lop-10/#b04] [--js=th-py-lex,th-py-ui] (js phụ trong engine/js) [--click=sel]… [--eval=js]… [--check]
   Máy chủ phải phục vụ landing/ + shared/ (vd node server/server.js hoặc máy chủ tĩnh thay thế). --check: in kích thước khung widget và cảnh báo nếu tràn vùng nhìn/cuộn lồng.
   Mặc định tạo thư mục ảnh ./th-shots/<widget>-<theme>-fs<N>-<w>.png. In JSON { bg, wbox, overflow }. */
const pp = require("puppeteer-core"), fs = require("fs"), path = require("path");
const A = process.argv.slice(2), opt = (k, d) => { const a = A.find((x) => x.startsWith("--" + k + "=")); return a ? a.slice(k.length + 3) : d; };
const many = (k) => A.filter((x) => x.startsWith("--" + k + "=")).map((x) => x.slice(k.length + 3));
const pos = A.filter((x) => !x.startsWith("--")), name = pos[0];
if (!name) { console.log("Cách dùng: node scripts/ngoaingu/shot-th-widget.js <widget> '<paramsJSON>' [--theme=light|dark] [--fs=1..4] [--w=375|1100] [--base=…] [--out=…]"); process.exit(2); }
const params = pos[1] ? JSON.parse(pos[1]) : {};
const BASE = opt("base", process.env.BASE || "http://localhost:3000"), THEME = opt("theme", "light"), FS = opt("fs", "1"), W = +opt("w", "375");
const H = W <= 600 ? 553 : 800, LESSON = opt("lesson", "lop-10/#b04"), CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ENG = path.join(__dirname, "../../landing/tinhoc/engine/");
const bt = fs.readFileSync(path.join(__dirname, "build-tinhoc.js"), "utf8");
const wcss = (bt.match(/const WCSS = \{([^}]*)\}/) || [])[1] || "";
const cssName = (new RegExp('"?' + name.replace(/[-]/g, "\\-") + '"?\\s*:\\s*"([^"]+)"').exec(wcss) || [])[1];
const out = opt("out", path.join("th-shots", `${name}-${THEME}-fs${FS}-${W}.png`));
fs.mkdirSync(path.dirname(out), { recursive: true });
(async () => {
  const b = await pp.launch({ executablePath: CHROME, headless: "new" }), p = await b.newPage(), errs = [];
  await p.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: W <= 600, hasTouch: W <= 600 });
  p.on("pageerror", (e) => errs.push(e.message));
  await p.evaluateOnNewDocument((t, f) => { localStorage.setItem("theme", t); localStorage.setItem("ng-rp-fs", f); localStorage.setItem("ng-rp-age", "teen"); }, THEME, FS);
  await p.goto(`${BASE}/tinhoc/${LESSON}`, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 900));
  /* trang lop-N chưa build lại có thể thiếu css chung mới: bù cho đủ */
  for (const c of ["th-w-common", "th-w-common-2"]) if (!(await p.$(`link[href$="${c}.css"]`)) && fs.existsSync(`${ENG}css/${c}.css`)) await p.addStyleTag({ url: `/tinhoc/engine/css/${c}.css` });
  if (cssName) await p.addStyleTag({ url: `/tinhoc/engine/css/${cssName}.css` });
  else console.log("(không thấy CSS riêng cho widget trong WCSS)");
  for (const j of opt("js", "").split(",").filter(Boolean)) await p.addScriptTag({ content: fs.readFileSync(`${ENG}js/${j}.js`, "utf8") });
  await p.addScriptTag({ content: fs.readFileSync(`${ENG}widgets/${name}.js`, "utf8") });
  await p.evaluate((n, prm) => {
    const host = document.querySelector(".th-wbox");
    host.textContent = ""; host.hidden = false;
    window.EV = [];
    window.WGT = TH.mountWidget(n, host, prm, { fx: TH.fx, emit: (t, d) => window.EV.push([t, d]), ok() {}, no() {}, say() {}, sfx() {}, profile: "teen",
      fs: () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ng-fs")) || 1 });
  }, name, params);
  for (const c of many("click")) { await p.click(c).catch(() => console.log("click lỗi:", c)); await new Promise((r) => setTimeout(r, 250)); }
  for (const e of many("eval")) await p.evaluate(e);
  await new Promise((r) => setTimeout(r, 500));
  const info = await p.evaluate(() => {
    const e = document.querySelector(".th-wbox"), r = e.getBoundingClientRect(), pl = document.querySelector(".th-play"), pr = pl ? pl.getBoundingClientRect() : r;
    return { bg: getComputedStyle(document.body).backgroundColor, wbox: [Math.round(r.top), Math.round(r.bottom), Math.round(r.width)], panelBottom: Math.round(pr.bottom),
      viewH: innerHeight, scrollInPanel: pl ? pl.scrollHeight > pl.clientHeight + 1 : false, innerScroll: [...e.querySelectorAll("*")].some((x) => x.scrollHeight > x.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(x).overflowY)) };
  });
  await p.screenshot({ path: out });
  console.log(JSON.stringify({ out, ...info, errs }));
  if (A.includes("--check") && (info.scrollInPanel || info.innerScroll)) console.log("CẢNH BÁO: widget cao hơn vùng panel (panel phải cuộn) hoặc có cuộn lồng");
  await b.close();
})();
