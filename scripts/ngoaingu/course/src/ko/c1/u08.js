/* Chương 8: Truyền thông và mạng xã hội (-는 한편: đồng thời, mặt khác) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(8, {
  title: L("Truyền thông và mạng xã hội", "Media and social networks"),
  cando: {
    vi: ["Nêu hai mặt song song của một vấn đề bằng ~는 한편", "Thảo luận về tin giả, quyền riêng tư và ảnh hưởng của SNS", "Phân tích tin tức, quảng cáo và bình luận bằng văn phong trang trọng"],
    en: ["I can state two parallel sides of an issue with ~는 한편", "I can discuss fake news, privacy and the influence of SNS", "I can analyse news, ads and comments in a formal register"],
  },
  vocab: {
    title: L("Từ vựng: truyền thông và SNS", "Vocabulary: media and SNS"),
    words: [
      { t: "언론", vi: "báo chí, truyền thông", ipa: "eonron", ex: "언론은 사실을 정확하게 전달해야 한다.", exVi: "Báo chí phải truyền đạt sự thật chính xác." },
      { t: "보도", vi: "đưa tin", ipa: "bodo", ex: "방송사가 사고 소식을 긴급 보도했다.", exVi: "Đài truyền hình đưa tin khẩn về vụ tai nạn." },
      { t: "여론", vi: "dư luận", ipa: "yeoron", ex: "여론이 정부 정책에 크게 영향을 받았다.", exVi: "Dư luận chịu ảnh hưởng lớn từ chính sách chính phủ." },
      { t: "허위 정보", vi: "thông tin sai lệch", ipa: "heowi jeongbo", ex: "허위 정보는 SNS에서 빠르게 퍼진다.", exVi: "Thông tin sai lệch lan nhanh trên SNS." },
      { t: "출처", vi: "nguồn gốc, nguồn tin", ipa: "chulcheo", ex: "기사의 출처를 확인하는 습관이 필요하다.", exVi: "Cần thói quen kiểm tra nguồn của bài báo." },
      { t: "확산", vi: "lan rộng", ipa: "hwaksan", ex: "논란이 온라인에서 빠르게 확산되었다.", exVi: "Tranh cãi lan nhanh trên mạng." },
      { t: "개인 정보", vi: "thông tin cá nhân", ipa: "gaein jeongbo", ex: "개인 정보를 보호하기 위한 법이 만들어졌다.", exVi: "Luật bảo vệ thông tin cá nhân đã được ban hành." },
      { t: "악성 댓글", vi: "bình luận ác ý", ipa: "akseong daetgeul", ex: "악성 댓글은 상처를 남긴다.", exVi: "Bình luận ác ý để lại tổn thương." },
      { t: "영향력", vi: "sức ảnh hưởng", ipa: "yeonghyangnyeok", ex: "인플루언서의 영향력이 커졌다.", exVi: "Sức ảnh hưởng của influencer đã lớn lên." },
      { t: "구독", vi: "đăng ký theo dõi", ipa: "gudok", ex: "채널 구독자가 백만 명을 넘었다.", exVi: "Số người đăng ký kênh vượt một triệu." },
      { t: "광고", vi: "quảng cáo", ipa: "gwanggo", ex: "광고임을 밝히지 않은 게시물이 문제가 되었다.", exVi: "Bài đăng không nói rõ là quảng cáo đã thành vấn đề." },
      { t: "비판적", vi: "mang tính phê phán", ipa: "bipanjeok", ex: "정보를 비판적으로 읽는 태도가 중요하다.", exVi: "Thái độ đọc thông tin có phê phán là quan trọng." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~는 한편", "Grammar: ~는 한편"),
    body: {
      point: L("Hai mặt song song: ~는 한편", "Two parallel aspects: ~는 한편"),
      rule: L(
        "Động từ + 는 한편, Tính từ + (으)ㄴ 한편, Danh từ + 인 한편, quá khứ ~(으)ㄴ 한편. Nghĩa: 'một mặt..., đồng thời / mặt khác...'. Hai vế được xem là hai khía cạnh cùng tồn tại. " +
        "Khác ~는 반면에 (đối lập, tương phản): 한편 chỉ ra điều thêm vào, không nhất thiết trái ngược. Văn viết trang trọng, báo chí, bài luận.",
        "Verb + 는 한편, adjective + (으)ㄴ 한편, noun + 인 한편. Meaning: 'on the one hand..., at the same time...'. " +
        "Unlike ~는 반면에 (contrast), 한편 adds a parallel aspect that need not be opposite. Formal writing and journalism."
      ),
      examples: [
        { t: "SNS는 소통을 쉽게 해 주는 한편 중독을 부를 수도 있다.", vi: "SNS một mặt giúp giao tiếp dễ dàng, mặt khác cũng có thể gây nghiện." },
        { t: "정부는 규제를 강화하는 한편 교육도 확대하기로 했다.", vi: "Chính phủ quyết định vừa tăng quản lý vừa mở rộng giáo dục." },
        { t: "이 앱은 편리한 한편 개인 정보 유출의 위험이 있다.", vi: "Ứng dụng này tiện lợi nhưng đồng thời có nguy cơ lộ thông tin cá nhân." },
        { t: "언론은 사실을 보도하는 한편 여론을 형성하기도 한다.", vi: "Báo chí một mặt đưa tin sự thật, mặt khác còn hình thành dư luận." },
        { t: "그는 학자인 한편 작가로도 활동하고 있다.", vi: "Ông ấy vừa là học giả vừa hoạt động như một nhà văn." },
      ],
      quiz: [
        fill("SNS는 소통을 쉽게 해 주___ 한편 중독의 위험도 있다.", "는", ["는", "ㄴ", "은"], ["Động từ + 는 한편.", "Verb + 는 한편."]),
        fill("이 앱은 편리___ 한편 위험도 있다.", "한", ["한", "하는", "할"]),
        mc(["Chọn câu dùng ~는 한편 đúng.", "Choose the correct use of ~는 한편."], ["정부는 규제를 강화하는 한편 교육도 확대했다.", "정부는 규제를 강화한 한편 교육도 확대했다요.", "정부는 규제를 강화하는 한편에 교육도 확대했다."], 0),
        order(["SNS는", "소통을", "쉽게", "하는", "한편", "중독을", "부르기도", "한다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: tin giả trên mạng", "Listening: fake news online"),
    body: {
      dialog: [
        { who: "A", t: "요즘 허위 정보가 너무 빨리 확산되는 것 같아요.", vi: "Dạo này thông tin sai lệch hình như lan quá nhanh." },
        { who: "B", t: "SNS는 정보를 빨리 전달하는 한편 사실 확인은 어렵게 만들죠.", vi: "SNS một mặt truyền tin nhanh, mặt khác lại làm việc xác minh khó." },
        { who: "A", t: "그래서 출처를 꼭 확인해야 한다고 하더군요.", vi: "Nên người ta nói nhất định phải kiểm tra nguồn." },
        { who: "B", t: "맞아요. 언론도 정확하게 보도해야 하고요.", vi: "Đúng thế. Báo chí cũng phải đưa tin chính xác." },
        { who: "A", t: "악성 댓글 문제는 어떻게 해결할 수 있을까요?", vi: "Vấn đề bình luận ác ý giải quyết thế nào?" },
        { who: "B", t: "법을 강화하는 한편 교육도 병행해야 한다고 생각해요.", vi: "Mình nghĩ cần vừa siết luật vừa giáo dục song song." },
        { who: "A", t: "개인 정보 보호도 마찬가지겠지요?", vi: "Bảo vệ thông tin cá nhân chắc cũng vậy nhỉ?" },
        { who: "B", t: "네, 비판적으로 읽는 태도가 가장 중요해요.", vi: "Vâng, thái độ đọc có phê phán là quan trọng nhất." },
      ],
      quiz: [
        mc(["Điều gì lan nhanh quá?", "What spreads too fast?"], ["Thông tin sai lệch", "Quảng cáo", "Tin thể thao"], 0),
        mc(["Cần kiểm tra điều gì?", "What must be checked?"], ["Nguồn tin", "Số người xem", "Giá quảng cáo"], 0),
        listen("법을 강화하는 한편 교육도 병행해야 한다고 생각해요.", ["법을 강화하는 한편 교육도 병행해야 한다고 생각해요.", "법을 강화하는 반면 교육은 필요 없다고 생각해요.", "교육을 강화하는 한편 법도 없애야 한다고 생각해요."], 0),
        mc(["Thái độ nào quan trọng nhất?", "Which attitude matters most?"], ["Đọc có phê phán", "Chia sẻ nhanh", "Không đọc tin"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: thảo luận về SNS", "Talk to the AI teacher: discuss SNS"),
    body: {
      goal: L("Nêu cả mặt lợi và mặt hại của SNS bằng ~는 한편.", "State both the benefits and harms of SNS using ~는 한편."),
      mustUse: ["는 한편", "허위 정보", "개인 정보", "영향력"],
      opener: { t: "안녕하세요. SNS가 우리 생활에 미치는 영향에 대해 어떻게 생각하십니까?", vi: "Xin chào. Bạn nghĩ SNS ảnh hưởng thế nào đến cuộc sống?" },
      persona: "new-friend",
      sit: "debate",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~는 한편 đúng", "Uses ~는 한편 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: viết đoạn bàn về SNS", "Task: a paragraph on SNS"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu bằng thể 한다체 về lợi và hại của SNS hoặc báo chí, dùng ~는 한편 ít nhất hai lần.", "Write 4 to 5 sentences in 한다체 on the pros and cons of SNS or the press, using ~는 한편 at least twice."),
      model: { t: "SNS는 소통을 쉽게 해 주는 한편 허위 정보를 빠르게 확산시키기도 한다. 정부는 규제를 강화하는 한편 미디어 교육도 확대해야 한다. 결국 정보를 비판적으로 읽는 태도가 필요하다.", vi: "SNS một mặt giúp giao tiếp dễ, mặt khác làm thông tin sai lệch lan nhanh. Chính phủ cần siết quản lý đồng thời mở rộng giáo dục truyền thông. Rốt cuộc cần thái độ đọc có phê phán." },
      rubric: R(["Nêu được hai mặt của vấn đề", "Presents two sides of the issue"], ["Dùng ~는 한편 đúng", "Uses ~는 한편 correctly"]),
    },
  },
  test: [
    mc(["\"언론\" nghĩa là gì?", "What does 언론 mean?"], ["Báo chí, truyền thông", "Quảng cáo", "Bình luận"], 0),
    mc(["\"출처\" nghĩa là gì?", "What does 출처 mean?"], ["Nguồn tin", "Tiêu đề", "Tác giả"], 0),
    mc(["\"확산\" nghĩa là gì?", "What does 확산 mean?"], ["Lan rộng", "Thu hẹp", "Xoá bỏ"], 0),
    mc(["\"악성 댓글\" nghĩa là gì?", "What does 악성 댓글 mean?"], ["Bình luận ác ý", "Lượt thích", "Quảng cáo"], 0),
    fill("정부는 규제를 강화하___ 한편 교육도 확대했다.", "는", ["는", "ㄴ", "은"]),
    fill("이 앱은 편리___ 한편 위험도 있다.", "한", ["한", "하는", "할"]),
    fill("그는 학자___ 한편 작가이다.", "인", ["인", "은", "이는"]),
    fill("언론은 사실을 보도하는 ___ 여론을 형성하기도 한다.", "한편", ["한편", "만큼", "대로"]),
    order(["언론은", "사실을", "보도하는", "한편", "여론도", "형성한다."]),
    order(["이", "앱은", "편리한", "한편", "위험도", "있다."]),
    listen("정보를 비판적으로 읽는 태도가 중요하다.", ["정보를 비판적으로 읽는 태도가 중요하다.", "정보를 빠르게 읽는 태도가 중요하다.", "정보를 비판하는 사람이 중요하다."], 0),
    listen("개인 정보를 보호하기 위한 법이 만들어졌다.", ["개인 정보를 보호하기 위한 법이 만들어졌다.", "개인 정보를 판매하기 위한 법이 만들어졌다.", "개인 정보를 보호하는 법이 없어졌다."], 0),
  ],
});
