/* Tiền dựng thanh menu chung vào HTML tĩnh (hết trễ + hết CLS) từ MỘT nguồn landing/shared-nav/nav-data.json, dùng đúng hàm dựng của trình duyệt (np-nav-shell.js).
   Việc làm: (1) sinh landing/shared-nav/nav-data.js (np-nav-i18n.js import, không fetch riêng); (2) chèn giữa <!--np-nav:start/end--> ngay sau <body>; (3) nạp np-nav.js sớm trong <head> + modulepreload.
   Chạy: node scripts/build-nav-shell.js           -> nav-data.js + mọi trang landing có np-nav.js (trừ trang app có #vt-stage), idempotent
   Dùng trong bộ sinh trang: const { shellHead, shellBody } = require("../build-nav-shell"); shellHead(active) vào <head>, shellBody(lang, active) ngay sau <body>.
   Sửa nav-data.json xong PHẢI chạy lại lệnh này. */
const fs = require("fs"), path = require("path"), os = require("os");
const ROOT = path.join(__dirname, "..", "landing"), SN = path.join(ROOT, "shared-nav");
const dataJs = () => { const j = JSON.parse(fs.readFileSync(path.join(SN, "nav-data.json"), "utf8")); fs.writeFileSync(path.join(SN, "nav-data.js"), "// SINH TỰ ĐỘNG từ nav-data.json bởi scripts/build-nav-shell.js — đừng sửa tay\nexport default " + JSON.stringify(j) + ";\n"); };
let shellMod = null;
async function load() { // chép module trình duyệt sang .mjs tạm để node import được
  if (shellMod) return shellMod; dataJs();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "npnav-"));
  for (const f of ["np-nav-shell", "np-nav-i18n", "np-nav-mega", "np-nav-icons", "nav-data"]) fs.writeFileSync(path.join(tmp, f + ".mjs"), fs.readFileSync(path.join(SN, f + ".js"), "utf8").replace(/from '(\.\/[\w-]+)\.js'/g, "from '$1.mjs'").replace(/import DATA from '\.\/nav-data\.js'/, "import DATA from './nav-data.mjs'"));
  shellMod = { navHtml: (await import(path.join(tmp, "np-nav-shell.mjs"))).navHtml, tx: (await import(path.join(tmp, "np-nav-i18n.mjs"))).tx };
  fs.rmSync(tmp, { recursive: true, force: true }); return shellMod;   // module đã nạp xong, bỏ bản chép tạm
}
const PRE = ["np-nav-i18n", "nav-data", "np-nav-mega", "np-nav-icons", "np-nav-shell", "np-nav-explore"];
const shellHead = (active) => `<!--np-nav-head:start-->\n<script type="module" src="/shared-nav/np-nav.js" data-active="${active || ""}"></script>\n${PRE.map((f) => `<link rel="modulepreload" href="/shared-nav/${f}.js">`).join("\n")}\n<!--np-nav-head:end-->`;
// chọn giao diện ngay khi dựng (cùng luật getTheme trong np-nav.js) để màu đúng từ khung hình đầu
const INLINE = `<script>!function(){var d=document.documentElement,n=document.getElementById('np-nav'),t=d.dataset.vtTheme;if(t)t=t==='light'?'light':'dark';else{t=d.dataset.theme;if(t!=='light'&&t!=='dark'&&t!=='glass'){try{t=localStorage.getItem('theme')}catch(e){}}if(t==='glass'&&!document.querySelector('meta[name=np-glass]'))t='dark';if(t!=='light'&&t!=='dark'&&t!=='glass')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}n.dataset.th=t;d.classList.add('np-on','np-pad')}()</script>`;
async function shellBodyAsync(lang, active) {
  const m = await load();
  return `<!--np-nav:start-->\n<nav id="np-nav" class="np-nav" aria-label="${m.tx(lang, "nav")}" data-th="dark" data-k="${lang}dark">${m.navHtml(lang, "dark", active || "")}</nav>\n${INLINE}\n<!--np-nav:end-->`;
}
async function apply(html, lang, activeHint) {
  const am = html.match(/<script type="module" src="\/shared-nav\/np-nav\.js" data-active="([^"]*)"><\/script>/) || html.match(/<!--np-nav-head:start-->[\s\S]*?data-active="([^"]*)"/);
  const active = activeHint != null ? activeHint : am ? am[1] : "";
  let s = html.replace(/<!--np-nav-head:start-->[\s\S]*?<!--np-nav-head:end-->\n?/, "").replace(/<script type="module" src="\/shared-nav\/np-nav\.js" data-active="[^"]*"><\/script>/, "")
    .replace(/<link rel="preload" href="\/shared-nav\/nav-data\.json" as="fetch" crossorigin>\n?/, "").replace(/<!--np-nav:start-->[\s\S]*?<!--np-nav:end-->\n?/, "");
  s = s.replace("</head>", () => shellHead(active) + "\n</head>");
  const body = await shellBodyAsync(lang, active);
  return s.replace(/<body[^>]*>/, (b) => b + "\n" + body);
}
async function main() {
  await load(); const files = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!["node_modules", "shared-nav"].includes(e.name)) walk(p); } else if (e.name.endsWith(".html")) files.push(p); } };
  walk(ROOT); let n = 0;
  for (const f of files) {
    const s = fs.readFileSync(f, "utf8"); if (!s.includes("shared-nav/np-nav.js") && !s.includes("np-nav-head:start")) continue; if (s.includes('id="vt-stage"')) continue;
    const lang = (s.match(/<body[^>]*data-lang="(\w+)"/) || s.match(/<html[^>]*lang="(\w+)"/) || [])[1] === "en" ? "en" : "vi";
    const out = await apply(s, lang); if (out !== s) { fs.writeFileSync(f, out); n++; }
  }
  console.log("nav-data.js + tiền dựng menu ->", n, "trang");
}
const cache = {}; // bản đồng bộ cho bộ sinh trang (chạy tiến trình con 1 lần/cặp ngôn ngữ+mục)
const shellBody = (lang, active) => cache[lang + active] || (cache[lang + active] = require("child_process").execFileSync(process.execPath, [__filename, "--emit", lang, active || ""], { encoding: "utf8", maxBuffer: 1 << 24 }));
module.exports = { shellHead, shellBody, apply };
if (process.argv[2] === "--emit") shellBodyAsync(process.argv[3], process.argv[4]).then((h) => process.stdout.write(h));
else
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
