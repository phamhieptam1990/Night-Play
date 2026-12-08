/* Chương 4: Điện thoại thông minh và công nghệ (반말: nói thân mật với bạn; ~는 동안: trong khi) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(4, {
  title: L("Điện thoại thông minh và công nghệ", "Smartphones and technology"),
  cando: {
    vi: ["Nói chuyện thân mật với bạn bằng 반말", "Nói \"trong khi…\" bằng ~는 동안", "Nói về ứng dụng, tin nhắn và pin điện thoại"],
    en: ["I can chat casually with friends in 반말", "I can say \"while…\" with ~는 동안", "I can talk about apps, messages and phone battery"],
  },
  vocab: {
    title: L("Từ vựng: công nghệ", "Vocabulary: technology"),
    words: [
      { t: "스마트폰", vi: "điện thoại thông minh", ipa: "seumateupon", ex: "내 스마트폰은 새 거야.", exVi: "Điện thoại của mình là đồ mới." },
      { t: "앱", vi: "ứng dụng", ipa: "aep", ex: "이 앱은 무료야.", exVi: "Ứng dụng này miễn phí." },
      { t: "메시지", vi: "tin nhắn", ipa: "mesiji", ex: "친구한테 메시지가 왔어.", exVi: "Bạn nhắn tin cho mình." },
      { t: "충전기", vi: "cục sạc", ipa: "chungjeongi", ex: "충전기 좀 빌려줘.", exVi: "Cho mình mượn cục sạc với." },
      { t: "배터리", vi: "pin", ipa: "baeteori", ex: "배터리가 거의 없어.", exVi: "Pin gần hết rồi." },
      { t: "와이파이", vi: "wifi", ipa: "waipai", ex: "여기 와이파이가 빨라.", exVi: "Wifi ở đây nhanh." },
      { t: "검색해요", vi: "tìm kiếm", ipa: "geomsaekhaeyo", ex: "인터넷에서 길을 검색해요.", exVi: "Mình tìm đường trên mạng." },
      { t: "다운로드해요", vi: "tải về", ipa: "daunrodeuhaeyo", ex: "게임 앱을 다운로드해요.", exVi: "Mình tải ứng dụng trò chơi về." },
      { t: "화면", vi: "màn hình", ipa: "hwamyeon", ex: "화면이 깨졌어.", exVi: "Màn hình bị vỡ rồi." },
      { t: "비밀번호", vi: "mật khẩu", ipa: "bimilbeonho", ex: "비밀번호를 알려 줘.", exVi: "Cho mình biết mật khẩu nhé." },
      { t: "인터넷", vi: "mạng, internet", ipa: "inteonet", ex: "인터넷이 너무 느려.", exVi: "Mạng chậm quá." },
      { t: "보내요", vi: "gửi", ipa: "bonaeyo", ex: "친구한테 사진을 보내요.", exVi: "Mình gửi ảnh cho bạn." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: 반말 và ~는 동안", "Grammar: banmal and ~neun dongan"),
    body: {
      point: L("Nói thân mật (반말) với bạn bè và dùng ~는 동안", "Casual speech (반말) with friends and ~는 동안"),
      rule: L(
        "반말 = bỏ 요 của 해요체: 먹어요 → 먹어, 가요 → 가, 뭐 해요? → 뭐 해? Danh từ: 이에요/예요 → 이야/야 (나는 민수야). 네 → 응, 아니요 → 아니. Rủ nhau: ~자 (가자 = đi thôi). Cảm ơn/xin lỗi: 고마워, 미안해. " +
        "Chỉ dùng với bạn thân, bạn cùng tuổi hoặc em nhỏ; không dùng với thầy cô, người lớn hay người mới gặp. ~는 동안 = trong khi: 버스를 타는 동안 음악을 들어. Với danh từ: 방학 동안.",
        "반말 = drop the 요 of 해요체: 먹어요 → 먹어, 가요 → 가, 뭐 해요? → 뭐 해? Nouns: 이에요/예요 → 이야/야 (나는 민수야). 네 → 응, 아니요 → 아니. Suggesting: ~자 (가자 = let's go). Thanks/sorry: 고마워, 미안해. " +
        "Use only with close friends, peers or younger kids; never with teachers, elders or strangers. ~는 동안 = while: 버스를 타는 동안 음악을 들어. With nouns: 방학 동안."
      ),
      examples: [
        { t: "지금 뭐 해? 나는 게임 해.", vi: "Bây giờ cậu làm gì? Mình chơi game." },
        { t: "밥 먹었어? 응, 먹었어.", vi: "Cậu ăn cơm chưa? Ừ, ăn rồi." },
        { t: "나는 민수야. 너는 이름이 뭐야?", vi: "Mình là Min-su. Cậu tên gì?" },
        { t: "같이 게임하자!", vi: "Cùng chơi game đi!" },
        { t: "버스를 타는 동안 음악을 들어.", vi: "Mình nghe nhạc trong lúc đi xe buýt." },
        { t: "고마워. 와이파이 비밀번호 알려 줘.", vi: "Cảm ơn. Cho mình biết mật khẩu wifi nhé." },
      ],
      quiz: [
        fill("밥 먹었___?", "어", ["어", "어요", "습니다"], ["반말 bỏ 요: 먹었어.", "Casual speech drops 요: 먹었어."]),
        mc(["Với cô giáo, em nên nói thế nào?", "How should you speak to your teacher?"], ["선생님, 뭐 하세요?", "선생님, 뭐 해?", "선생님, 뭐 하냐?"], 0),
        fill("버스를 타는 ___ 음악을 들어요.", "동안", ["동안", "때문에", "후에"]),
        order(["지금", "뭐", "해?"]),
      ],
    },
  },
  listen: {
    title: L("Nghe: nhắn tin với bạn", "Listening: texting a friend"),
    body: {
      dialog: [
        { who: "A", t: "지우야, 지금 뭐 해?", vi: "Ji-u à, bây giờ cậu làm gì đó?" },
        { who: "B", t: "나는 앱을 다운로드해. 민수는 뭐 해?", vi: "Mình đang tải một ứng dụng. Còn Min-su làm gì?" },
        { who: "A", t: "나는 숙제하는 동안 음악을 들어.", vi: "Mình vừa làm bài vừa nghe nhạc." },
        { who: "B", t: "아, 맞다. 와이파이 비밀번호 알려 줘.", vi: "À đúng rồi. Cho mình mật khẩu wifi nhé." },
        { who: "A", t: "응, 문자로 보낼게.", vi: "Ừ, mình sẽ gửi qua tin nhắn." },
        { who: "B", t: "고마워. 그런데 내 배터리가 거의 없어.", vi: "Cảm ơn. Nhưng pin mình gần hết rồi." },
        { who: "A", t: "충전기 빌려줄까?", vi: "Mình cho mượn cục sạc nhé?" },
        { who: "B", t: "응, 좋아! 이따가 같이 게임하자.", vi: "Ừ, tốt quá! Lát nữa cùng chơi game nhé." },
      ],
      quiz: [
        mc(["Ji-u đang làm gì?", "What is Ji-u doing?"], ["Tải ứng dụng", "Làm bài tập", "Nghe nhạc"], 0),
        mc(["Min-su nghe nhạc khi nào?", "When does Min-su listen to music?"], ["Khi làm bài", "Khi đi xe buýt", "Khi ăn cơm"], 0),
        listen("와이파이 비밀번호 알려 줘.", ["와이파이 비밀번호 알려 줘.", "와이파이 비밀번호 몰라.", "충전기 좀 빌려줘."], 0),
        mc(["Min-su sẽ cho Ji-u mượn gì?", "What will Min-su lend Ji-u?"], ["Cục sạc", "Điện thoại", "Màn hình"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: nhắn tin kiểu bạn bè", "Talk to the AI teacher: friend-style texting"),
    body: {
      goal: L("Nói chuyện với một người bạn bằng 반말: hỏi bạn đang làm gì và rủ bạn chơi.", "Chat casually with a friend in 반말: ask what they are doing and invite them."),
      mustUse: ["야", "뭐 해", "동안", "하자"],
      opener: { t: "야, 뭐 해? 나 지금 스마트폰 게임을 하는 동안 심심해.", vi: "Này, cậu làm gì đó? Mình đang chơi game trên điện thoại mà chán quá." },
      persona: "buddy",
      sit: "textmeet",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng 반말 và ~는 동안 đúng", "Uses 반말 and ~는 동안 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: tin nhắn gửi bạn thân", "Task: a text to a close friend"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu 반말 gửi bạn thân: hỏi bạn làm gì, nói em đang làm gì và rủ bạn đi chơi.", "Write 3 to 4 casual sentences to a close friend: ask what they are doing, say what you are doing and invite them."),
      model: { t: "지우야, 뭐 해? 나는 숙제하는 동안 음악을 들어. 이따가 같이 놀자! 와이파이 비밀번호 좀 알려 줘.", vi: "Ji-u à, cậu làm gì đó? Mình vừa làm bài vừa nghe nhạc. Lát nữa cùng chơi nhé! Cho mình mật khẩu wifi với." },
      rubric: R(["Viết tin nhắn tự nhiên", "Writes a natural text"], ["Dùng 반말 và ~는 동안 đúng", "Uses 반말 and ~는 동안 correctly"]),
    },
  },
  test: [
    mc(["\"충전기\" nghĩa là gì?", "What does 충전기 mean?"], ["Cục sạc", "Màn hình", "Mật khẩu"], 0),
    mc(["\"비밀번호\" nghĩa là gì?", "What does 비밀번호 mean?"], ["Mật khẩu", "Ứng dụng", "Pin"], 0),
    mc(["\"보내요\" nghĩa là gì?", "What does 보내요 mean?"], ["Gửi", "Tải về", "Tìm kiếm"], 0),
    mc(["\"배터리\" nghĩa là gì?", "What does 배터리 mean?"], ["Pin", "Mạng", "Tin nhắn"], 0),
    fill("나는 지우___. 너는 누구야?", "야", ["야", "예요", "이에요"], ["Danh từ không có phụ âm cuối: 야.", "A noun with no final consonant takes 야."]),
    fill("응, 알겠___. 고마워.", "어", ["어", "어요", "습니다"]),
    fill("영화를 보는 ___ 팝콘을 먹어.", "동안", ["동안", "때문에", "후에"]),
    fill("우리 같이 놀___!", "자", ["자", "요", "죠"]),
    order(["지금", "뭐", "하고", "있어?"]),
    order(["숙제하는", "동안", "음악을", "들어."]),
    listen("친구한테 메시지를 보냈어.", ["친구한테 메시지를 보냈어.", "친구한테 메시지를 받았어.", "친구한테 전화를 걸었어."], 0),
    listen("배터리가 거의 없어.", ["배터리가 거의 없어.", "배터리가 아주 많아.", "충전기가 없어."], 0),
  ],
});
