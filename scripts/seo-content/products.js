/* Nội dung trang giới thiệu sản phẩm (VI + EN): mỗi sản phẩm — dành cho ai, có gì, giá. Số liệu lấy từ chính sản phẩm (xem docs). */
"use strict";
const { ABOUT, SITE, page, org, site, crumbs, faq } = require("./layout");
const P = {
  vi: {
    path: "/san-pham/", lang: "vi", t: "Giới thiệu sản phẩm Play Hub (nightplay.vn): game ngắn, Học Vui, Học Vui Ngoại Ngữ",
    d: "Play Hub gồm Pop Play cho bé, Night Play cho người lớn, Học Vui cho học sinh lớp 1–5 và Học Vui Ngoại Ngữ (tiếng Anh, Nhật, Hàn). Tính năng, đối tượng và giá từng sản phẩm.",
    h1: "Play Hub gồm những sản phẩm nào?", lead: ABOUT.vi,
    home: "Trang chủ", prods: [
      ["Pop Play", "/popplay/", "Game ngắn cho bé", "Bé nhỏ và bố mẹ (bố mẹ nên ngồi cùng bé)", ["Game một màn hình, học chữ, số, màu, nhịp trong vài phút", "Không quảng cáo, không tài khoản, không ô gõ tên", "Bố mẹ đặt giới hạn 15–120 phút mỗi ngày và bật/tắt từng game trong mục Phụ huynh", "Chạy cả khi mất mạng (sau khi đã mở trang một lần)"], "Miễn phí để chơi"],
      ["Night Play", "/cozyplay/", "Game xả stress cho người lớn", "Người đi làm, sinh viên", ["Game ngắn một màn hình, hợp giờ nghỉ", "Mỗi game có bản cơ bản miễn phí", "Chơi hộ: bạn chơi tiếp ván dở qua link; thách đấu: gửi link để đấu cùng ván", "Không quảng cáo, không theo dõi cá nhân"], "Miễn phí; Night Pass tuỳ chọn mở thêm chế độ, độ khó, giao diện"],
      ["Học Vui", "/hoc/", "Toán, Tiếng Việt, Tiếng Anh cho lớp 1–5", "Học sinh tiểu học và phụ huynh", ["Mochi Toán, Mầm Tiếng Việt, Bibi English: bài học là các trò chơi nhỏ", "Linh vật gợi ý từng bước", "Trang theo dõi cho phụ huynh", "Bám chương trình GDPT 2018"], "Dùng thử miễn phí"],
      ["Học Vui Ngoại Ngữ", "/ngoaingu/", "Tiếng Anh, Nhật, Hàn với giáo viên AI", "Người học từ sơ cấp đến nâng cao, học sinh và người đi làm", ["Khoá học theo cấp: tiếng Anh A1–C2, tiếng Nhật và tiếng Hàn A1–C2; mỗi chương có từ vựng, ngữ pháp, nghe, lớp học với giáo viên AI và bài kiểm tra", "Từ vựng theo cấp JLPT N5–N1 (4.500 từ) và TOPIK 1–6 (5.601 từ), có furigana và romaji", "Luyện nói theo tình huống bằng micro hoặc gõ chữ", "Giấy chứng nhận hoàn thành khoá, kiểm tra được bằng mã trên trang chứng chỉ"], "Khu luyện tập dùng thử không cần tài khoản; gói giáo viên AI 79.000đ / 129.000đ / 199.000đ mỗi tháng (30 / 60 / 120 phút mỗi ngày), gói năm 790.000đ / 1.290.000đ / 1.990.000đ"],
    ],
    labels: { who: "Dành cho", has: "Có gì", price: "Giá" },
    plansH: "Bảng giá tóm tắt", plansHead: ["Gói", "Giá", "Hiệu lực"],
    plans: [["Night Pass 1 ngày", "9.000đ", "1 ngày"], ["Night Pass 1 tuần", "18.000đ", "7 ngày"], ["Night Pass 1 tháng", "36.000đ", "30 ngày"], ["Night Pass 1 năm", "199.000đ", "365 ngày"]],
    plansNote: "Night Pass trả một lần, không tự gia hạn; hết hạn quay về bản miễn phí. Thanh toán chuyển khoản VietQR. Chưa mua vẫn chơi được tất cả game.",
    faqH: "Câu hỏi thường gặp", faq: [
      ["Play Hub có miễn phí không?", "Chơi miễn phí tất cả game, không cần tài khoản. Night Pass và gói giáo viên AI của Học Vui Ngoại Ngữ là các gói tuỳ chọn."],
      ["Có cần cài ứng dụng không?", "Không. Mở trình duyệt và vào nightplay.vn; có thể thêm vào màn hình chính. Game chạy được cả khi mất mạng."],
      ["Dữ liệu của bé có an toàn không?", "Pop Play không có tài khoản, quảng cáo hay ô gõ tên. Chỉ thu số liệu ẩn danh khi chơi; email chỉ khi mua gói. Chi tiết ở Chính sách bảo mật."],
      ["Học Vui Ngoại Ngữ dạy những ngôn ngữ nào?", "Tiếng Anh, tiếng Nhật và tiếng Hàn, theo cấp từ A1 đến C2, kèm bộ từ vựng JLPT và TOPIK."],
    ],
    cta: "Chơi ngay", ctaH: "/play/", more: "Đọc thêm", moreH: "/bai-viet/", moreT: "Bài viết hướng dẫn và giải thích chi tiết",
  },
  en: {
    path: "/en/products/", lang: "en", t: "Play Hub products (nightplay.vn): short games, Học Vui, Language Learning",
    d: "Play Hub includes Pop Play for kids, Night Play for adults, Học Vui for primary school and Language Learning (English, Japanese, Korean). Features, audience and prices.",
    h1: "What products does Play Hub include?", lead: ABOUT.en,
    home: "Home", prods: [
      ["Pop Play", "/popplay/", "Short games for kids", "Young children and their parents (parents should sit with small children)", ["One-screen games that teach letters, numbers, colours and rhythm in minutes", "No ads, no account, no name box", "Parents set a 15–120 minute daily limit and switch each game on or off in the Parents section", "Works offline (after one visit with a connection)"], "Free to play"],
      ["Night Play", "/cozyplay/", "Stress-relief games for adults", "Working adults, students", ["Short one-screen games for breaks", "Every game has a free basic version", "Play-for-me: a friend continues your game by link; challenge: send a link to compete on the same run", "No ads, no personal tracking"], "Free; optional Night Pass unlocks extra modes, difficulty and themes"],
      ["Học Vui", "/en/hoc/", "Maths, Vietnamese and English for grades 1–5", "Primary school students and parents", ["Mochi Maths, Mầm Vietnamese and Bibi English: lessons are small games", "A mascot gives step-by-step hints", "A progress page for parents", "Follows the Vietnamese 2018 national curriculum"], "Free trial"],
      ["Language Learning (Học Vui Ngoại Ngữ)", "/en/ngoaingu/", "English, Japanese and Korean with an AI teacher", "Beginners to advanced learners", ["Level-based courses: English, Japanese and Korean from A1 to C2; each unit has vocabulary, grammar, listening, an AI teacher class and a test", "Level vocabulary for JLPT N5–N1 (4,500 words) and TOPIK 1–6 (5,601 words) with furigana and romaji", "Situation-based speaking practice by microphone or typing", "Completion certificates you can verify by code"], "The practice area is a free trial with no account; AI teacher plans from 79,000 / 129,000 / 199,000 VND per month (30 / 60 / 120 minutes a day)"],
    ],
    labels: { who: "Who it is for", has: "What you get", price: "Price" },
    plansH: "Night Pass prices", plansHead: ["Plan", "Price", "Valid for"],
    plans: [["Night Pass 1 day", "9,000 VND", "1 day"], ["Night Pass 1 week", "18,000 VND", "7 days"], ["Night Pass 1 month", "36,000 VND", "30 days"], ["Night Pass 1 year", "199,000 VND", "365 days"]],
    plansNote: "Night Pass is a one-time payment with no auto-renewal; after it ends you go back to the free version. Payment by VietQR bank transfer. You can play every game without buying.",
    faqH: "Frequently asked questions", faq: [
      ["Is Play Hub free?", "Every game is free to play with no account. Night Pass and the AI teacher plans are optional."],
      ["Do I need to install an app?", "No. Open nightplay.vn in a browser; you can add it to your home screen. Games also work offline."],
      ["Is my child's data safe?", "Pop Play has no account, ads or name box. Only anonymous play statistics are collected; email only when you buy a plan. See the Privacy Policy."],
      ["Which languages can I learn?", "English, Japanese and Korean, from A1 to C2, with JLPT and TOPIK vocabulary sets."],
    ],
    cta: "Play now", ctaH: "/play/", more: "", moreH: "", moreT: "",
  },
};
const li = (a) => a.map((x) => `<li>${x}</li>`).join("");
const slug = (u) => u.replace(/\W+/g, "");
const ST = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "../../landing/lp/home-stats.json"), "utf8"));
/* ảnh chụp thật mỗi sản phẩm: [src, rộng, cao, alt vi, alt en, ảnh dọc?] */
const IMG = [["/lp/img/articles/popplay.webp", 1200, 750, "Màn hình chọn game của Pop Play", "Pop Play game picker screen"],
  ["/lp/img/worlds/game.webp", 800, 1040, "Màn hình chọn game Night Play", "Night Play game picker screen", 1],
  ["/lp/img/worlds/hocvui.webp", 1000, 750, "Màn hình Học Vui", "Học Vui screen"],
  ["/lp/img/worlds/ngoaingu.webp", 1000, 750, "Màn hình Học Vui Ngoại Ngữ", "Language Learning screen"]];
