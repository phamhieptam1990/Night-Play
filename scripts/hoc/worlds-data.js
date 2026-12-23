/* Chữ 3 "thế giới" Học Vui (Khu Vườn, Vườn Thú, Khu Chợ) cho /hoc/ và đầu trang môn. Chỉ nêu cái ĐÃ có trong code (đối chiếu 2026-12-23):
   Khu Vườn learn/garden/ (trồng-tưới-thu hoạch, nhiệm vụ ngày, vật nuôi, trang trí kéo thả, cứu vườn khi sâu hại/bão, bộ sưu tập, quà ngày) ·
   Vườn Thú learn/vuon-thu/js/ (egg-hatch ấp trứng, lotus-play nhảy lá sen, act-mix ghép lai, act-lost thú lạc đường, act-kitchen bếp thú, act-bath tắm bọt, act-care kể chuyện) ·
   Khu Chợ learn/khu-cho/js/ (74-serve phục vụ khách, 79-kitchen bếp, 78-acts thu ngân + hỏi đường + đổi đồ, 82-slide-ui trượt nước). Ảnh: scripts/hoc/shoot-worlds.js. */
const W = {
  vuon: { subj: "toan", img: "vuon", t1: "#3DD6A0", t2: "#0F8A66", fx: "🌱", href: (l) => `/learn/garden/index.html?grade=1&subj=toan&lang=${l}`, n: 7, ic: [["sprout", "Trồng, tưới", "Plant, water"], ["chick", "Nuôi vật nuôi", "Farm animals"], ["ladybug", "Cứu vườn", "Rescue the garden"], ["palette", "Trang trí", "Decorate"]],
    vi: { name: "Khu Vườn", sub: "Toán", hook: "Hạt giống này sẽ mọc thành gì nhỉ?", body: "Học xong bài, cây lớn lên và có thêm vật nuôi. Mỗi lớp, vườn đổi một màu mới.", chips: ["Trồng và tưới", "Nuôi vật nuôi", "Cứu vườn khi có sâu", "Trang trí kéo thả", "Nhiệm vụ mỗi ngày"], plus: "+7 hoạt động", alt: "Ảnh cảnh Khu Vườn lớp 3 trong ứng dụng" },
    en: { name: "The Garden", sub: "Math", hook: "What will this seed grow into?", body: "Finish a lesson and the plants grow and new farm animals arrive. Every grade turns the garden a new colour.", chips: ["Plant and water", "Look after animals", "Rescue the garden from pests", "Drag-and-drop decorating", "Daily missions"], plus: "+7 activities", alt: "The Grade 3 garden scene in the app" } },
  "vuon-thu": { subj: "tieng-viet", img: "vuon-thu", t1: "#FFB020", t2: "#C2410C", fx: "🥚", href: (l) => `/learn/vuon-thu/index.html?lang=${l}`, n: 7, ic: [["egg", "Ấp trứng", "Hatch eggs"], ["lotus", "Nhảy lá sen", "Lotus jump"], ["paw", "Thú lạc đường", "Lost animal"], ["bowl", "Bếp thú", "Animal kitchen"]],
    vi: { name: "Vườn Thú", sub: "Tiếng Việt", hook: "Trong quả trứng này là con gì nhỉ?", body: "Học xong mỗi chủ đề, bé nhận một quả trứng bí ẩn. Trả lời 3 câu để ấp nở thú con, rồi sưu tầm vào sổ: thú thường, thú hiếm, thú huyền thoại.", chips: ["Ấp trứng", "Nhảy lá sen", "Ghép lai", "Thú lạc đường", "Bếp thú", "Tắm bọt", "Kể chuyện"], plus: "+7 trò chơi", alt: "Ảnh bản đồ Vườn Thú trong ứng dụng, các chuồng còn khoá" },
    en: { name: "Animal Garden", sub: "Vietnamese", hook: "What is hiding inside this egg?", body: "Finish a topic and get a mystery egg. Answer 3 questions to hatch a baby animal, then collect it in your book: common, rare and legendary animals.", chips: ["Hatch eggs", "Lotus-leaf jump", "Cross-breeding", "Lost animal", "Animal kitchen", "Bubble bath", "Story time"], plus: "+7 games", alt: "The Animal Garden map in the app, with some pens still locked" } },
  "khu-cho": { subj: "tieng-anh", img: "khu-cho", t1: "#60A5FA", t2: "#1D4ED8", fx: "OPEN", href: (l) => `/learn/khu-cho/index.html?lang=${l}`, n: 6, ic: [["basket", "Phục vụ khách", "Serve customers"], ["money", "Thu ngân", "Cashier"], ["map", "Hỏi đường", "Directions"], ["waves", "Trượt nước", "Water slide"]],
    vi: { name: "Khu Chợ", sub: "Tiếng Anh", hook: "Hôm nay khách nước nào ghé quán?", body: "Bé tự mở quán và tiếp khách nhiều nước bằng tiếng Anh. Buổi tối có chợ đêm, các sạp mới mở dần khi bé học.", chips: ["Phục vụ khách", "Nhà bếp", "Thu ngân", "Hỏi đường", "Đổi đồ", "Trượt nước"], plus: "+6 trò chơi", alt: "Ảnh Khu Chợ trong ứng dụng, các sạp còn khoá" },
    en: { name: "The Market", sub: "English", hook: "Which country's customer drops by today?", body: "Open your own shop and serve customers from many countries in English. There is a night market in the evening, and new stalls open as your child learns.", chips: ["Serve customers", "Kitchen", "Cashier", "Directions", "Swap stall", "Water slide"], plus: "+6 games", alt: "The Market in the app, with some stalls still locked" } }
};
const TX = {
  vi: { t: "Ba thế giới đang chờ bé", s: "Học xong bài, bé có quà và việc mới trong từng thế giới.", go: "Vào chơi", one: (n) => `Thế giới của ${n}` },
  en: { t: "Three worlds are waiting", s: "Finish a lesson and new gifts and things to do appear in each world.", go: "Enter", one: (n) => `${n}'s world` }
};
module.exports = { W, TX };
/* Hoạt động THẬT của từng thế giới cho khối banner trang môn: [icon, tên vi, mô tả vi, tên en, mô tả en]. Đối chiếu code learn/garden, learn/vuon-thu/js, learn/khu-cho/js. */
const ACTS = {
  vuon: [["sprout", "Trồng, tưới, thu hoạch", "Gieo hạt, tưới nước, chờ cây lớn rồi hái.", "Plant, water, harvest", "Sow seeds, water them, wait, then pick."],
    ["calendar", "Nhiệm vụ mỗi ngày", "Mỗi ngày có việc mới để làm trong vườn.", "Daily missions", "New things to do in the garden every day."],
    ["chick", "Nuôi vật nuôi", "Học xong bài là có thêm bạn gà, vịt, cừu, bò.", "Farm animals", "Finish lessons to welcome chickens, ducks, sheep and cows."],
    ["palette", "Trang trí kéo thả", "Bày hàng rào, cây, đồ chơi theo ý bé.", "Drag-and-drop decorating", "Place fences, trees and toys wherever you like."],
    ["ladybug", "Cứu vườn", "Sâu hại hay bão ghé, bé giúp vườn khỏi hỏng.", "Rescue the garden", "When pests or storms hit, help save the plants."],
    ["books", "Bộ sưu tập", "Cây và vật nuôi đã có được cất vào sổ.", "Collection book", "Plants and animals you have earned are kept in a book."],
    ["gift", "Quà mỗi ngày", "Vào vườn mỗi ngày để nhận quà.", "Daily gift", "Visit the garden each day to get a gift."]],
  "vuon-thu": [["egg", "Ấp trứng", "Trả lời 3 câu để quả trứng nở thành thú con.", "Hatch eggs", "Answer 3 questions to hatch a baby animal."],
    ["lotus", "Nhảy lá sen", "Nhảy qua từng lá sen, chọn đúng để đi tiếp.", "Lotus-leaf jump", "Hop across lotus leaves by choosing right answers."],
    ["sparkles", "Ghép lai", "Ghép hai thú để ra một bạn thú mới.", "Cross-breeding", "Mix two animals to get a brand-new one."],
    ["paw", "Thú lạc đường", "Giúp chú thú nhỏ tìm lại đường về chuồng.", "Lost animal", "Help a little animal find its way home."],
    ["bowl", "Bếp thú", "Nấu món ngon cho các bạn thú.", "Animal kitchen", "Cook tasty meals for the animals."],
    ["bubble", "Tắm bọt", "Tắm cho thú bằng bọt xà phòng.", "Bubble bath", "Give the animals a soapy bath."],
    ["book", "Kể chuyện", "Chăm thú và nghe chuyện về từng bạn.", "Story time", "Care for the animals and hear their stories."]],
  "khu-cho": [["basket", "Phục vụ khách", "Khách nhiều nước gọi món, bé nghe và lấy đúng.", "Serve customers", "Customers from many countries order; listen and serve."],
    ["chefhat", "Nhà bếp", "Làm món theo công thức bằng tiếng Anh.", "Kitchen", "Make dishes from English recipes."],
    ["money", "Thu ngân", "Tính tiền và thối lại cho khách.", "Cashier", "Add up the bill and give change."],
    ["map", "Hỏi đường", "Chỉ đường cho khách bằng tiếng Anh.", "Directions", "Tell customers the way in English."],
    ["backpack", "Đổi đồ", "Đổi đồ với sạp khác trong chợ.", "Swap stall", "Swap goods with other stalls."],
    ["waves", "Trượt nước", "Trò trượt nước vui sau giờ học.", "Water slide", "A splashy game after the lesson."]]
};
module.exports.ACTS = ACTS;
