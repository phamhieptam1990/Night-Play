/* Chương 6: Môi trường và công nghệ (-(으)ㅁ에 따라: cùng với sự thay đổi của..., khi...) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(6, {
  title: L("Môi trường và công nghệ", "Environment and technology"),
  cando: {
    vi: ["Diễn tả mối quan hệ thay đổi song song bằng ~(으)ㅁ에 따라", "Đọc và viết đoạn văn ngắn về biến đổi khí hậu và công nghệ xanh", "Nêu nguyên nhân, xu hướng và giải pháp bằng văn phong trang trọng"],
    en: ["I can express parallel change with ~(으)ㅁ에 따라", "I can read and write short texts on climate change and green technology", "I can state causes, trends and solutions in a formal register"],
  },
  vocab: {
    title: L("Từ vựng: môi trường và công nghệ", "Vocabulary: environment and technology"),
    words: [
      { t: "기후 변화", vi: "biến đổi khí hậu", ipa: "gihu byeonhwa", ex: "기후 변화는 전 세계의 문제이다.", exVi: "Biến đổi khí hậu là vấn đề của toàn thế giới." },
      { t: "탄소 배출", vi: "phát thải carbon", ipa: "tanso baechul", ex: "정부는 탄소 배출을 줄이는 정책을 발표했다.", exVi: "Chính phủ công bố chính sách giảm phát thải carbon." },
      { t: "재생 에너지", vi: "năng lượng tái tạo", ipa: "jaesaeng eneoji", ex: "재생 에너지의 비중이 점차 높아지고 있다.", exVi: "Tỉ trọng năng lượng tái tạo đang dần tăng." },
      { t: "해수면", vi: "mực nước biển", ipa: "haesumyeon", ex: "해수면이 상승하면 해안 도시가 위험해진다.", exVi: "Mực nước biển dâng thì các thành phố ven biển gặp nguy hiểm." },
      { t: "보급", vi: "phổ cập, phổ biến", ipa: "bogeup", ex: "전기차 보급이 빠르게 확대되고 있다.", exVi: "Việc phổ cập xe điện đang mở rộng nhanh." },
      { t: "재활용", vi: "tái chế", ipa: "jaehwalyong", ex: "플라스틱 재활용률을 높여야 한다.", exVi: "Cần nâng tỉ lệ tái chế nhựa." },
      { t: "친환경", vi: "thân thiện với môi trường", ipa: "chinhwangyeong", ex: "친환경 제품을 찾는 소비자가 늘었다.", exVi: "Người tiêu dùng tìm sản phẩm thân thiện môi trường đã tăng." },
      { t: "인공지능", vi: "trí tuệ nhân tạo", ipa: "ingongjineung", ex: "인공지능은 산업 전반을 바꾸고 있다.", exVi: "Trí tuệ nhân tạo đang thay đổi toàn bộ ngành nghề." },
      { t: "자동화", vi: "tự động hoá", ipa: "jadonghwa", ex: "공장 자동화로 일자리 구조가 달라졌다.", exVi: "Tự động hoá nhà máy làm cơ cấu việc làm thay đổi." },
      { t: "미세먼지", vi: "bụi mịn", ipa: "misemeonji", ex: "미세먼지가 심한 날에는 마스크를 써야 한다.", exVi: "Ngày bụi mịn nặng thì phải đeo khẩu trang." },
      { t: "개발", vi: "phát triển, nghiên cứu chế tạo", ipa: "gaebal", ex: "새로운 배터리 기술이 개발되었다.", exVi: "Một công nghệ pin mới đã được phát triển." },
      { t: "지속 가능하다", vi: "bền vững", ipa: "jisok ganeunghada", ex: "지속 가능한 발전을 위해 노력해야 한다.", exVi: "Phải nỗ lực vì sự phát triển bền vững." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~(으)ㅁ에 따라", "Grammar: ~(으)ㅁ에 따라"),
    body: {
      point: L("Thay đổi song song: ~(으)ㅁ에 따라", "Parallel change: ~(으)ㅁ에 따라"),
      rule: L(
        "Danh từ hoá động từ/tính từ bằng ~(으)ㅁ rồi thêm 에 따라: 발전하다 → 발전함에 따라, 높아지다 → 높아짐에 따라, 늘다 → 늚에 따라, 있다 → 있음에 따라. " +
        "Nghĩa: 'cùng với việc A thay đổi thì B cũng thay đổi'. Văn viết trang trọng, vế sau thường là sự thay đổi (늘다, 줄다, 달라지다), không dùng với mệnh lệnh hay rủ rê. Khác ~(으)ㄹ수록 (càng... càng) ở chỗ ~(으)ㅁ에 따라 nói về xu hướng khách quan, không nhấn mạnh mức độ.",
        "Nominalise the verb/adjective with ~(으)ㅁ, then add 에 따라: 발전하다 → 발전함에 따라, 늘다 → 늚에 따라. " +
        "Meaning: 'as A changes, B changes too'. Formal written style; the second clause usually states a change and cannot be a command or suggestion."
      ),
      examples: [
        { t: "기술이 발전함에 따라 생활이 편리해졌다.", vi: "Cùng với sự phát triển của công nghệ, cuộc sống trở nên tiện lợi." },
        { t: "기온이 높아짐에 따라 해수면도 상승하고 있다.", vi: "Khi nhiệt độ tăng, mực nước biển cũng đang dâng." },
        { t: "전기차가 보급됨에 따라 충전소가 크게 늘었다.", vi: "Khi xe điện được phổ cập, các trạm sạc tăng mạnh." },
        { t: "재활용률이 높아짐에 따라 쓰레기 처리 비용이 줄었다.", vi: "Khi tỉ lệ tái chế tăng, chi phí xử lý rác giảm." },
        { t: "인공지능이 확산됨에 따라 일자리의 형태도 달라지고 있다.", vi: "Khi AI lan rộng, hình thức việc làm cũng thay đổi." },
      ],
      quiz: [
        fill("기술이 발전___ 따라 생활이 편리해졌다.", "함에", ["함에", "하므로", "하기에"], ["Danh từ hoá 발전하다 → 발전함, rồi 에 따라.", "Nominalise 발전하다 → 발전함, then 에 따라."]),
        fill("기온이 높아___ 따라 빙하가 녹고 있다.", "짐에", ["짐에", "지음에", "졌음에"]),
        mc(["Chọn dạng đúng của 늘다 + ~(으)ㅁ에 따라.", "Choose the correct form of 늘다 + ~(으)ㅁ에 따라."], ["늚에 따라", "늘음에 따라", "늘기에 따라"], 0),
        order(["기술이", "발전함에", "따라", "생활이", "편리해졌다."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: bản tin về xe điện", "Listening: a news report on electric cars"),
    body: {
      dialog: [
        { who: "A", t: "요즘 길에서 전기차가 부쩍 많이 보이네요.", vi: "Dạo này trên đường thấy xe điện nhiều hẳn lên nhỉ." },
        { who: "B", t: "네, 전기차가 보급됨에 따라 충전소도 늘고 있다고 해요.", vi: "Vâng, nghe nói khi xe điện phổ cập thì trạm sạc cũng tăng." },
        { who: "A", t: "탄소 배출을 줄이는 데도 도움이 될까요?", vi: "Liệu điều đó có giúp giảm phát thải carbon không?" },
        { who: "B", t: "재생 에너지로 전기를 만들면 효과가 훨씬 크지요.", vi: "Nếu làm điện bằng năng lượng tái tạo thì hiệu quả lớn hơn nhiều." },
        { who: "A", t: "하지만 배터리 재활용 문제가 남아 있지 않나요?", vi: "Nhưng chẳng phải vẫn còn vấn đề tái chế pin sao?" },
        { who: "B", t: "맞아요. 그래서 새로운 기술 개발이 중요해요.", vi: "Đúng vậy. Vì thế việc phát triển công nghệ mới rất quan trọng." },
        { who: "A", t: "미세먼지도 줄어들었으면 좋겠어요.", vi: "Mình mong bụi mịn cũng giảm đi." },
        { who: "B", t: "지속 가능한 발전을 위해 우리 모두 노력해야 해요.", vi: "Vì sự phát triển bền vững, tất cả chúng ta phải nỗ lực." },
      ],
      quiz: [
        mc(["Khi xe điện phổ cập thì điều gì tăng?", "What increases as electric cars spread?"], ["Trạm sạc", "Bụi mịn", "Giá xăng"], 0),
        mc(["Hiệu quả lớn hơn khi điện được làm từ gì?", "When is the effect much greater?"], ["Năng lượng tái tạo", "Than đá", "Dầu mỏ"], 0),
        listen("전기차가 보급됨에 따라 충전소도 늘고 있다고 해요.", ["전기차가 보급됨에 따라 충전소도 늘고 있다고 해요.", "전기차가 비싸짐에 따라 충전소가 줄고 있다고 해요.", "전기차가 보급되면 주차장이 늘었다고 해요."], 0),
        mc(["Vấn đề còn lại là gì?", "What problem remains?"], ["Tái chế pin", "Giá điện", "Tiếng ồn"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: bàn về môi trường", "Talk to the AI teacher: the environment"),
    body: {
      goal: L("Trình bày xu hướng môi trường hoặc công nghệ, dùng ~(으)ㅁ에 따라.", "Describe an environmental or technology trend using ~(으)ㅁ에 따라."),
      mustUse: ["함에 따라", "기후 변화", "재생 에너지", "지속 가능"],
      opener: { t: "안녕하세요. 오늘은 환경 문제에 대해 이야기해 볼까요? 요즘 가장 심각하다고 생각하는 문제는 무엇입니까?", vi: "Xin chào. Hôm nay ta bàn về vấn đề môi trường nhé? Bạn cho vấn đề nào nghiêm trọng nhất hiện nay?" },
      persona: "new-friend",
      sit: "debate",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~(으)ㅁ에 따라 đúng", "Uses ~(으)ㅁ에 따라 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: viết đoạn về xu hướng", "Task: write about a trend"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu bằng thể 한다체 về một xu hướng môi trường hoặc công nghệ, dùng ít nhất hai lần ~(으)ㅁ에 따라.", "Write 4 to 5 sentences in 한다체 about an environmental or technology trend, using ~(으)ㅁ에 따라 at least twice."),
      model: { t: "기술이 발전함에 따라 재생 에너지의 비용이 크게 낮아졌다. 전기차가 보급됨에 따라 탄소 배출도 줄어들고 있다. 앞으로 지속 가능한 사회를 위해 개인의 노력도 필요하다.", vi: "Khi công nghệ phát triển, chi phí năng lượng tái tạo giảm mạnh. Khi xe điện phổ cập, phát thải carbon cũng giảm. Sắp tới, vì một xã hội bền vững, nỗ lực của cá nhân cũng cần thiết." },
      rubric: R(["Viết đúng văn phong trang trọng", "Uses a formal register"], ["Dùng ~(으)ㅁ에 따라 đúng", "Uses ~(으)ㅁ에 따라 correctly"]),
    },
  },
  test: [
    mc(["\"재생 에너지\" nghĩa là gì?", "What does 재생 에너지 mean?"], ["Năng lượng tái tạo", "Năng lượng hạt nhân", "Tiết kiệm điện"], 0),
    mc(["\"해수면\" nghĩa là gì?", "What does 해수면 mean?"], ["Mực nước biển", "Bãi biển", "Cá biển"], 0),
    mc(["\"보급\" nghĩa là gì?", "What does 보급 mean?"], ["Phổ cập", "Nhập khẩu", "Cấm"], 0),
    mc(["\"지속 가능하다\" nghĩa là gì?", "What does 지속 가능하다 mean?"], ["Bền vững", "Rất đắt", "Nguy hiểm"], 0),
    fill("인구가 증가___ 따라 쓰레기도 늘고 있다.", "함에", ["함에", "하므로", "하기에"]),
    fill("재활용률이 높아___ 따라 비용이 줄었다.", "짐에", ["짐에", "지음에", "졌음에"]),
    fill("기술이 발전함에 ___ 생활이 달라졌다.", "따라", ["따라", "의해", "대해"]),
    fill("산업이 성장___ 따라 에너지 수요가 늘었다.", "함에", ["함에", "하는", "하기"]),
    order(["전기차가", "보급됨에", "따라", "충전소가", "늘었다."]),
    order(["인공지능이", "확산됨에", "따라", "일자리가", "달라지고", "있다."]),
    listen("기후 변화는 전 세계의 문제이다.", ["기후 변화는 전 세계의 문제이다.", "기후 변화는 한 나라의 문제이다.", "환경 문제는 전 세계의 숙제이다."], 0),
    listen("지속 가능한 발전을 위해 노력해야 한다.", ["지속 가능한 발전을 위해 노력해야 한다.", "빠른 발전을 위해 투자해야 한다.", "지속 가능한 발전은 불가능하다."], 0),
  ],
});
