/* Nội dung trang giới thiệu sản phẩm (VI + EN): mỗi sản phẩm — dành cho ai, có gì, giá. Số liệu lấy từ chính sản phẩm (xem docs). */
"use strict";
const { ABOUT, SITE, page, org, site, crumbs, faq } = require("./layout");
/* Số liệu: landing/lp/home-stats.json (thiên thể, quốc gia, ảnh 360°, hiện tượng), đếm thư mục popplay/games + cozyplay/games (số game), landing/titanic (khu đi bộ), ngoaingu/data/vocab (từ JLPT/TOPIK). */
const FS = require("fs"), PT = require("path");
const ROOT = PT.join(__dirname, "../..");
const ST = JSON.parse(FS.readFileSync(PT.join(ROOT, "landing/lp/home-stats.json"), "utf8"));
const nDirs = (d) => FS.readdirSync(PT.join(ROOT, d), { withFileTypes: true }).filter((x) => x.isDirectory()).length;
const POP = nDirs("popplay/games"), COZY = nDirs("cozyplay/games");
const P = {
  vi: {
    path: "/san-pham/", lang: "vi", t: "Sản phẩm Night Play (nightplay.vn): Khám Phá Vũ Trụ, Titanic, Đại Dương, Rừng Xanh, Bầu Trời, Lòng Đất, Rubik 3D, Học Vui, Ngoại Ngữ, Tin học và game",
    d: `Night Play gồm Khám Phá Vũ Trụ 3D, Khám Phá Titanic 3D, Khám Phá Đại Dương 3D, Khám Phá Rừng Xanh 3D, Khám Phá Bầu Trời 3D, Khám Phá Lòng Đất 3D, Rubik 3D, Học Vui lớp 1–5, Ngoại Ngữ (Anh, Nhật, Hàn), Tin học lớp 1 và 3–12 và ${POP + COZY} game không quảng cáo. Đối tượng, điểm nổi bật và giá từng sản phẩm.`,
    h1: "Night Play gồm những sản phẩm nào?", lead: ABOUT.vi,
    home: "Trang chủ", prods: [
      ["Khám Phá Vũ Trụ 3D", "/vu-tru/", "Bay quanh Hệ Mặt Trời, đặt chân lên hành tinh và dạo khắp Trái Đất ngay trên trình duyệt.", "Mọi lứa tuổi: học sinh, phụ huynh, người thích khoa học", [`${ST.bodies} thiên thể: Mặt Trời, các hành tinh, mặt trăng và vật thể nhỏ, có số liệu và lời kể tiếng Việt, tiếng Anh`, `Địa cầu ${ST.countries} quốc gia và vùng lãnh thổ, ${ST.panos} nơi có ảnh phố 360° để đặt chân`, `${ST.fx} hiện tượng mô phỏng (nhật thực, cực quang, núi lửa, mưa sao băng), đi bộ trên Sao Hỏa, Mặt Trăng và vịnh Hạ Long 3D`], "Miễn phí", "Vào Khám Phá Vũ Trụ"],
      ["Khám Phá Titanic 3D", "/titanic/", "Bước lên boong RMS Titanic năm 1912, ngày và đêm, rồi lặn xuống xác tàu.", "Người thích lịch sử, học sinh, phụ huynh", ["Con tàu dựng 3D, đi bộ vào hơn 30 khu từ Cầu thang lớn tới buồng nồi hơi, bản đồ cắt dọc các boong", "Chế độ Đêm định mệnh theo các mốc giờ của đêm 14 rạng 15/4/1912, có tàu cứu hộ Carpathia; xác tàu ở độ sâu 3.800 m", "Mỗi chi tiết ghi độ chắc chắn và nguồn; lời kể tiếng Việt và tiếng Anh"], "Miễn phí", "Vào Khám Phá Titanic"],
      ["Khám Phá Đại Dương 3D", "/dai-duong/", "Lặn từ mặt biển xuống đáy rãnh Mariana, gặp sinh vật ở từng độ sâu và nghe lời kể.", "Mọi lứa tuổi: học sinh, phụ huynh, người thích động vật", ["40 loài, từ cá hề tới cá voi xanh và cá quỷ đen, có mô hình 3D, kích thước so với thợ lặn, nguồn và độ chắc chắn", "5 vùng nước theo độ sâu (0–10.994 m), thanh trượt độ sâu, ánh sáng và sinh vật đổi theo từng vùng", "Tiếng thật của một số loài, lời kể tiếng Việt và tiếng Anh, Sổ tay nhà thám hiểm và chế độ cho bé"], "Miễn phí", "Vào Khám Phá Đại Dương"],
      ["Khám Phá Rừng Xanh 3D", "/rung-xanh/", "Leo từ thảm lá mục lên tầng vượt tán của rừng mưa, gặp các loài theo từng tầng, ngày và đêm.", "Mọi lứa tuổi: học sinh, phụ huynh, người thích động vật", ["45 loài, 29 loài ở Việt Nam như sao la, voọc chà vá chân xám, tê tê Java; 34 mô hình 3D có ghi công (nêu rõ khi là mô hình minh hoạ), kích thước, độ cao, hạng IUCN và nguồn", "5 tầng rừng từ thảm lá mục tới tầng vượt tán, thanh trượt độ cao, công tắc ngày/đêm, 9 khu rừng từ Cúc Phương tới Amazon và taiga", "Tiếng thật của một số loài từ Wikimedia Commons, lời kể tiếng Việt và tiếng Anh, Sổ tay nhà thám hiểm"], "Miễn phí", "Vào Khám Phá Rừng Xanh"],
      ["Khám Phá Bầu Trời 3D", "/bau-troi/", "Bay từ ngọn cỏ lên 11.300 m, gặp loài bay theo từng tầng trời và bay như chim.", "Mọi lứa tuổi: học sinh, phụ huynh, người thích động vật", ["39 loài bay, 23 loài ở Việt Nam như sếu đầu đỏ, cò thìa mặt đen, rẽ mỏ thìa; mô hình 3D có ghi công (nêu rõ khi là mô hình minh hoạ), kích thước, độ cao, hạng IUCN và nguồn", "5 tầng trời từ sát mặt đất tới tầng kỷ lục 8.000–12.000 m, thanh trượt độ cao, ngày/đêm, chế độ bay như chim, các kỷ lục kèm năm (chỗ chưa thống nhất có ghi rõ)", "Tiếng thật của một số loài từ Wikimedia Commons và Dịch vụ Công viên Quốc gia Mỹ, lời kể tiếng Việt và tiếng Anh, Sổ tay"], "Miễn phí", "Vào Khám Phá Bầu Trời"],
      ["Khám Phá Lòng Đất 3D", "/long-dat/", "Chui xuống hang sâu rồi lùi về quá khứ, gặp loài sống dưới đất và hoá thạch theo từng tầng.", "Mọi lứa tuổi: học sinh, phụ huynh, người thích động vật và khoa học", ["40 loài, 14 loài ở Việt Nam, 10 loài hoá thạch đã tuyệt chủng kèm niên đại; 17 mô hình 3D có ghi công (nêu rõ khi là mô hình minh hoạ), kích thước, độ sâu (ước tính khi chưa có số đo), hạng IUCN và nguồn", "4 tầng từ hang nông tới hang sâu, nước ngầm và hoá thạch, 7 điểm gặp như hang Sơn Đoòng, soi đèn pin trong hang tối, xem tổ kiến cắt ngang, cột địa tầng từ bọ ba thuỳ tới voi ma mút", "9 tiếng thật từ Wikimedia Commons, lời kể tiếng Việt và tiếng Anh, Sổ tay"], "Miễn phí", "Vào Khám Phá Lòng Đất"],
      ["Rubik 3D", "/rubik/", "Xoay khối Rubik bằng tay, học từ số 0 và bấm Giải giúp khi bí.", "Người mới học Rubik, học sinh, người thích giải đố", ["Khối 2×2 đến 5×5, chạm để xoay lớp, kéo để xoay cả khối", "Khoá học 8 bài, nhập màu khối thật hoặc quét bằng camera để nhận lời giải từng bước", "Thư viện công thức, chế độ bịt mắt, hẹn giờ Ao5/Ao12, chế độ mù màu, dùng được khi mất mạng"], "Miễn phí", "Vào Rubik 3D"],
      ["Học Vui lớp 1–5", "/hoc/", "Toán, Tiếng Việt, Tiếng Anh theo chương trình GDPT 2018, mỗi chủ đề là một trò chơi.", "Học sinh tiểu học và phụ huynh", ["Ba môn với ba linh vật: Mochi Toán, Mầm Tiếng Việt, Bibi English; linh vật gợi ý từng bước, không đưa đáp án ngay", "Ba thế giới nuôi và xây từ sao kiếm được: Khu Vườn, Vườn Thú, Khu Chợ", "Trang cho phụ huynh: cổng người lớn, hẹn giờ học, xem chỗ bé còn yếu; dữ liệu nằm trên thiết bị"], "Học thử miễn phí; gói Học Vui Plus trả trước, không tự gia hạn", "Vào Học Vui"],
      ["Ngoại Ngữ", "/ngoaingu/", "Luyện tiếng Anh, Nhật, Hàn: từ vựng, nghe, đọc và nói với giáo viên AI.", "Người học từ sơ cấp tới trung cấp, học sinh và người đi làm", ["Khoá theo cấp A1 đến B2, mỗi cấp 10 chương; hết cấp có bài thi 4 kỹ năng và giấy chứng nhận tra cứu bằng mã", "Từ vựng JLPT N5–N1 (4.500 từ) và TOPIK 1–6 (5.601 từ), bảng IPA, kho tình huống, lộ trình 7 và 30 ngày", "Công cụ kiểm lỗi ngữ pháp và chấm IELTS Writing bằng AI; nội dung tiếng Nhật và tiếng Hàn đang chờ người bản ngữ duyệt"], "Dùng thử miễn phí; gói giáo viên AI tuỳ chọn, giá hiện rõ trước khi thanh toán", "Vào Ngoại Ngữ"],
      ["Tin học lớp 1 và 3–12", "/tinhoc/", "Bài học Tin học tương tác bằng hình động và thao tác chạm, mở dần theo từng lớp.", "Học sinh lớp 1 và lớp 3 đến 12 (chỉ có tiếng Việt)", ["Mỗi lớp một lộ trình riêng: lớp 1 và 3–12 theo chương trình, lớp 1 là làm quen do Học Vui tự soạn", "Học ngay trên điện thoại bằng chạm, kéo, thả, không cần cài đặt", "Chọn lớp rồi vào bài, tiến độ lưu trên thiết bị"], "Miễn phí", "Vào Tin học"],
      ["Pop Play", "/popplay/", `${POP} game ngắn cho bé học chữ, số, màu và nhịp.`, "Bé nhỏ và bố mẹ (bố mẹ nên ngồi cùng bé)", ["Mỗi game một màn hình, chơi vài phút, không quảng cáo, không tài khoản, không ô gõ tên", "Khu vực phụ huynh: đặt giới hạn thời gian chơi mỗi ngày và bật/tắt từng game", "Mở lại được khi mất mạng sau lần vào đầu tiên"], "Miễn phí để chơi", "Chơi Pop Play"],
      ["Night Play (Cozy)", "/cozyplay/", `${COZY} game giải toả đậm chất Việt cho người lớn.`, "Người đi làm, sinh viên", ["Game ngắn một màn hình, hợp giờ nghỉ, không quảng cáo, không theo dõi cá nhân", "Mọi chế độ chơi và độ khó đều miễn phí", "Chơi hộ: bạn chơi tiếp ván dở qua liên kết; thách đấu: gửi liên kết để đấu cùng ván"], "Miễn phí; Night Pass chỉ mở thêm giao diện", "Chơi Night Play"],
    ],
    labels: { who: "Dành cho", has: "Điểm nổi bật", price: "Giá" },
    plansH: "Night Pass: chỉ mở giao diện, game vẫn miễn phí", plansHead: ["Gói", "Giá", "Hiệu lực"],
    plans: [["Night Pass 1 ngày", "9.000đ", "1 ngày"], ["Night Pass 1 tuần", "18.000đ", "7 ngày"], ["Night Pass 1 tháng", "36.000đ", "30 ngày"], ["Night Pass 1 năm", "199.000đ", "365 ngày"]],
    plansNote: "Night Pass mở thêm các giao diện đặc biệt của game; mọi game và chế độ chơi vẫn miễn phí. Trả một lần, không tự gia hạn; hết hạn quay về giao diện thường. Thanh toán chuyển khoản VietQR.",
    faqH: "Câu hỏi thường gặp", faq: [
      ["Night Play có miễn phí không?", "Chơi và học miễn phí, không cần tài khoản. Các gói tuỳ chọn gồm Night Pass (mở giao diện đặc biệt), Học Vui Plus và giáo viên AI của Ngoại Ngữ."],
      ["Có cần cài ứng dụng không?", "Không. Mở trình duyệt và vào nightplay.vn; có thể thêm vào màn hình chính. Nhiều game chạy được cả khi mất mạng sau lần mở đầu."],
      ["Dữ liệu của bé có an toàn không?", "Pop Play và Học Vui không có quảng cáo hay chat tự do với người lạ. Tiến độ của bé nằm trên thiết bị. Chi tiết ở Chính sách bảo mật."],
      ["Ngoại Ngữ dạy những ngôn ngữ nào?", "Tiếng Anh, tiếng Nhật và tiếng Hàn, khoá theo cấp A1 đến B2, kèm bộ từ vựng JLPT và TOPIK."],
      ["Số liệu trong trang lấy từ đâu?", "Các con số (thiên thể, quốc gia, số game) được đọc từ dữ liệu của chính sản phẩm và cập nhật mỗi lần xuất bản trang."],
    ],
    cta: "Chơi ngay", ctaH: "/play/", more: "Đọc thêm", moreH: "/bai-viet/", moreT: "Bài viết hướng dẫn và giải thích chi tiết",
  },
  en: {
    path: "/en/products/", lang: "en", t: "Night Play products (nightplay.vn): Space, Titanic, Ocean, Rainforest, Sky, Underground, Rubik 3D, Fun Learning, Languages, Computer Science and games",
    d: `Night Play includes Explore the Universe 3D, Explore Titanic 3D, Explore the Ocean 3D, Explore the Rainforest 3D, Explore the Sky 3D, Explore the Underground 3D, Rubik 3D, Fun Learning for Grades 1–5, Languages (English, Japanese, Korean), Computer Science for Grades 1 and 3–12 and ${POP + COZY} ad-free games. Audience, highlights and prices.`,
    h1: "What products does Night Play include?", lead: ABOUT.en,
    home: "Home", prods: [
      ["Explore the Universe 3D", "/en/vu-tru/", "Fly around the Solar System, set foot on planets and roam the whole Earth in your browser.", "All ages: students, parents, science fans", [`${ST.bodies} bodies: the Sun, planets, moons and small bodies, with real figures and narration in Vietnamese and English`, `A globe of ${ST.countries} countries and territories, with ${ST.panos} places in 360° street photos to stand in`, `${ST.fx} simulated phenomena (eclipses, auroras, volcanoes, meteor showers) and walks on Mars, the Moon and a simulated 3D Ha Long Bay`], "Free", "Open Explore the Universe"],
      ["Explore Titanic 3D", "/en/titanic/", "Step aboard RMS Titanic in 1912, by day and night, then dive to the wreck.", "History fans, students, parents", ["The ship in 3D: walk into more than 30 zones from the Grand Staircase to the boiler rooms, with a cutaway deck map", "The Fatal Night mode follows the timed moments of 14–15 April 1912, including the rescue ship Carpathia; the wreck lies at 3,800 m", "Every detail carries a certainty label and its source; narration in Vietnamese and English"], "Free", "Open Explore Titanic"],
      ["Explore the Ocean 3D", "/en/dai-duong/", "Dive from the surface to the bottom of the Mariana Trench, meet animals at every depth and listen to the story.", "All ages: students, parents, animal fans", ["40 animals, from clownfish to the blue whale and the black seadevil, with 3D models, size compared with a diver, sources and certainty labels", "Five ocean zones by depth (0–10,994 m) with a depth slider; light and animals change in each zone", "Real recordings of some animals, narration in Vietnamese and English, an Explorer's Journal and a kids mode"], "Free", "Open Explore the Ocean"],
      ["Explore the Rainforest 3D", "/en/rung-xanh/", "Climb from the leaf litter to the emergent layer of the rainforest and meet animals in each layer, by day and by night.", "All ages: students, parents, animal fans", ["45 animals, 29 of them in Vietnam such as the saola, grey-shanked douc and Sunda pangolin; 34 credited 3D models (marked when a model is only illustrative), with size, height, IUCN status and sources", "Five forest layers from the leaf litter to the emergent layer, a height slider, a day/night switch and nine forests from Cuc Phuong to the Amazon and the taiga", "Real recordings of some animals from Wikimedia Commons, narration in Vietnamese and English and an Explorer's Journal"], "Free", "Open Explore the Rainforest"],
      ["Explore the Sky 3D", "/en/bau-troi/", "Fly from the grass tips up to 11,300 m, meet flying animals layer by layer and fly like a bird.", "All ages: students, parents, animal fans", ["39 flying animals, 23 of them in Vietnam such as the sarus crane, black-faced spoonbill and spoon-billed sandpiper; credited 3D models (marked when a model is only illustrative), with size, altitude, IUCN status and sources", "Five layers of sky from the ground to the record layer at 8,000–12,000 m, an altitude slider, day and night, a fly-like-a-bird mode and records with their year (disputed figures are marked)", "Real recordings of some animals from Wikimedia Commons and the US National Park Service, narration in Vietnamese and English and a Journal"], "Free", "Open Explore the Sky"],
      ["Explore the Underground 3D", "/en/long-dat/", "Dig into deep caves and travel back in time, meeting animals from the soil and fossils layer by layer.", "All ages: students, parents, animal and science fans", ["40 animals, 14 of them in Vietnam and 10 extinct fossil species with their ages; 17 credited 3D models (marked when a model is only illustrative), with size, depth (marked as an estimate when not measured), IUCN status and sources", "Four layers from shallow burrows to deep caves, groundwater and fossils, seven places such as Sơn Đoòng cave, a headlamp for dark caves, a cut-open ant nest and a fossil column from trilobites to mammoths", "9 real recordings from Wikimedia Commons, narration in Vietnamese and English and a Journal"], "Free", "Open Explore the Underground"],
      ["Rubik 3D", "/en/rubik/", "Turn a Rubik-style cube by hand, learn from zero and tap Solve for me when stuck.", "New cubers, students, puzzle fans", ["2×2 to 5×5 cubes: touch to turn a layer, drag to turn the whole cube", "An 8-lesson course; enter your real cube's colours or scan it with the camera for a step-by-step solution", "A formula library, blindfold mode, Ao5/Ao12 timer, colour-blind mode and offline use"], "Free", "Open Rubik 3D"],
      ["Fun Learning, Grades 1–5", "/en/hoc/", "Maths, Vietnamese and English following Vietnam's 2018 curriculum; every topic is a small game.", "Primary students and parents", ["Three subjects with three mascots: Mochi Maths, Mầm Vietnamese, Bibi English; the mascot hints step by step and never just gives the answer", "Three worlds to grow and build with stars you earn: the Garden, the Zoo and the Market", "A parent area: adult gate, daily study timer and where your child needs help; data stays on the device"], "Free trial; Fun Learning Plus is prepaid with no auto-renewal", "Open Fun Learning"],
      ["Languages", "/en/ngoaingu/", "Practise English, Japanese and Korean: vocabulary, listening, reading and speaking with an AI teacher.", "Beginner to intermediate learners, students and professionals", ["Courses by level A1 to B2, 10 units per level; after each level a four-skill exam and a certificate you can verify by code", "JLPT N5–N1 vocabulary (4,500 words) and TOPIK 1–6 (5,601 words), an IPA chart, situations to role-play, and 7- and 30-day plans", "Grammar checker and AI IELTS Writing scoring; Japanese and Korean content is still awaiting native-speaker review"], "Free trial; optional AI teacher plan, with the price shown before payment", "Open Languages"],
      ["Computer Science, Grades 1 and 3–12", "/tinhoc/", "Interactive Computer Science lessons with animations and touch, unlocked grade by grade (in Vietnamese only).", "Students in Grades 1 and 3 to 12", ["A separate path for each grade: 3–12 follow the curriculum, grade 1 is our own introduction", "Learn on a phone by tapping and dragging, nothing to install", "Pick a grade and start; progress is saved on the device"], "Free", "Open Computer Science"],
      ["Pop Play", "/popplay/", `${POP} short games for kids to learn letters, numbers, colours and rhythm.`, "Young children and their parents (parents should sit with small children)", ["One screen per game, a few minutes each, no ads, no account, no name box", "A parent area: daily play-time limit and a switch for each game", "Reopens offline after the first visit"], "Free to play", "Play Pop Play"],
      ["Night Play (Cozy)", "/cozyplay/", `${COZY} cosy stress-relief games with a Vietnamese flavour for adults.`, "Working adults, students", ["Short one-screen games for breaks, no ads and no personal tracking", "Every play mode and difficulty is free", "Play-for-me: a friend continues your game by link; challenge: send a link to compete on the same run"], "Free; Night Pass only unlocks extra themes", "Play Night Play"],
    ],
    labels: { who: "Who it is for", has: "Highlights", price: "Price" },
    plansH: "Night Pass: themes only, games stay free", plansHead: ["Plan", "Price", "Valid for"],
    plans: [["Night Pass 1 day", "9,000 VND", "1 day"], ["Night Pass 1 week", "18,000 VND", "7 days"], ["Night Pass 1 month", "36,000 VND", "30 days"], ["Night Pass 1 year", "199,000 VND", "365 days"]],
    plansNote: "Night Pass unlocks special game themes; every game and play mode stays free. One-time payment with no auto-renewal; after it ends you go back to the standard themes. Payment by VietQR bank transfer.",
    faqH: "Frequently asked questions", faq: [
      ["Is Night Play free?", "Playing and learning are free with no account. Optional plans are Night Pass (special themes), Fun Learning Plus and the AI teacher in Languages."],
      ["Do I need to install an app?", "No. Open nightplay.vn in a browser; you can add it to your home screen. Many games also work offline after the first visit."],
      ["Is my child's data safe?", "Pop Play and Fun Learning have no ads and no free chat with strangers. Your child's progress stays on the device. See the Privacy Policy."],
      ["Which languages can I learn?", "English, Japanese and Korean, in courses from A1 to B2, with JLPT and TOPIK vocabulary sets."],
      ["Where do the figures on this page come from?", "Counts (bodies, countries, games) are read from the products' own data and refreshed each time the page is published."],
    ],
    cta: "Play now", ctaH: "/play/", more: "", moreH: "", moreT: "",
  },
};
const li = (a) => a.map((x) => `<li>${x}</li>`).join("");
const slug = (u) => u.replace(/\W+/g, "");
/* ảnh chụp thật mỗi sản phẩm (lp/img/worlds, articles): [src, rộng, cao, alt vi, alt en, ảnh dọc?] */
const IMG = [["/lp/img/worlds/vutru.webp", 1000, 750, "Màn hình Khám Phá Vũ Trụ 3D", "Explore the Universe 3D screen"],
  ["/lp/img/worlds/titanic.webp", 1000, 750, "Màn hình Khám Phá Titanic 3D", "Explore Titanic 3D screen"],
  ["/lp/img/worlds/daiduong.webp", 1000, 750, "Màn hình Khám Phá Đại Dương 3D", "Explore the Ocean 3D screen"],
  ["/lp/img/worlds/rungxanh.webp", 1000, 750, "Màn hình Khám Phá Rừng Xanh 3D", "Explore the Rainforest 3D screen"],
  ["/lp/img/worlds/bautroi.webp", 1000, 750, "Màn hình Khám Phá Bầu Trời 3D", "Explore the Sky 3D screen"],
  ["/lp/img/worlds/longdat.webp", 1000, 750, "Màn hình Khám Phá Lòng Đất 3D", "Explore the Underground 3D screen"],
  ["/lp/img/worlds/rubik.webp", 1000, 750, "Màn hình Rubik 3D", "Rubik 3D screen"],
  ["/lp/img/worlds/hocvui.webp", 1000, 750, "Màn hình Học Vui", "Fun Learning screen"],
  ["/lp/img/worlds/ngoaingu.webp", 1000, 750, "Màn hình Ngoại Ngữ", "Languages screen"],
  ["/lp/img/worlds/tinhoc.webp", 840, 1120, "Màn hình Tin học", "Computer Science screen", 1],
  ["/lp/img/articles/popplay.webp", 1200, 750, "Màn hình chọn game của Pop Play", "Pop Play game picker screen"],
  ["/lp/img/worlds/game.webp", 800, 1040, "Màn hình chọn game Night Play", "Night Play game picker screen", 1]];
