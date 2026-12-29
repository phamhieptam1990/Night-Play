/* Sinh các trang Tin học: head/CSS/JS dùng vỏ Ngoại Ngữ (cắt từ landing/ngoaingu/cong-cu/index.html), header/footer RIÊNG do th-chrome.js sinh. Cùng toàn bộ CSS/JS Ngoại Ngữ (cỡ chữ, sáng/tối, linh vật, menu, thanh đáy, mù màu...).
   Chạy sau khi build.js sinh lại cong-cu:  node scripts/ngoaingu/build-tinhoc.js [all | lop-N ...]   (không đối số = all)
   Sinh: landing/tinhoc/index.html (cổng chọn lớp) + landing/tinhoc/lop-N/index.html (lớp 1, 3..12; lớp 2 không có).
   Lớp có config.house (lớp 1) dùng mẫu landing/tinhoc/be/core/house.html (căn nhà 3D) thay cho khung Phòng Lab. Lớp chưa có lop-N/config.js thì tạo cấu hình rỗng "Sắp có".
   KHÔNG sửa tay HTML sinh ra. Phần riêng: tin-hoc/engine/{css,js,widgets,img} dùng chung, tin-hoc/lop-N/{config.js,intro.js,lessons/,img/} theo lớp. Widget/CSS widget tải theo config.widgets. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const chrome = require("./th-chrome.js");
const { shellHead, shellBody } = require("../build-nav-shell");
const root = path.join(__dirname, "..", "..");
const TH = path.join(root, "landing/tinhoc");
const src = fs.readFileSync(path.join(root, "landing/ngoaingu/cong-cu/index.html"), "utf8");
const E = "/tinhoc/engine/", BASE = "/tinhoc/", GRADES = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const CSS = ["th-base", "th-lab", "th-play", "th-learn", "th-learn-fx", "th-pro", "th-open", "th-fx", "th-w-common", "th-w-common-2", "@wcss", "th-iso", "th-motion", "th-ui", "th-dark", "th-color", "th-glass", "th-planets", "th-desk-fx", "th-big", "th-stage", "th-cine", "th-shape", "th-hue", "th-list", "th-gate", "th-gate-feat", "th-age-teen", "th-age-mid", "th-age-kid", "th-chrome", "th-sheet", "th-dial", "th-settings", "th-home"];
const WCSS = { vecedit: "th-w-vec", cells: "th-w-cells", color: "th-w-color", reveal: "th-w-info", timeline: "th-w-info", calc: "th-w-calc", stepguide: "th-w-calc", truth: "th-w-truth", pipe: "th-w-pipe", units: "th-w-pipe", bits: "th-w-bits", divide2: "th-w-bits", binadd: "th-w-bits", shapes: "th-w-shapes", star: "th-w-shapes", sortmatch: "th-w-sort", "quiz-pick": "th-w-sort", keyboard: "th-w-input", mouse: "th-w-input", maze: "th-w-maze", pyrun: "th-w-py", trace: "th-w-py", wire: "th-w-wire", catch: "th-w-catch", assemble: "th-w-asm", netsim: "th-w-net", slidefx: "th-w-fx", flow: "th-w-flow", varroom: "th-w-var", story: "th-w-story" };
/* JS phụ nạp TRƯỚC widget (bộ thông dịch Python dùng chung cho pyrun + trace) */
const WJS = { vecedit: ["th-vec-ui", "th-vec-nodes"], truth: ["th-truth-draw"], pyrun: ["th-py-lex", "th-py-fstr", "th-py-parse", "th-py-lib", "th-py-built", "th-py-eval", "th-py-hl", "th-py-ui"], trace: ["th-py-lex", "th-py-fstr", "th-py-parse", "th-py-lib", "th-py-built", "th-py-eval", "th-py-hl", "th-py-ui"] };
const profileOf = (g) => (g <= 5 ? "kid" : g <= 9 ? "mid" : "teen");
const ACCENT_BOOK = "Kết nối tri thức với cuộc sống";

