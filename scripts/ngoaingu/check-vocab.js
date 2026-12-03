/* Bộ thử tra từ (flow GĐ 4b): ≥300 từ mỗi ngôn ngữ — từ thông dụng, từ hiếm, dạng chia, sai chính tả, romaji/romanization, tra ngược tiếng Việt.
   Đạt khi: tỷ lệ có kết quả hoặc gợi ý >= 95%, không lần nào ném lỗi, độ trễ trung vị < 200 ms sau khi mảnh đã tải.
   Chạy OFFLINE (chặn mọi API trực tuyến) để đo riêng gói từ điển. Dùng: NODE_PATH=<thư mục puppeteer-core> node scripts/ngoaingu/check-vocab.js */
const fs = require("fs"),
  path = require("path"),
  http = require("http");
const puppeteer = require("puppeteer-core");
const root = path.join(__dirname, "..", "..");
const D = path.join(root, "landing", "ngoaingu", "data");
const dict = (n) => JSON.parse(fs.readFileSync(path.join(D, "dict", n), "utf8"));
const meta = dict("meta.json"),
  topics = JSON.parse(fs.readFileSync(path.join(D, "vocab", "topics.json"), "utf8")).topics,
  tk = JSON.parse(fs.readFileSync(path.join(D, "vocab", "topics-ja-ko.json"), "utf8"));
let seed = 7;
const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const pick = (a, n) => {
  const o = [],
    c = a.slice();
  while (o.length < n && c.length) o.push(c.splice(Math.floor(rnd() * c.length), 1)[0]);
  return o;
};
const rows = (lang) => {
  const out = [];
  fs.readdirSync(path.join(D, "dict"))
    .filter((f) => f.indexOf(lang + "-") === 0)
    .forEach((f) => out.push(...dict(f)));
  return out;
};
const typo = (w) => (w.length < 4 ? w + w[w.length - 1] : w.slice(0, 1) + w.slice(2, 3) + w.slice(1, 2) + w.slice(3));
const hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
const R = {
  あ: "a",
  い: "i",
  う: "u",
  え: "e",
  お: "o",
  か: "ka",
  き: "ki",
  く: "ku",
  け: "ke",
  こ: "ko",
  さ: "sa",
  し: "shi",
  す: "su",
  せ: "se",
  そ: "so",
  た: "ta",
  ち: "chi",
  つ: "tsu",
  て: "te",
  と: "to",
  な: "na",
  に: "ni",
  ぬ: "nu",
  ね: "ne",
  の: "no",
  は: "ha",
  ひ: "hi",
  ふ: "fu",
  へ: "he",
  ほ: "ho",
  ま: "ma",
  み: "mi",
  む: "mu",
  め: "me",
  も: "mo",
  や: "ya",
  ゆ: "yu",
  よ: "yo",
  ら: "ra",
  り: "ri",
  る: "ru",
  れ: "re",
  ろ: "ro",
  わ: "wa",
  を: "o",
  ん: "n",
};
const toRom = (k) =>
  Array.from(k)
    .map((c) => R[c])
    .join("");