function build(c) {
  const vi = c.lang === "vi", alt = [["vi", "/san-pham/"], ["en", "/en/products/"], ["x-default", "/san-pham/"]];
  const em = vi ? "sản phẩm nào" : "products";
  const h1 = c.h1.replace(em, `<em>${em}</em>`);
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
<div class="copy"><h2>${p[0]}</h2><p class="hook">${p[2]}</p>
<p class="who"><b>${c.labels.who}:</b> ${p[3]}.</p>
<h3>${c.labels.has}</h3><ul class="pts">${li(p[4])}</ul>
<span class="price"><b>${c.labels.price}:</b> ${p[5]}</span><br>
<a class="btn pri" href="${p[1]}">${p[6]}</a></div>
<div class="pic${m[5] ? " tall" : ""}"><img src="${m[0]}" width="${m[1]}" height="${m[2]}" alt="${vi ? m[3] : m[4]}" loading="lazy" decoding="async"></div></section>`; }).join("\n")}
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
    { "@type": "ItemList", name: c.h1, itemListElement: c.prods.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "WebApplication", name: p[0], description: p[2], url: SITE + p[1], applicationCategory: i >= 6 ? "GameApplication" : "EducationalApplication", operatingSystem: "Web", inLanguage: c.lang, offers: { "@type": "Offer", price: "0", priceCurrency: "VND" } } })) },
    crumbs([[c.home, c.lang === "vi" ? "/" : "/en/"], [c.h1, c.path]]), faq(c.faq)];
  return page({ langHref: c.lang === "vi" ? "/en/products/" : "/san-pham/", lang: c.lang, path: c.path, title: c.t, desc: c.d, alt, body, graph, css: ["/lp/page-article.css", "/lp/page-cards.css"], cls: "prod-pg" });
}
module.exports = { vi: build(P.vi), en: build(P.en), paths: { vi: P.vi.path, en: P.en.path } };
