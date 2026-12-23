/* Ảnh minh hoạ từng bài: chụp thật bằng puppeteer từ trang có thật (landing/lp/img/articles/*.webp, 1200x750), chỉ tính năng có thật. */
"use strict";
const I = {
  "ai-speak": "Màn hình chọn giáo viên AI trong Ngoại Ngữ, giao diện tối",
  vocab: "Trang tra từ vựng Ngoại Ngữ: tra từ, chủ đề và số từ tiếng Anh, Nhật, Hàn",
  lotrinh: "Trang lộ trình Ngoại Ngữ: chuỗi 7 ngày và 30 ngày, mỗi ngày làm 5 bước ngắn",
  nghe: "Trang luyện nghe Ngoại Ngữ: bài nghe hội thoại ngắn theo cấp A1 đến B2",
  tinhhuong: "Kho tình huống Ngoại Ngữ: các tình huống đời thực để nhập vai và luyện nói",
  ngoaingu: "Trang chủ Ngoại Ngữ trên giao diện tối",
  popplay: "Màn hình chọn game của Pop Play: các game ngắn cho bé, không quảng cáo",
};
const BY = {
  "tu-vung-jlpt-topik-theo-cap": ["vocab", "Ngoại Ngữ"],
  "luyen-noi-ngoai-ngu-voi-giao-vien-ai": ["tinhhuong", "Ngoại Ngữ"],
  "game-ngan-khong-quang-cao-cho-be": ["popplay", "Game cho bé"],
  "website-hoc-tieng-anh-mien-phi": ["ngoaingu", "Ngoại Ngữ"],
  "luyen-nghe-tieng-anh-online": ["nghe", "Ngoại Ngữ"],
  "luyen-phat-am-tieng-anh": ["ai-speak", "Ngoại Ngữ"],
  "hoc-tieng-nhat-mien-phi-cho-nguoi-moi": ["lotrinh", "Ngoại Ngữ"],
  "hoc-tieng-han-online-mien-phi": ["vocab", "Ngoại Ngữ"],
};
/* Nhóm chủ đề (thứ tự hiển thị ở /bai-viet/) + ảnh thật mặc định theo nhóm (lp/img/worlds). Bài có thể đặt a.cat (một trong GROUPS) và a.img (khoá trong I hoặc đường dẫn /lp/img/...) để ghi đè. */
const GROUPS = ["Vũ Trụ", "Titanic", "Rubik", "Học Vui", "Ngoại Ngữ", "Tin học", "Game"];
const W = { "Vũ Trụ": ["/lp/img/worlds/vutru.webp", 1000, 750, "Màn hình Khám Phá Vũ Trụ 3D"], Titanic: ["/lp/img/worlds/titanic.webp", 1000, 750, "Màn hình Khám Phá Titanic 3D"], Rubik: ["/lp/img/worlds/rubik.webp", 1000, 750, "Màn hình Rubik 3D"],
  "Học Vui": ["/lp/img/worlds/hocvui.webp", 1000, 750, "Màn hình Học Vui"], "Ngoại Ngữ": ["/lp/img/articles/ngoaingu.webp", 1200, 750, I.ngoaingu], "Tin học": ["/lp/img/worlds/tinhoc.webp", 840, 1120, "Màn hình Tin học"], Game: ["/lp/img/articles/popplay.webp", 1200, 750, I.popplay] };
const GUESS = [[/vu-tru|thien-the|hanh-tinh|trai-dat|mat-troi|mat-trang|sao-hoa|nhat-thuc|cuc-quang|quoc-gia/, "Vũ Trụ"], [/titanic|carpathia/, "Titanic"], [/rubik/, "Rubik"], [/tin-hoc|tinhoc/, "Tin học"], [/hoc-vui|lop-[0-9]|toan|tieng-viet|phu-huynh|khu-vuon|vuon-thu|khu-cho/, "Học Vui"], [/game|pop-play|popplay|night|cozy|giai-tri|giai-toa/, "Game"], [/tieng-|ngoai-ngu|jlpt|topik|ielts|ipa|phat-am|nghe|noi|tu-vung/, "Ngoại Ngữ"]];
const catOf = (slug, a) => { if (a && GROUPS.includes(a.cat)) return a.cat; if (BY[slug]) return BY[slug][1] === "Game cho bé" ? "Game" : BY[slug][1]; const g = GUESS.find((x) => x[0].test(slug)); return g ? g[1] : "Ngoại Ngữ"; };
/* Ảnh thẻ riêng từng trang/bài do scripts/seo-content/shoot-cards.js chụp (lp/img/learn/<khoá>.webp, 640x400); có file thì dùng. */
const fs = require("fs"), path = require("path");
const learn = (key) => (fs.existsSync(path.join(__dirname, "../../landing/lp/img/learn", key + ".webp")) ? { src: "/lp/img/learn/" + key + ".webp", w: 640, h: 400 } : null);
module.exports = (slug, a) => {
  const L = learn(slug); if (L) return Object.assign(L, { alt: (a && a.imgAlt) || (a && a.t) || "", cat: catOf(slug, a) });
  const cat = catOf(slug, a), k = a && a.img || (BY[slug] && BY[slug][0]);
  if (k && I[k]) return { src: "/lp/img/articles/" + k + ".webp", alt: I[k], cat, w: 1200, h: 750 };
  if (k && /^\//.test(k)) return { src: k, alt: (a && a.imgAlt) || W[cat][3], cat, w: (a && a.imgW) || 1000, h: (a && a.imgH) || 750 };
  const w = W[cat]; return { src: w[0], alt: w[3], cat, w: w[1], h: w[2] };
};
module.exports.GROUPS = GROUPS;
module.exports.learn = learn;
