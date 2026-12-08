/* Chương 10: Kế hoạch cuối tuần (고 싶어요, ㄹ까요?, 아요/어요 rủ rê) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(10, {
  title: L("Kế hoạch cuối tuần", "Weekend plans"),
  cando: {
    vi: ["Nói điều mình muốn làm bằng ~고 싶어요", "Rủ bạn bằng ~(으)ㄹ까요? và ~아요/어요", "Hẹn giờ và nơi gặp"],
    en: ["I can say what I want to do with ~고 싶어요", "I can invite a friend with ~(으)ㄹ까요? and ~아요/어요", "I can arrange a time and place to meet"],
  },
  vocab: {
    title: L("Từ vựng: cuối tuần", "Vocabulary: the weekend"),
    words: [
      { t: "주말", vi: "cuối tuần", ipa: "jumal", ex: "주말에 뭐 해요?", exVi: "Cuối tuần bạn làm gì?" },
      { t: "같이", vi: "cùng nhau", ipa: "gachi", ex: "같이 갈까요?", exVi: "Mình cùng đi nhé?" },
      { t: "바다", vi: "biển", ipa: "bada", ex: "주말에 바다에 가고 싶어요.", exVi: "Cuối tuần mình muốn đi biển." },
      { t: "놀이공원", vi: "công viên giải trí", ipa: "nori-gongwon", ex: "놀이공원에 가고 싶어요.", exVi: "Mình muốn đi công viên giải trí." },
      { t: "쇼핑", vi: "mua sắm", ipa: "syoping", ex: "저는 쇼핑하고 싶어요.", exVi: "Mình muốn đi mua sắm." },
      { t: "지하철", vi: "tàu điện ngầm", ipa: "jihacheol", ex: "지하철역에서 만나요.", exVi: "Mình gặp nhau ở ga tàu điện ngầm." },
      { t: "만나요", vi: "gặp (nhau)", ipa: "mannayo", ex: "일요일에 역에서 만나요.", exVi: "Chủ nhật mình gặp nhau ở nhà ga." },
      { t: "놀아요", vi: "chơi", ipa: "norayo", ex: "친구하고 공원에서 놀아요.", exVi: "Mình chơi ở công viên với bạn." },
      { t: "산책", vi: "đi dạo", ipa: "sanchaek", ex: "같이 산책할까요?", exVi: "Mình cùng đi dạo nhé?" },
      { t: "좋아요", vi: "được, tốt, hay đấy", ipa: "joayo", ex: "네, 좋아요.", exVi: "Vâng, được thôi." },
      { t: "어때요", vi: "thế nào, được không", ipa: "eottaeyo", ex: "토요일 어때요?", exVi: "Thứ Bảy được không?" },
      { t: "그럼", vi: "vậy thì", ipa: "geureom", ex: "그럼 토요일에 만나요.", exVi: "Vậy thì thứ Bảy gặp nhé." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~고 싶어요, ~(으)ㄹ까요?, ~아요/어요", "Grammar: ~고 싶어요, ~(으)ㄹ까요?, ~아요/어요"),
    body: {
      point: L("Nói điều muốn làm và rủ bạn cùng làm", "Saying what you want to do and inviting a friend"),
      rule: L(
        "Muốn làm gì: thân động từ + 고 싶어요 (가고 싶어요 = muốn đi, 먹고 싶어요 = muốn ăn). " +
        "Rủ bạn / hỏi ý kiến \"mình ... nhé?\": thân động từ + ㄹ까요? nếu thân kết thúc bằng nguyên âm (갈까요?, 만날까요?), + 을까요? nếu có phụ âm cuối (먹을까요?). " +
        "Đồng ý bằng 네, 좋아요 và rủ làm thật bằng đuôi 아요/어요: 같이 가요 = mình cùng đi nào. 같이 đặt trước động từ. " +
        "Hẹn: nơi + 에서 만나요, giờ/thứ + 에 (토요일에, 오전 열 시에).",
        "Want to: verb stem + 고 싶어요 (가고 싶어요 = want to go, 먹고 싶어요 = want to eat). " +
        "Inviting / \"shall we ...?\": stem + ㄹ까요? if the stem ends in a vowel (갈까요?, 만날까요?), + 을까요? if it ends in a consonant (먹을까요?). " +
        "Agree with 네, 좋아요 and make the invitation with 아요/어요: 같이 가요 = let's go together. 같이 goes before the verb. " +
        "Arranging: place + 에서 만나요, time/day + 에 (토요일에, 오전 열 시에)."
      ),
      examples: [
        { t: "주말에 바다에 가고 싶어요.", vi: "Cuối tuần mình muốn đi biển." },
        { t: "저는 놀이공원에서 놀고 싶어요.", vi: "Mình muốn chơi ở công viên giải trí." },
        { t: "같이 갈까요?", vi: "Mình cùng đi nhé?" },
        { t: "같이 산책할까요?", vi: "Mình cùng đi dạo nhé?" },
        { t: "네, 좋아요. 같이 가요.", vi: "Ừ, được. Mình cùng đi nào." },
        { t: "일요일에 지하철역에서 만나요.", vi: "Chủ nhật mình gặp nhau ở ga tàu điện ngầm." },
      ],
      quiz: [
        fill("주말에 바다에 가___ 싶어요.", "고", ["고", "서", "면"], ["Muốn làm gì: thân động từ + 고 싶어요.", "To want to do: verb stem + 고 싶어요."]),
        mc(["Câu nào dùng để rủ \"Mình cùng đi nhé?\"", "Which sentence invites someone: \"Shall we go together?\""], ["같이 갈까요?", "같이 갔어요.", "같이 안 가요."], 0),
        order(["주말에", "같이", "놀이공원에", "갈까요?"]),
        mc(["\"싶어요\" trong ~고 싶어요 nghĩa là gì?", "What does 싶어요 mean in ~고 싶어요?"], ["Muốn", "Đã", "Không"], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: rủ nhau đi biển", "Listening: planning a trip to the sea"),
    body: {
      dialog: [
        { who: "A", t: "란 씨, 주말에 뭐 해요?", vi: "Lan ơi, cuối tuần bạn làm gì?" },
        { who: "B", t: "저는 바다에 가고 싶어요.", vi: "Mình muốn đi biển." },
        { who: "A", t: "와, 좋아요! 같이 갈까요?", vi: "Ồ, hay quá! Mình cùng đi nhé?" },
        { who: "B", t: "네, 같이 가요. 토요일 어때요?", vi: "Ừ, cùng đi nào. Thứ Bảy được không?" },
        { who: "A", t: "좋아요. 몇 시에 만날까요?", vi: "Được. Mình gặp nhau lúc mấy giờ nhỉ?" },
        { who: "B", t: "오전 열 시에 역에서 만나요.", vi: "Mười giờ sáng gặp ở nhà ga nhé." },
        { who: "A", t: "네, 그럼 토요일에 만나요!", vi: "Ừ, vậy thứ Bảy gặp nhé!" },
        { who: "B", t: "네, 토요일에 만나요!", vi: "Ừ, thứ Bảy gặp nhé!" },
      ],
      quiz: [
        mc(["Lan muốn làm gì cuối tuần?", "What does Lan want to do this weekend?"], ["Đi biển", "Đi mua sắm", "Xem phim"], 0),
        mc(["Họ hẹn gặp vào ngày nào?", "On which day do they meet?"], ["Thứ Bảy", "Chủ nhật", "Thứ Hai"], 0),
        listen("같이 갈까요?", ["같이 갈까요?", "같이 갔어요?", "같이 가고 싶어요."], 0),
        mc(["Họ gặp nhau ở đâu, lúc mấy giờ?", "Where and when do they meet?"], ["Ở nhà ga, 10 giờ sáng", "Ở công viên, 3 giờ chiều", "Ở trường, 9 giờ sáng"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kế hoạch cuối tuần", "Talk to the AI teacher: weekend plans"),
    body: {
      goal: L("Nói cuối tuần em muốn làm gì, rủ bạn đi cùng và hẹn giờ.", "Say what you want to do this weekend, invite your friend and set a time."),
      mustUse: ["가고 싶어요", "같이", "갈까요", "좋아요"],
      opener: { t: "안녕하세요! 주말에 뭐 하고 싶어요?", vi: "Xin chào! Cuối tuần bạn muốn làm gì?" },
      persona: "new-friend",
      sit: "weekend",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Dùng ~고 싶어요 và ~ㄹ까요 đúng", "Uses ~고 싶어요 and ~ㄹ까요 correctly"]),
    },
  },
  task: {
    title: L("Bài tập: rủ bạn cuối tuần", "Task: invite a friend for the weekend"),
    body: {
      kind: "speak",
      prompt: L("Nói 3 đến 4 câu: cuối tuần em muốn đi đâu, rủ bạn đi cùng, hẹn giờ và nơi gặp.", "Say 3 to 4 sentences: where you want to go this weekend, invite a friend, then set a time and place."),
      model: { t: "주말에 바다에 가고 싶어요. 같이 갈까요? 토요일 오전 열 시에 역에서 만나요.", vi: "Cuối tuần mình muốn đi biển. Mình cùng đi nhé? Thứ Bảy mười giờ sáng gặp ở nhà ga." },
      rubric: R(["Có điều muốn làm, lời rủ và hẹn gặp", "Includes a wish, an invitation and a meeting plan"], ["Dùng ~고 싶어요 và ~ㄹ까요 đúng", "Uses ~고 싶어요 and ~ㄹ까요 correctly"]),
    },
  },
  test: [
    mc(["\"주말\" nghĩa là gì?", "What does 주말 mean?"], ["Cuối tuần", "Hôm nay", "Buổi sáng"], 0),
    mc(["\"같이\" nghĩa là gì?", "What does 같이 mean?"], ["Cùng nhau", "Một mình", "Nhanh"], 0),
    mc(["\"쇼핑\" nghĩa là gì?", "What does 쇼핑 mean?"], ["Mua sắm", "Đi dạo", "Học bài"], 0),
    mc(["\"바다\" nghĩa là gì?", "What does 바다 mean?"], ["Biển", "Núi", "Công viên"], 0),
    fill("바다에 가___ 싶어요.", "고", ["고", "서", "면"]),
    fill("같이 ___?", "갈까요", ["갈까요", "갔어요", "가고"]),
    fill("일요일에 역에서 ___.", "만나요", ["만나요", "싶어요", "주세요"]),
    fill("주말에 산책하고 ___.", "싶어요", ["싶어요", "있어요", "주세요"]),
    order(["같이", "갈까요?"]),
    order(["주말에", "바다에", "가고", "싶어요."]),
    listen("토요일에 만나요.", ["토요일에 만나요.", "일요일에 만나요.", "토요일에 가요."], 0),
    listen("저는 쇼핑하고 싶어요.", ["저는 쇼핑하고 싶어요.", "저는 쇼핑해요.", "저는 바다에 가고 싶어요."], 0),
  ],
});
