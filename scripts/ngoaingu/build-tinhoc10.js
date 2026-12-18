/* Sinh landing/ngoaingu/tin-hoc-10/index.html từ vỏ của trang Công cụ (landing/ngoaingu/cong-cu/index.html): cùng toàn bộ CSS/JS Ngoại Ngữ
   (cỡ chữ, theme sáng/tối, linh vật, menu, thanh đáy, mù màu...) nên cài đặt người dùng tự áp. Chạy lại sau khi build.js sinh lại cong-cu: node scripts/ngoaingu/build-tinhoc10.js
   Không sửa tay HTML sinh ra; phần riêng của Tin học 10 nằm trong landing/ngoaingu/tin-hoc-10/{css,js,widgets,lessons}. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "..");
const src = fs.readFileSync(path.join(root, "landing/ngoaingu/cong-cu/index.html"), "utf8");
const D = "/ngoaingu/tin-hoc-10/";
const TITLE = "Tin học 10 tương tác: bài học có hình động, câu hỏi luyện tập | Học Vui Ngoại Ngữ";
const DESC = "Học Tin học 10 qua hình động và thao tác chạm: thông tin và dữ liệu, hệ nhị phân, đồ họa, Python. Bám sát chương trình, có câu hỏi luyện tập.";
const CSS = ["th-base", "th-lab", "th-play", "th-pro", "th-open", "th-fx", "th-w-common", "th-w-pipe", "th-w-bits", "th-w-shapes", "th-iso", "th-motion", "th-ui", "th-dark", "th-big", "th-list"];
const JS = ["th-icons", "th-core", "th-data", "th-progress", "th-fx", "th-sfx", "th-motion", "th-infos", "th-intro", "th-objects", "th-lab", "th-open", "th-play", "th-app"];
const W = ["pipe", "units", "bits", "divide2", "binadd", "shapes", "star"];
/* Bạn đồng hành riêng của Tin học 10 (6 bạn theo chủ đề; mặc định cyber-fox): th-persona.js thay persona-theme.js, khoá "th10-persona", KHÔNG đọc/ghi ng-rp-persona;
   danh sách ở landing/ngoaingu/js/th10-personas.js. Cỡ chữ + sáng/tối vẫn dùng chung khóa với Ngoại Ngữ. */
let head = src.slice(0, src.indexOf("</head>")).replace('<html lang="vi" data-app="hub">', '<html lang="vi" data-app="hub" data-persona="cyber-fox" data-th="1">')
  .replace('<script src="/ngoaingu/js/persona-theme.js"></script>', `<script src="/ngoaingu/js/th10-personas.js"></script><script src="${D}js/th-persona.js"></script>`);
head = head.replace(/<title>[\s\S]*?<\/title>/, `<title>${TITLE}</title>`)
  .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${DESC}">`)
  .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="https://nightplay.vn/ngoaingu/tin-hoc-10/">`)
  .replace(/<link rel="alternate"[^>]*>\n?/g, "")
  .replace(/<meta property="og:[^>]*>/g, "").replace(/<meta name="twitter:[^>]*>/g, "")
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")
  .replace(/\n{2,}/g, "\n");
const own = CSS.map((f) => `<link rel="stylesheet" href="${D}css/${f}.css">`).join("\n");
const head2 = head + "\n" + own + "\n<meta property=\"og:title\" content=\"Tin học 10 tương tác\"><meta property=\"og:description\" content=\"" + DESC + "\">\n";
const hdr = src.slice(src.indexOf('<header class="top">'), src.indexOf("</header>") + 9).replace(/Công cụ/g, "Tin học 10");
const ftr = src.slice(src.indexOf('<footer class="foot">'), src.indexOf("</footer>") + 9)
  .replace(/<p class="vp-srcnote">[\s\S]*?<\/p>/, '<p class="vp-srcnote"><b>Nguồn.</b> Nội dung diễn đạt lại theo chương trình Tin học 10; hình minh họa tự vẽ. Tham khảo: SGK Tin học 10 – Kết nối tri thức với cuộc sống.</p>')
  .replace(/\/en\/ngoaingu\/tools\//g, "/ngoaingu/tin-hoc-10/");
const html = `${head2}</head>
<body data-lang="vi" class="vp thpg">
<a class="skip" href="#main">Bỏ qua tới nội dung</a>
${hdr}
<main id="main">
<section class="th-hero" id="top"><div class="wrap"><p class="vp-crumb"><a href="/ngoaingu/">Học Vui Ngoại Ngữ</a> / Tin học 10</p><h1>Tin học 10 tương tác</h1>
<p class="lead">Chạm, kéo, bấm từng bước để hiểu bài; làm câu hỏi để kiểm tra.</p></div></section>
<section class="th-body"><div class="wrap"><div id="thApp" class="th-app"><div class="ng-loader" role="status"><span>Đang tải…</span><span class="dots"></span></div></div></div></section>
</main>
${ftr}
<script src="/shared/tts.js"></script>
<script src="/ngoaingu/js/theme-lang.js"></script><script src="/ngoaingu/js/net-flaky.js" defer></script>
${JS.map((f) => `<script src="${D}js/${f}.js"></script>`).join("\n")}
${W.map((f) => `<script src="${D}widgets/${f}.js"></script>`).join("\n")}
<script type="module" src="${D}js/th-voice.js"></script>
<script type="module" src="${D}js/th-boot.js"></script>
<script src="/shared/track.js"></script><script src="/shared/track-site.js" data-site="ngoaingu"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(root, "landing/ngoaingu/tin-hoc-10/index.html"), html);
console.log("ok", html.split("\n").length, "dòng");
