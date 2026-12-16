/* Sinh các trang tĩnh từ tpl*.html + i18n/*.json: landing (VI/EN) và trang Từ vựng riêng (VI/EN). Không sửa tay HTML sinh ra.
   VI: landing/ngoaingu/index.html, landing/ngoaingu/tu-vung/index.html · EN: landing/en/ngoaingu/index.html, landing/en/ngoaingu/vocab/index.html · Trung tâm: landing/ngoaingu/hoc/, landing/en/ngoaingu/learn/ */
const fs = require("fs"),
  path = require("path");
const BCT = require("../bct-badge.js");
const SEO = require("./seo.js");
const root = path.join(__dirname, "..", "..");
const dataDir = path.join(root, "landing", "ngoaingu", "data");
const count = (l) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir, "lessons." + l + ".json"), "utf8")).situations.length;
  } catch (e) {
    return 0;
  }
};
const VOCAB = { vi: "/ngoaingu/tu-vung/", en: "/en/ngoaingu/vocab/" };
const PLAN = { vi: "/ngoaingu/lo-trinh/", en: "/en/ngoaingu/plans/" };
const SIT = { vi: "/ngoaingu/tinh-huong/", en: "/en/ngoaingu/situations/" };
const TRY = { vi: "/ngoaingu/hoc-cung-ai/", en: "/en/ngoaingu/learn-with-ai/" };
const PAY = { vi: "/ngoaingu/goi-ai/", en: "/ngoaingu/goi-ai/?lang=en" };   // trang mua gói AI (một trang, hai ngôn ngữ)
const HOC = { vi: "/ngoaingu/hoc/", en: "/en/ngoaingu/learn/" };
const SOON = { vi: "/ngoaingu/sap-ra-mat/", en: "/en/ngoaingu/coming-soon/" };
const CERT = { vi: "/ngoaingu/chung-chi/", en: "/en/ngoaingu/certificate/" };   // trang xác minh chứng chỉ (tpl-cert.html)
const TOOLS = { vi: "/ngoaingu/cong-cu/", en: "/en/ngoaingu/tools/" };   // trang Công cụ (tpl-tools.html)
const LISTEN = { vi: "/ngoaingu/luyen-nghe/", en: "/en/ngoaingu/listening/" };   // trang Luyện nghe (tpl-listen.html)
const READ = { vi: "/ngoaingu/luyen-doc/", en: "/en/ngoaingu/reading/" };   // trang Luyện đọc (tpl-read.html)
const PLACE = { vi: "/ngoaingu/kiem-tra-trinh-do/", en: "/en/ngoaingu/placement-test/" };   // trang Kiểm tra trình độ (tpl-place.html)
const SRC = { vi: "/ngoaingu/nguon-du-lieu/", en: "/en/ngoaingu/sources/" };
let COUNT = {},
  TOPICS = [];
