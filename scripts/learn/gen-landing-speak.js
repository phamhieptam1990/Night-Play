// Khối dẫn sang Ngoại Ngữ cho landing Học Vui: thẻ "Luyện nói với Bubi" (trang Tiếng Anh) + dải nhỏ ở trang tổng + liên kết chân trang.
// CSS: landing/hoc/speak.css (tay viết). Dùng bởi gen-landing.js và gen-landing-pages.js.
const T = {
  vi: { h: "Luyện nói với Bubi", p: "Nói chuyện bằng tiếng Anh với bạn AI Bubi: bé hỏi, Bubi đáp, sửa nhẹ nhàng. Có lọc nội dung an toàn cho bé.",
        btn: "Thử nói với Bubi", href: "/ngoaingu/hoc-cung-ai/?age=kid", alt: "Bubi, linh vật Ngoại Ngữ",
        strip: "Muốn luyện nói tiếng Anh, Nhật, Hàn?", link: "Thử Ngoại Ngữ", home: "/ngoaingu/", foot: "Ngoại Ngữ" },
  en: { h: "Practice speaking with Bubi", p: "Chat in English with Bubi, an AI friend: your child asks, Bubi answers and gently corrects. Child-safe content filter included.",
        btn: "Try talking to Bubi", href: "/en/ngoaingu/learn-with-ai/?age=kid", alt: "Bubi, the Languages mascot",
        strip: "Want to practise speaking English, Japanese or Korean?", link: "Try Languages", home: "/en/ngoaingu/", foot: "Languages" }
};
const card = l => `<section class="speak" id="noi"><div class="wrap"><div class="spk">
  <img src="/ngoaingu/assets/mascot.svg" width="96" height="96" alt="${T[l].alt}" loading="lazy" decoding="async">
  <div class="spk-t"><h2>${T[l].h}</h2><p>${T[l].p}</p></div>
  <a class="btn spk-b" href="${T[l].href}">${T[l].btn} →</a>
</div></div></section>
`;
const strip = l => `<section class="speak-strip"><div class="wrap"><p>${T[l].strip} <a href="${T[l].home}">${T[l].link} →</a></p></div></section>
`;
const foot = l => `<a href="${T[l].home}">${T[l].foot}</a>`;
module.exports = { card, strip, foot, T };