function build() {
  const T = {};
  const en = rows("en"),
    ja = rows("ja"),
    ko = rows("ko");
  const topicEn = topics.flatMap((t) => t.words.en.map((w) => w[0])),
    topicVi = topics.flatMap((t) => t.words.en.map((w) => String(w[2]).split(/[,;/ ]+/)[0]));
  const enWords = [...new Set(en.map((r) => r[0]))];
  T.en = [].concat(
    topicEn.slice(0, 100).map((q) => ({ q, k: "thường", f: "all" })),
    pick(enWords, 60).map((q) => ({ q, k: "hiếm", f: "all" })),
    pick(
      enWords.filter((w) => w.length > 3 && !/e$|s$|y$/.test(w)),
      50,
    ).map((w, i) => ({ q: w + (i % 2 ? "ing" : "s"), k: "dạng chia", f: "all" })),
    pick(
      topicEn.filter((w) => w.length > 4),
      40,
    ).map((w) => ({ q: typo(w), k: "sai chính tả", f: "all", near: true })),
    pick(topicVi, 40).map((q) => ({ q, k: "tiếng Việt", f: "all" })),
    pick(enWords, 20).map((q) => ({ q: q.toUpperCase(), k: "hoa", f: "all" })),
  );
  const jaTopic = topics.flatMap((t) => (tk[t.id] ? tk[t.id].ja : [])),
    jaRows = ja.filter((r) => r[1]);
  const verbs = jaRows.filter((r) => r[2] === "verb" && /る$/.test(r[0]) && /[ぁ-ん]る$/.test(r[0]));
  T.ja = [].concat(
    jaTopic.slice(0, 100).map((s) => ({ q: s.split("|")[0], k: "thường", f: "all" })),
    pick(jaRows, 80).map((r) => ({ q: r[0], k: "hiếm", f: "all" })),
    pick(jaRows, 40).map((r) => ({ q: hira(r[1]), k: "kana", f: "all" })),
    pick(
      jaRows.filter((r) => /^[ぁ-ゖー]+$/.test(hira(r[1])) && !/[ゃゅょっー]/.test(hira(r[1]))),
      40,
    ).map((r) => ({ q: toRom(hira(r[1])), k: "romaji", f: "all" })),
    pick(verbs, 40).map((r, i) => ({ q: r[0].slice(0, -1) + (i % 2 ? "ました" : "た"), k: "dạng chia", f: "all" })),
  );
  const koRows = ko.filter((r) => r[4]),
    koVerbs = koRows.filter((r) => /하다$/.test(r[0]));
  const koTopic = topics.flatMap((t) => (tk[t.id] ? tk[t.id].ko : []));
  T.ko = [].concat(
    koTopic.slice(0, 100).map((s) => ({ q: s.split("|")[0], k: "thường", f: "all" })),
    pick(koRows, 100).map((r) => ({ q: r[0], k: "hiếm", f: "all" })),
    pick(koVerbs, 40).map((r) => ({ q: r[0].slice(0, -2) + "해요", k: "dạng chia", f: "all" })),
    pick(
      koRows.filter((r) => String(r[4]).length >= 4 && /^[a-z]+$/.test(r[4])),
      60,
    ).map((r) => ({ q: r[4], k: "romanization", f: "ko" })),
  );
  return T;
}
const TYPE = {
  ".html": "text/html;charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
const srv = http.createServer((q, s) => {
  let u = decodeURIComponent(q.url.split("?")[0]);
  if (u.endsWith("/")) u += "index.html";
  for (const b of [path.join(root, "landing"), root]) {
    const f = path.join(b, u);
    if (f.startsWith(b) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      s.writeHead(200, { "content-type": TYPE[path.extname(f)] || "application/octet-stream" });
      return fs.createReadStream(f).pipe(s);
    }
  }
  s.writeHead(404);
  s.end("nf");
});
(async () => {
  await new Promise((r) => srv.listen(0, r));
  const port = srv.address().port,
    T = build();
  const br = await puppeteer.launch({
    executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: "new",
  });
  const pg = await br.newPage();
  await pg.setRequestInterception(true);
  pg.on("request", (r) => (/^http:\/\/localhost/.test(r.url()) ? r.continue() : r.abort()));
  await pg.goto("http://localhost:" + port + "/ngoaingu/tu-vung/", { waitUntil: "networkidle0" });
  let fail = 0;
  for (const lang of ["en", "ja", "ko"]) {
    const res = await pg.evaluate(async (items) => {
      const M = await import("/ngoaingu/js/vocab/dict.js");
      const out = [];
      for (const it of items) {
        let err = "",
          r = null,
          ms = 0;
        try {
          await M.lookup(it.q, it.f);
          const t0 = performance.now();
          r = await M.lookup(it.q, it.f);
          ms = performance.now() - t0;
        } catch (e) {
          err = String(e);
        }
        out.push({ q: it.q, k: it.k, ok: !!(r && (r.list.length || r.near.length)), hard: !!(r && r.list.length), err, ms });
      }
      return out;
    }, T[lang]);
    const ok = res.filter((x) => x.ok).length,
      errs = res.filter((x) => x.err).length,
      ms = res.map((x) => x.ms).sort((a, b) => a - b),
      med = ms[Math.floor(ms.length / 2)];
    const byKind = {};
    res.forEach((x) => {
      const b = (byKind[x.k] = byKind[x.k] || [0, 0]);
      b[1]++;
      if (x.ok) b[0]++;
    });
    const rate = ok / res.length,
      pass = rate >= 0.95 && !errs && med < 200;
    if (!pass) fail++;
    console.log(
      (pass ? "✓ " : "✗ ") +
        lang.toUpperCase() +
        ": " +
        res.length +
        " từ, có kết quả/gợi ý " +
        (rate * 100).toFixed(1) +
        "%, lỗi " +
        errs +
        ", độ trễ trung vị " +
        med.toFixed(1) +
        " ms",
    );
    console.log(
      "   theo nhóm: " +
        Object.keys(byKind)
          .map((k) => k + " " + byKind[k][0] + "/" + byKind[k][1])
          .join(" · "),
    );
    const miss = res
      .filter((x) => !x.ok)
      .slice(0, 8)
      .map((x) => x.q + " (" + x.k + ")");
    if (miss.length) console.log("   không ra: " + miss.join(", "));
  }
  await br.close();
  srv.close();
  console.log(fail ? "✗ " + fail + " ngôn ngữ chưa đạt" : "✓ bộ thử từ vựng đạt cả 3 ngôn ngữ");
  process.exit(fail ? 1 : 0);
})();