function stubConfig(g) {
  return `/* Cấu hình Tin học lớp ${g}: TRỐNG ("Sắp có"). Điền theo docs/PLAN-TINHOC-MOI-LOP.md mục 5-6 (mục lục theo SGK, widgets, READY). Mẫu đầy đủ: docs/tinhoc-notes/_template-config.js */
TH.registerClass({
  id: "lop-${g}",
  grade: ${g},
  name: "Tin học ${g}",
  profile: "${profileOf(g)}",
  book: "${ACCENT_BOOK}",
  defaultMascot: "cyber-fox",
  seo: { title: "Tin học ${g} tương tác (sắp có) | Học Vui Ngoại Ngữ", description: "Tin học ${g} tương tác với hình động và thao tác chạm đang được chuẩn bị." },
  widgets: [],
  READY: [],
  tracks: null,
  topics: [],
  copyright: "Nội dung diễn đạt lại theo chương trình Tin học ${g}; hình minh họa tự vẽ. Tham khảo: SGK Tin học ${g} – ${ACCENT_BOOK}.",
});
`;
}
/* đọc cấu hình lớp: chạy config.js trong vm với TH giả */
function loadConfig(g) {
  const f = path.join(TH, "lop-" + g, "config.js");
  if (!fs.existsSync(f)) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, stubConfig(g)); }
  let c = null;
  vm.runInNewContext(fs.readFileSync(f, "utf8"), { TH: { registerClass: (x) => (c = x) } });
  return c;
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function page(o) {
  let head = src.slice(0, src.indexOf("</head>")).replace('<html lang="vi" data-app="hub">', `<html lang="vi" data-app="hub" data-persona="cyber-fox" data-th="1"${o.cls ? ` data-th-class="${o.cls}"` : ""} data-th-profile="${o.profile}">`)
    .replace('<script src="/ngoaingu/js/persona-theme.js"></script>', `<script src="/ngoaingu/js/th-personas.js"></script><script src="${E}js/th-persona.js"></script>`);
  head = head.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(o.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(o.desc)}">`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="https://nightplay.vn${o.url}">`)
    .replace(/<link rel="alternate"[^>]*>\n?/g, "").replace(/<meta property="og:[^>]*>/g, "").replace(/<meta name="twitter:[^>]*>/g, "")
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "").replace(/\n{2,}/g, "\n");
  const wcss = [...new Set((o.widgets || []).map((w) => WCSS[w]).filter(Boolean))];
  const own = CSS.flatMap((f) => (f === "@wcss" ? wcss : [f])).map((f) => `<link rel="stylesheet" href="${E}css/${f}.css">`).join("\n");
  const robots = o.noindex ? '<meta name="robots" content="noindex,follow">\n' : "";
  head += `\n${own}\n${robots}<meta property="og:title" content="${esc(o.ogTitle)}"><meta property="og:description" content="${esc(o.desc)}">\n`;
  const co = { cls: o.cls, grade: o.cls ? +o.cls.replace(/\D/g, "") : null, copyright: o.copyright, classes: GRADES.map((g) => ({ g, id: "lop-" + g, ready: !!(cfgs[g].READY || []).length })) };
  if (o.gate) head += `<link rel="stylesheet" href="/shared-nav/np-nav.css">\n<link rel="stylesheet" href="${E}css/th-nav.css">\n${shellHead("tinhoc")}\n`;
  const hdr = o.gate ? shellBody("vi", "tinhoc").trim() + "\n" + chrome.miniHeader() : chrome.header(co), ftr = chrome.footer(co);
  const js = ["th-icons", "th-core", "th-select", ...(o.cfgs || []).map((p) => "@" + p), "th-data", "th-progress", "th-fx", "th-sfx", "th-music-scenes", "th-music-synth", "th-music", "th-motion", "th-infos", "th-objects", "th-planets-a", "th-planets-b", "th-planets", "th-lab-pos", "th-map-zoom", "th-age",
    ...(o.cls ? ["th-lab", "th-open", "th-stage", "th-memo", "th-ask", "th-play", "th-learn", "th-app", "th-desk-fx"] : ["th-gate"]), "th-chrome", "th-sheet", "th-dial", "th-settings", "th-home"];
  const tags = js.map((f) => (f[0] === "@" ? `<script src="${BASE}${f.slice(1)}"></script>` : `<script src="${E}js/${f}.js"></script>`));
  const wjs = [...new Set((o.widgets || []).flatMap((w) => WJS[w] || []))].map((f) => `<script src="${E}js/${f}.js"></script>`);
  const wt = wjs.concat((o.widgets || []).map((w) => `<script src="${E}widgets/${w}.js"></script>`));
  return `${head}</head>
<body data-lang="vi" class="vp thpg${o.gate ? " th-gatepg" : ""}">
<a class="skip" href="#main">Bỏ qua tới nội dung</a>
${hdr}
<main id="main">
<section class="th-hero" id="top"><div class="wrap"><p class="vp-crumb">${o.crumb}</p><h1>${o.h1}</h1>
<p class="lead">${o.lead}</p></div></section>
<section class="th-body"><div class="wrap"><div id="thApp" class="th-app"><div class="ng-loader" role="status"><span>Đang tải…</span><span class="dots"></span></div></div></div></section>
</main>
${ftr}
<script src="/shared/tts.js"></script>
<script src="/ngoaingu/js/theme-lang.js"></script><script src="/ngoaingu/js/net-flaky.js" defer></script>
${tags.concat(wt).join("\n")}
<script type="module" src="${E}js/th-voice.js"></script>
<script type="module" src="${E}js/th-boot.js"></script>
<script src="/shared/track.js"></script><script src="/shared/track-site.js" data-site="ngoaingu"></script>
</body>
</html>
`;
}

