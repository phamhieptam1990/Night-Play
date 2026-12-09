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
const TRY = { vi: "/ngoaingu/hoc-thu/", en: "/en/ngoaingu/try/" };
const PAY = { vi: "/ngoaingu/goi-ai/", en: "/ngoaingu/goi-ai/?lang=en" };   // trang mua gói AI (một trang, hai ngôn ngữ)
const HOC = { vi: "/ngoaingu/hoc/", en: "/en/ngoaingu/learn/" };
const SOON = { vi: "/ngoaingu/sap-ra-mat/", en: "/en/ngoaingu/coming-soon/" };
const CERT = { vi: "/ngoaingu/chung-chi/", en: "/en/ngoaingu/certificate/" };   // trang xác minh chứng chỉ (tpl-cert.html)
const SRC = { vi: "/ngoaingu/nguon-du-lieu/", en: "/en/ngoaingu/sources/" };
let COUNT = {},
  TOPICS = [];
try {
  TOPICS = JSON.parse(fs.readFileSync(path.join(dataDir, "vocab", "topics.json"), "utf8")).topics;
} catch (e) {}
try {
  COUNT = JSON.parse(fs.readFileSync(path.join(dataDir, "dict", "meta.json"), "utf8")).count || {};
} catch (e) {}
const PAGES = [
  { cur: "learn", tpl: "tpl.html", out: { vi: "landing/ngoaingu/index.html", en: "landing/en/ngoaingu/index.html" } },
  { cur: "vocab", tpl: "tpl-vocab.html", out: { vi: "landing/ngoaingu/tu-vung/index.html", en: "landing/en/ngoaingu/vocab/index.html" }, vocab: true },
  { cur: "plan", tpl: "tpl-plan.html", out: { vi: "landing/ngoaingu/lo-trinh/index.html", en: "landing/en/ngoaingu/plans/index.html" } },
  { cur: "sit", tpl: "tpl-sit.html", out: { vi: "landing/ngoaingu/tinh-huong/index.html", en: "landing/en/ngoaingu/situations/index.html" } },
  { cur: "hub", tpl: "tpl-hoc.html", out: { vi: "landing/ngoaingu/hoc/index.html", en: "landing/en/ngoaingu/learn/index.html" } },
  { tpl: "tpl-try.html", out: { vi: "landing/ngoaingu/hoc-thu/index.html", en: "landing/en/ngoaingu/try/index.html" } },
  { tpl: "tpl-soon.html", out: { vi: "landing/ngoaingu/sap-ra-mat/index.html", en: "landing/en/ngoaingu/coming-soon/index.html" } },
  { tpl: "tpl-cert.html", out: { vi: "landing/ngoaingu/chung-chi/index.html", en: "landing/en/ngoaingu/certificate/index.html" } },
  { tpl: "tpl-sources.html", out: { vi: "landing/ngoaingu/nguon-du-lieu/index.html", en: "landing/en/ngoaingu/sources/index.html" } },
];
for (const pg of PAGES) {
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
    d.sources_path = SRC[l];
    d.other_sources = SRC[l === "vi" ? "en" : "vi"];
    for (const k of ["en", "ja", "ko"]) d["n." + k] = (COUNT[k] || 0).toLocaleString(l === "vi" ? "vi-VN" : "en-US");
    if (pg.vocab) d.path = d.path; /* trang từ vựng dùng path của landing cho liên kết "Luyện nói"; canonical dùng vocab_path */
    for (const k of ["en", "ja", "ko"]) d["count." + k] = count(k);
    for (const k of Object.keys(d)) if (typeof d[k] === "string") d[k] = d[k].replace(/\{\{(n\.\w+)\}\}/g, (m, kk) => d[kk]);
    /* Menu chính DUY NHẤT cho mọi trang Ngoại Ngữ (cùng mục, cùng thứ tự); trang hiện tại được đánh dấu */
    const NAV = [["hub", HOC[l], "nav.learnhub"], ["learn", d.path, "nav.learn"], ["plan", PLAN[l], "nav.plan"], ["sit", SIT[l], "nav.sitlib"], ["vocab", VOCAB[l], "nav.vocab"], ["pay", PAY[l], "nav.pay"], ["faq", d.path + "#hoidap", "nav.faq"]];
    const navHtml = NAV.map(([k, h, t]) => `<a href="${h}"${k === pg.cur ? ' aria-current="page" class="cur"' : ""}>${d[t]}</a>`).join("");
    const html = tpl.replace("<!--NAV-->", navHtml).replace(/\{\{([\w.]+)\}\}/g, (m, k) => {
      if (!(k in d)) throw new Error("thiếu khoá " + k + " ở " + l);
      return String(d[k]).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    });
    const html2 = SEO.build(html.replace(/(<p class="copy">[\s\S]*?<\/p>)/, (m) => m + BCT(l)), l, pg);   // logo Bộ Công Thương dưới dòng ©
    const out = path.join(root, pg.out[l]);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html2);
    console.log("✓", pg.out[l]);
  }
}