const MORE = {
  vi: ["Hai thế giới khác của Play Hub", [["/vu-tru/", "/lp/img/worlds/vutru.webp", 1000, 750, "Trái Đất trong Khám Phá Vũ Trụ", "Miễn phí · 3D", "Khám Phá Vũ Trụ", `Bay giữa Hệ Mặt Trời, xoay địa cầu tới ${ST.countries} quốc gia và vùng lãnh thổ.`],
    ["/tinhoc/", "/lp/img/worlds/tinhoc.webp", 840, 1120, "Màn hình Tin học", "Miễn phí · Lớp 3–12", "Tin học", "Bài học tương tác, mở dần theo từng lớp."]]],
  en: ["Two more worlds on Play Hub", [["/vu-tru/", "/lp/img/worlds/vutru.webp", 1000, 750, "Earth in Explore the Universe", "Free · 3D", "Explore the Universe", `Fly through the Solar System, spin a globe of ${ST.countries} countries and territories.`],
    ["/tinhoc/", "/lp/img/worlds/tinhoc.webp", 840, 1120, "Computer Science screen", "Free · Grades 3–12", "Computer Science", "Interactive lessons, unlocked grade by grade (in Vietnamese)."]]] };
function build(c) {
  const vi = c.lang === "vi", alt = [["vi", "/san-pham/"], ["en", "/en/products/"], ["x-default", "/san-pham/"]];
  const em = vi ? "sản phẩm nào" : "products";
  const h1 = c.h1.replace(em, `<em>${em}</em>`), more = MORE[c.lang];
  const body = `<header class="ph"><div class="wrap">
<p class="crumb"><a href="${vi ? "/" : "/en/"}">${c.home}</a><span aria-hidden="true">›</span>${c.h1}</p>
<p class="kick">${vi ? "Sản phẩm" : "Products"}</p>
<h1>${h1}</h1>
<p class="lead">${c.lead}</p>
<div class="cta"><a class="btn pri" href="${c.ctaH}">${c.cta}</a></div>
</div></header>
<div class="wrap pgbody">
<nav class="tags2" aria-label="${vi ? "Sản phẩm" : "Products"}">${c.prods.map((p) => `<a href="#${slug(p[1])}">${p[0]}</a>`).join("")}</nav>
${c.prods.map((p, i) => { const m = IMG[i]; return `<section class="prow${i % 2 ? " flip" : ""} rv" id="${slug(p[1])}">
<div class="copy"><h2>${p[0]}: ${p[2]}</h2>
<p class="who"><b>${c.labels.who}:</b> ${p[3]}.</p>
<h3>${c.labels.has}</h3><ul class="pts">${li(p[4])}</ul>
<span class="price"><b>${c.labels.price}:</b> ${p[5]}</span><br>
<a class="btn pri" href="${p[1]}">${p[0]}</a></div>
<div class="pic${m[5] ? " tall" : ""}"><img src="${m[0]}" width="${m[1]}" height="${m[2]}" alt="${vi ? m[3] : m[4]}" loading="lazy" decoding="async"></div></section>`; }).join("\n")}
<h2 class="sp-h2 rv">${more[0]}</h2>
<div class="cards">${more[1].map((w, n) => `<a class="world rv" style="--i:${n}" href="${w[0]}"><img src="${w[1]}" width="${w[2]}" height="${w[3]}" alt="${w[4]}" loading="lazy" decoding="async"><span class="tag">${w[5]}</span><h3>${w[6]}</h3><p>${w[7]}</p></a>`).join("")}</div>
<h2 class="sp-h2 rv">${c.plansH}</h2>
<div class="plans2">${c.plans.map((r, n) => `<div class="plan rv" style="--i:${n}"><b>${r[0]}</b><span class="pp">${r[1]}</span><span>${r[2]}</span></div>`).join("")}</div>
<p class="pnote">${c.plansNote}</p>
<h2 class="sp-h2 rv">${c.faqH}</h2>
<div class="faq">${c.faq.map((q) => `<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join("\n")}</div>
${c.more ? `<div class="endcta rv"><p class="eh">${c.moreT}</p><div class="cta-row"><a class="btn pri" href="${c.moreH}">${c.more}</a></div></div>` : ""}
</div>`;
  const url = SITE + c.path;
  const graph = [org, site,
    { "@type": "WebPage", "@id": url + "#page", url, name: c.t, description: c.d, inLanguage: c.lang, isPartOf: { "@id": SITE + "/#site" }, about: { "@id": SITE + "/#org" } },
    { "@type": "ItemList", name: c.h1, itemListElement: c.prods.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "WebApplication", name: p[0], description: p[2], url: SITE + p[1], applicationCategory: i < 2 ? "GameApplication" : "EducationalApplication", operatingSystem: "Web", inLanguage: c.lang, offers: { "@type": "Offer", price: "0", priceCurrency: "VND" } } })) },
    crumbs([[c.home, c.lang === "vi" ? "/" : "/en/"], [c.h1, c.path]]), faq(c.faq)];
  return page({ langHref: c.lang === "vi" ? "/en/products/" : "/san-pham/", lang: c.lang, path: c.path, title: c.t, desc: c.d, alt, body, graph, css: ["/lp/page-article.css", "/lp/page-cards.css"], cls: "prod-pg" });
}
module.exports = { vi: build(P.vi), en: build(P.en), paths: { vi: P.vi.path, en: P.en.path } };