const arg = process.argv.slice(2).filter((a) => a !== "all"), want = arg.length ? arg.map((a) => +a.replace(/\D/g, "")) : GRADES;
const cfgs = {};
GRADES.forEach((g) => (cfgs[g] = loadConfig(g)));
for (const g of want) {
  const c = cfgs[g], soon = !(c.READY || []).length, d = path.join(TH, "lop-" + g);
  if (c.house) {
    const tpl = fs.readFileSync(path.join(TH, "be/core/house.html"), "utf8");
    fs.writeFileSync(path.join(d, "index.html"), tpl.replace(/\{title\}/g, esc(c.seo.title)).replace(/\{desc\}/g, esc(c.seo.description)));
    continue;
  }
  const html = page({ cls: c.id, profile: c.profile, widgets: c.widgets, short: c.name, url: `${BASE}${c.id}/`, title: c.seo.title, desc: c.seo.description, ogTitle: c.name + " tương tác", noindex: soon,
    cfgs: [`${c.id}/config.js`, ...(fs.existsSync(path.join(d, "intro.js")) ? [`${c.id}/intro.js`] : [])],
    crumb: `<a href="/hoc/">Học Vui</a> / <a href="${BASE}">Tin học</a> / ${c.name}`, h1: `${c.name} tương tác`,
    lead: "Chạm, kéo, bấm từng bước để hiểu bài; làm câu hỏi để kiểm tra.", copyright: c.copyright });
  fs.writeFileSync(path.join(d, "index.html"), html);
}
/* cổng chọn lớp: nạp cấu hình của mọi lớp (nhỏ) để đếm bài */
const gate = page({ gate: true, profile: "teen", widgets: [], short: "Tin học", url: BASE, title: "Tin học lớp 1 và 3–12 tương tác: chọn lớp | Học Vui Ngoại Ngữ",
  desc: "Học Tin học lớp 1 và 3–12 qua hình động và thao tác chạm; lớp 1 là chương trình làm quen do Học Vui biên soạn. Chọn lớp để bắt đầu.", ogTitle: "Tin học tương tác lớp 1 và 3–12",
  cfgs: GRADES.map((g) => `lop-${g}/config.js`), crumb: '<a href="/hoc/">Học Vui</a> / Tin học', h1: "Tin học tương tác, chọn lớp",
  lead: "Chọn lớp của em để vào Phòng Lab và các bài học.", copyright: "Nội dung diễn đạt lại theo chương trình Tin học; hình minh họa tự vẽ. Tham khảo: SGK Tin học – Kết nối tri thức với cuộc sống." });
fs.writeFileSync(path.join(TH, "index.html"), gate);
console.log("ok: cổng + " + want.map((g) => "lop-" + g).join(" "));