try {
  TOPICS = JSON.parse(fs.readFileSync(path.join(dataDir, "vocab", "topics.json"), "utf8")).topics;
} catch (e) {}
try {
  COUNT = JSON.parse(fs.readFileSync(path.join(dataDir, "dict", "meta.json"), "utf8")).count || {};
} catch (e) {}
/* CSS mobile m-*.css (khung chung P1 + mỗi trang): m-tokens ngay sau landing.css, m-base/m-header + tệp m-pages/*.json (khoá = tên tpl, "*" = mọi trang) ngay TRƯỚC persona-theme.css để persona vẫn thắng */
const MP = {};
try {
  const md = path.join(__dirname, "m-pages");
  for (const f of fs.readdirSync(md).filter((x) => x.endsWith(".json")).sort())
    for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(path.join(md, f), "utf8")))) MP[k] = (MP[k] || []).concat(v);
} catch (e) {}
const link = (f) => `<link rel="stylesheet" href="/ngoaingu/css/${f}">`;
function mobileCss(html, tplName) {
  const files = [...new Set([...(MP["*"] || []), ...(MP[tplName] || [])])];
  html = html.replace(/(<link rel="stylesheet" href="\/lp\/landing\.css">)/, `$1\n${link("m-tokens.css")}`);
  const block = files.map(link).join("\n") + "\n";
  html = /<link rel="stylesheet" href="\/ngoaingu\/css\/persona-theme\.css">/.test(html)
    ? html.replace(/(<link rel="stylesheet" href="\/ngoaingu\/css\/persona-theme\.css">)/, block + "$1")
    : html.replace("</head>", block + "</head>");
  html = html.replace("</head>", `${link("m-fs.css")}\n${link("m-app.css")}\n${link("m-nav.css")}\n${link("m-flat.css")}\n<script src="/ngoaingu/js/m-fs.js" defer></script>\n<script src="/ngoaingu/js/m-app.js" defer></script>\n<script src="/ngoaingu/js/m-pagebar.js" defer></script>\n<script src="/ngoaingu/js/m-lang.js" defer></script>\n<script src="/ngoaingu/js/m-nav.js" defer></script>\n<script src="/ngoaingu/js/m-me.js" defer></script>\n<script src="/ngoaingu/js/m-focus.js" defer></script>\n<script src="/ngoaingu/js/m-bar-bottom.js" defer></script>\n<script type="module" src="/ngoaingu/js/m-dict-fs.js"></script>\n</head>`);   // màn hình riêng toàn màn hình dùng chung (mFs)
  { const last = [...html.matchAll(/<!--m-last:([\w.-]+)-->\n?/g)].map((m) => m[1]);   // CSS thiết kế mobile v3 của trang: nạp SAU CÙNG (sau m-flat.css)
    html = html.replace(/<!--m-last:[\w.-]+-->\n?/g, "");
    if (last.length) html = html.replace("</head>", last.map((f) => link(f)).join("\n") + "\n</head>"); }
  /* theme "Neon Glass" theo linh vật (m-pages/pn.json): CSS nạp SAU m-flat + CSS v3 của trang để thắng; JS vật thể hero (docs/NGOAINGU-PERSONA-NEON.md) */
  if (MP["$last"]) html = html.replace("</head>", MP["$last"].map((f) => link(f)).join("\n") + "\n" + (MP["$js"] || []).map((f) => `<script src="/ngoaingu/js/${f}" defer></script>`).join("\n") + "\n</head>");
  { const end = [...html.matchAll(/<!--m-end:([\w.-]+)-->\n?/g)].map((m) => m[1]);   // CSS nạp SAU CÙNG hẳn (sau theme Neon Glass): lớp kính bổ sung của trang tay vá
    html = html.replace(/<!--m-end:[\w.-]+-->\n?/g, "");
    if (end.length) html = html.replace("</head>", end.map((f) => link(f)).join("\n") + "\n</head>"); }
  return html.replace('name="viewport" content="width=device-width,initial-scale=1"', 'name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"');   // safe-area (tai thỏ) cho env(safe-area-inset-*)
}
const PAGES = [
  { cur: "learn", tpl: "tpl.html", out: { vi: "landing/ngoaingu/index.html", en: "landing/en/ngoaingu/index.html" } },
  { cur: "vocab", tpl: "tpl-vocab.html", out: { vi: "landing/ngoaingu/tu-vung/index.html", en: "landing/en/ngoaingu/vocab/index.html" }, vocab: true },
  { cur: "plan", tpl: "tpl-plan.html", out: { vi: "landing/ngoaingu/lo-trinh/index.html", en: "landing/en/ngoaingu/plans/index.html" } },
  { cur: "sit", tpl: "tpl-sit.html", out: { vi: "landing/ngoaingu/tinh-huong/index.html", en: "landing/en/ngoaingu/situations/index.html" } },
  { cur: "hub", tpl: "tpl-hoc.html", out: { vi: "landing/ngoaingu/hoc/index.html", en: "landing/en/ngoaingu/learn/index.html" } },
  { cur: "listen", tpl: "tpl-listen.html", out: { vi: "landing/ngoaingu/luyen-nghe/index.html", en: "landing/en/ngoaingu/listening/index.html" } },
  { cur: "read", tpl: "tpl-read.html", out: { vi: "landing/ngoaingu/luyen-doc/index.html", en: "landing/en/ngoaingu/reading/index.html" } },
  { cur: "place", tpl: "tpl-place.html", out: { vi: "landing/ngoaingu/kiem-tra-trinh-do/index.html", en: "landing/en/ngoaingu/placement-test/index.html" } },
  { cur: "tools", tpl: "tpl-tools.html", out: { vi: "landing/ngoaingu/cong-cu/index.html", en: "landing/en/ngoaingu/tools/index.html" } },
  { tpl: "tpl-try.html", out: { vi: "landing/ngoaingu/hoc-cung-ai/index.html", en: "landing/en/ngoaingu/learn-with-ai/index.html" } },
  { tpl: "tpl-soon.html", out: { vi: "landing/ngoaingu/sap-ra-mat/index.html", en: "landing/en/ngoaingu/coming-soon/index.html" } },
  { tpl: "tpl-cert.html", out: { vi: "landing/ngoaingu/chung-chi/index.html", en: "landing/en/ngoaingu/certificate/index.html" } },
  { tpl: "tpl-sources.html", out: { vi: "landing/ngoaingu/nguon-du-lieu/index.html", en: "landing/en/ngoaingu/sources/index.html" } },
];
for (const pg of PAGES) {
  if (process.env.ONLY && !pg.tpl.includes(process.env.ONLY)) continue;   // ONLY=listen node build.js: chỉ sinh trang khớp (không đụng trang đã vá tay)
  const tpl = fs.readFileSync(path.join(__dirname, pg.tpl), "utf8");
  for (const l of ["vi", "en"]) {
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, "i18n", l + ".json"), "utf8"));
    d.ogloc = l === "vi" ? "vi_VN" : "en_US";
    d.vocab_path = VOCAB[l];
    d.other_vocab = VOCAB[l === "vi" ? "en" : "vi"];
    d["n.topics"] = String(TOPICS.length);
    d["n.words"] = String(TOPICS.reduce((a, t) => a + t.words.en.length, 0));
    d.sit_path = SIT[l];
    d.other_sit = SIT[l === "vi" ? "en" : "vi"];
    d.plan_path = PLAN[l];
    d.pay_path = PAY[l];
    d.other_plan = PLAN[l === "vi" ? "en" : "vi"];
    d.try_path = TRY[l];
    d.other_try = TRY[l === "vi" ? "en" : "vi"];
    d.hoc_path = HOC[l];
    d.other_hoc = HOC[l === "vi" ? "en" : "vi"];
    d.soon_path = SOON[l];
    d.other_soon = SOON[l === "vi" ? "en" : "vi"];
    d.cert_path = CERT[l];
    d.other_cert = CERT[l === "vi" ? "en" : "vi"];
    d.tools_path = TOOLS[l];
    d.other_tools = TOOLS[l === "vi" ? "en" : "vi"];
    d.listen_path = LISTEN[l];
    d.other_listen = LISTEN[l === "vi" ? "en" : "vi"];
    d.read_path = READ[l];
    d.other_read = READ[l === "vi" ? "en" : "vi"];
    d.place_path = PLACE[l];
    d.other_place = PLACE[l === "vi" ? "en" : "vi"];
    d.sources_path = SRC[l];
    d.other_sources = SRC[l === "vi" ? "en" : "vi"];
    for (const k of ["en", "ja", "ko"]) d["n." + k] = (COUNT[k] || 0).toLocaleString(l === "vi" ? "vi-VN" : "en-US");
    if (pg.vocab) d.path = d.path; /* trang từ vựng dùng path của landing cho liên kết "Luyện nói"; canonical dùng vocab_path */
    for (const k of ["en", "ja", "ko"]) d["count." + k] = count(k);
    for (const k of Object.keys(d)) if (typeof d[k] === "string") d[k] = d[k].replace(/\{\{(n\.\w+)\}\}/g, (m, kk) => d[kk]);
    /* Menu chính DUY NHẤT cho mọi trang Ngoại Ngữ (cùng mục, cùng thứ tự); trang hiện tại được đánh dấu */
    const NAV = [["hub", HOC[l], "nav.learnhub"], ["learn", d.path, "nav.learn"], ["plan", PLAN[l], "nav.plan"], ["sit", SIT[l], "nav.sitlib"], ["vocab", VOCAB[l], "nav.vocab"], ["listen", LISTEN[l], "nav.listen"], ["read", READ[l], "nav.read"], ["place", PLACE[l], "nav.place"], ["tools", TOOLS[l], "nav.tools"], ["pay", PAY[l], "nav.pay"], ["faq", d.path + "#hoidap", "nav.faq"]];
    const navHtml = NAV.map(([k, h, t]) => `<a href="${h}"${k === pg.cur ? ' aria-current="page" class="cur"' : ""}>${d[t]}</a>`).join("");
    const html = tpl.replace("<!--NAV-->", navHtml).replace(/\{\{([\w.]+)\}\}/g, (m, k) => {
      if (!(k in d)) throw new Error("thiếu khoá " + k + " ở " + l);
      if (/_html$/.test(k)) return String(d[k]);   // khoá *_html: chèn HTML thô (link trong chữ i18n), nội dung do ta soạn
      return String(d[k]).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    });
    const html2 = SEO.build(mobileCss(html, pg.tpl).replace(/(<p class="copy">[\s\S]*?<\/p>)/, (m) => m + BCT(l)), l, pg);   // logo Bộ Công Thương dưới dòng ©
    const out = path.join(root, pg.out[l]);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html2);
    console.log("✓", pg.out[l]);
  }
}
