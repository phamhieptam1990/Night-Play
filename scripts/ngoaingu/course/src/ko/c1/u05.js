/* Chương 5: Cảm xúc và sắc thái (~더라, ~(으)ㄹ 법하다) */
const { L, mc, fill, order, listen, unit, R } = require("./k");
module.exports = unit(5, {
  title: L("Cảm xúc và sắc thái", "Emotions and nuance"),
  cando: {
    vi: ["Kể điều mình tận mắt thấy, tận tai nghe bằng ~더라 / ~더라고요", "Nói điều \"có lẽ cũng dễ hiểu\" bằng ~(으)ㄹ 법하다", "Diễn tả cảm xúc tinh tế và phân biệt sắc thái gần nghĩa"],
    en: ["I can report what I witnessed with ~더라 / ~더라고요", "I can say \"it would be only natural\" with ~(으)ㄹ 법하다", "I can express subtle feelings and distinguish near-synonyms"],
  },
  vocab: {
    title: L("Từ vựng: cảm xúc tinh tế", "Vocabulary: subtle emotions"),
    words: [
      { t: "서운하다", vi: "buồn lòng, tủi (vì ai đó)", ipa: "seounhada", ex: "친구가 내 생일을 잊어서 서운했어요.", exVi: "Bạn quên sinh nhật mình nên mình thấy tủi." },
      { t: "섭섭하다", vi: "thấy tiếc nuối, buồn", ipa: "seopseopada", ex: "이사 가는 친구를 보내려니 섭섭해요.", exVi: "Tiễn người bạn chuyển nhà mà thấy buồn." },
      { t: "뿌듯하다", vi: "tự hào, mãn nguyện", ipa: "ppeudeutada", ex: "프로젝트를 마치고 나니 뿌듯했어요.", exVi: "Xong dự án rồi mình thấy mãn nguyện." },
      { t: "후련하다", vi: "nhẹ nhõm, thoải mái", ipa: "huryeonhada", ex: "하고 싶은 말을 다 하니 속이 후련했어요.", exVi: "Nói hết điều muốn nói nên trong lòng nhẹ nhõm." },
      { t: "막막하다", vi: "bế tắc, mịt mờ", ipa: "mangmakada", ex: "처음 혼자 살게 되니 막막했어요.", exVi: "Lần đầu sống một mình nên thấy mịt mờ." },
      { t: "야속하다", vi: "trách, thấy lạnh lùng", ipa: "yasokada", ex: "도와주지 않는 친구가 야속했어요.", exVi: "Mình trách người bạn không chịu giúp." },
      { t: "아쉽다", vi: "tiếc", ipa: "aswipda", ex: "마지막 경기에서 져서 정말 아쉬워요.", exVi: "Thua trận cuối cùng nên mình thật sự tiếc." },
      { t: "당황하다", vi: "bối rối, luống cuống", ipa: "danghwanghada", ex: "갑자기 이름이 불려서 당황했어요.", exVi: "Bị gọi tên đột ngột nên mình bối rối." },
      { t: "울컥하다", vi: "nghẹn ngào, trào dâng cảm xúc", ipa: "ulkeokada", ex: "어머니 편지를 읽다가 울컥했어요.", exVi: "Đọc thư của mẹ mà mình nghẹn ngào." },
      { t: "부담스럽다", vi: "thấy áp lực, ngại", ipa: "budamseureopda", ex: "너무 큰 선물은 오히려 부담스러워요.", exVi: "Món quà quá lớn lại khiến mình ngại." },
      { t: "감격하다", vi: "xúc động sâu sắc", ipa: "gamgyeokada", ex: "수상 소식을 듣고 감격했어요.", exVi: "Nghe tin trúng giải mà xúc động sâu sắc." },
      { t: "눈치", vi: "sự tinh ý nhìn sắc mặt", ipa: "nunchi", ex: "그는 분위기를 보는 눈치가 빨라요.", exVi: "Anh ấy rất nhanh nhạy xem bầu không khí." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: ~더라 / ~(으)ㄹ 법하다", "Grammar: ~더라 / ~(으)ㄹ 법하다"),
    body: {
      point: L("Kể điều từng trải nghiệm trực tiếp, và nói điều có thể hiểu được", "Reporting what you directly experienced, and saying what is understandable"),
      rule: L(
        "V/A + 더라 (thân mật, nói với người ngang hàng/thấp hơn), ~더라고요 (lịch sự): \"hoá ra / lúc đó thấy là ~\", kể lại điều NGƯỜI NÓI trực tiếp thấy, nghe, cảm nhận trong quá khứ và mới nhận ra: 어제 가 보니까 사람이 많더라고요. " +
        "Không dùng khi nói về chính hành động của mình đã chủ động làm (không nói \"제가 갔더라\" như một hành động); thường dùng với người khác, sự vật hoặc cảm giác của mình. Phủ định ~지 않더라. " +
        "V/A + (으)ㄹ 법하다: \"cũng dễ hiểu là / có khả năng sẽ ~\", nói điều xứng đáng hoặc hợp lý xảy ra: 그 말을 들으면 서운할 법해요. Thường đi với 도 (~(으)ㄹ 법도 한데): \"đáng lẽ ~ nhưng\", chỉ sự bất ngờ: 화낼 법도 한데 웃더라고요.",
        "V/A + 더라 (casual) / ~더라고요 (polite): \"I saw / found that ~\", recalls what the SPEAKER directly saw, heard or felt in the past, with a sense of discovery: 어제 가 보니까 사람이 많더라고요. " +
        "Not used for deliberate actions the speaker did themselves; mainly for other people, things or one's own feelings. Negative: ~지 않더라. " +
        "V/A + (으)ㄹ 법하다: \"it's understandable that / would likely ~\", for what is reasonable: 그 말을 들으면 서운할 법해요. Often as ~(으)ㄹ 법도 한데: \"one would expect ~ but\": 화낼 법도 한데 웃더라고요."
      ),
      examples: [
        { t: "어제 그 식당에 가 보니 사람이 정말 많더라고요.", vi: "Hôm qua mình đến quán đó thì thấy người đông thật." },
        { t: "그 영화를 보면서 눈물이 나더라.", vi: "Xem phim đó mình thấy rơi nước mắt." },
        { t: "그런 말을 들었으면 서운할 법해요.", vi: "Nghe lời nói như thế thì buồn lòng cũng dễ hiểu." },
        { t: "친구가 오랜만에 만났는데도 화낼 법도 한데 웃기만 하더라고요.", vi: "Bạn gặp lại sau bao lâu, đáng lẽ phải giận mà chỉ cười thôi." },
        { t: "처음 하는 일이니 막막할 법도 해요.", vi: "Là việc làm lần đầu nên thấy mịt mờ cũng dễ hiểu." },
      ],
      quiz: [
        fill("어제 가 보니까 날씨가 정말 ___ .", "좋더라고요", ["좋더라고요", "좋을 법해요", "좋을 거라고요"], ["~더라고요: kể điều mình thấy trực tiếp.", "~더라고요: recalls what you saw directly."]),
        fill("그 정도 일이면 화낼 ___ 하다.", "법도", ["법도", "수도", "듯도"]),
        mc(["Chọn câu \"nghe thế thì thấy tủi cũng dễ hiểu\".", "Choose: \"hearing that, feeling hurt is understandable\"."], ["그 말을 들으면 서운할 법해요.", "그 말을 들으면 서운할 줄 몰랐어요.", "그 말을 들으면 서운하냐고 했어요."], 0),
        order(["화낼", "법도", "한데", "웃더라고요."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: kể lại cảm xúc sau buổi chia tay", "Listening: sharing feelings after a farewell"),
    body: {
      dialog: [
        { who: "A", t: "어제 송별회 어땠어요? 지은 씨 정말 떠나요?", vi: "Hôm qua tiệc chia tay thế nào? Ji-eun thật sự đi sao?" },
        { who: "B", t: "네, 마지막 인사를 하는데 다들 울컥하더라고요.", vi: "Vâng, lúc chào cuối ai cũng nghẹn ngào." },
        { who: "A", t: "그럴 법도 해요. 오 년이나 같이 일했잖아요.", vi: "Cũng dễ hiểu thôi. Làm chung đến năm năm cơ mà." },
        { who: "B", t: "저는 솔직히 섭섭하면서도 조금 후련하더라고요.", vi: "Thành thật mà nói mình vừa buồn vừa thấy hơi nhẹ nhõm." },
        { who: "A", t: "후련하다고요? 왜요?", vi: "Nhẹ nhõm à? Sao vậy?" },
        { who: "B", t: "그동안 서로 서운한 게 많았는데 이제야 다 풀린 것 같아서요.", vi: "Bao lâu nay có nhiều điều tủi lòng, giờ mới như được cởi bỏ hết." },
        { who: "A", t: "아, 그랬군요. 지은 씨도 감격한 것 같았어요?", vi: "À, vậy à. Ji-eun cũng có vẻ xúc động nhỉ?" },
        { who: "B", t: "네, 선물을 받고 한참 말을 못 하더라고요.", vi: "Vâng, nhận quà xong mà mãi không nói được lời nào." },
      ],
      quiz: [
        mc(["Điều gì xảy ra lúc chào cuối?", "What happened at the final greeting?"], ["Ai cũng nghẹn ngào", "Mọi người cười lớn", "Không ai nói gì"], 0),
        mc(["Người B cảm thấy thế nào?", "How did B feel?"], ["Vừa buồn vừa nhẹ nhõm", "Chỉ vui", "Rất tức giận"], 0),
        listen("선물을 받고 한참 말을 못 하더라고요.", ["선물을 받고 한참 말을 못 하더라고요.", "선물을 받고 한참 말을 잘 하더라고요.", "선물을 주고 한참 말을 못 하더라고요."], 0),
        mc(["Họ đã làm việc chung bao lâu?", "How long did they work together?"], ["Năm năm", "Ba năm", "Mười năm"], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: kể về cảm xúc", "Talk to the AI teacher: describe your feelings"),
    body: {
      goal: L("Kể một trải nghiệm gần đây và cảm xúc, dùng ~더라고요 cho điều mình thấy và ~(으)ㄹ 법하다 cho điều dễ hiểu.", "Describe a recent experience and your feelings, using ~더라고요 for what you saw and ~(으)ㄹ 법하다 for what is understandable."),
      mustUse: ["더라고요", "ㄹ 법", "서운", "뿌듯"],
      opener: { t: "안녕하세요. 최근에 기억에 남는 일이 있었어요? 그때 기분이 어땠어요?", vi: "Xin chào. Gần đây có chuyện gì đáng nhớ không? Lúc đó bạn thấy thế nào?" },
      persona: "new-friend",
      sit: "weekend",
      rubric: R(["Dùng các mẫu câu cần học", "Uses the target phrases"], ["Từ cảm xúc tinh tế, dùng đúng ~더라고요", "Subtle emotion words, correct ~더라고요"]),
    },
  },
  task: {
    title: L("Bài tập: viết nhật ký cảm xúc", "Task: write an emotional diary entry"),
    body: {
      kind: "write",
      prompt: L("Viết 4 đến 5 câu nhật ký về một sự kiện: kể điều em thấy bằng ~더라고요, nói điều dễ hiểu bằng ~(으)ㄹ 법하다 và dùng hai từ cảm xúc mới.", "Write 4 to 5 diary sentences about an event: recall what you saw with ~더라고요, say what is understandable with ~(으)ㄹ 법하다 and use two new emotion words."),
      model: { t: "오늘 친구의 송별회에 갔는데 다들 울컥하더라고요. 오 년이나 같이 일했으니 섭섭할 법도 해요. 저는 서운한 마음이 풀려서 속이 후련했어요. 한편으로는 새 출발을 응원하는 마음에 뿌듯하기도 했어요.", vi: "Hôm nay mình đến tiệc chia tay của bạn thì thấy ai cũng nghẹn ngào. Làm chung năm năm nên buồn cũng dễ hiểu. Mình thì nỗi tủi lòng được cởi bỏ nên thấy nhẹ nhõm. Mặt khác, mình cũng thấy mãn nguyện vì ủng hộ bước khởi đầu mới của bạn." },
      rubric: R(["Giọng nhật ký tự nhiên, cảm xúc rõ", "Natural diary voice with clear emotion"], ["Dùng ~더라고요 và ~(으)ㄹ 법하다 đúng", "Uses ~더라고요 and ~(으)ㄹ 법하다 correctly"]),
    },
  },
  test: [
    mc(["\"후련하다\" nghĩa là gì?", "What does 후련하다 mean?"], ["Nhẹ nhõm", "Bế tắc", "Bối rối"], 0),
    mc(["\"막막하다\" nghĩa là gì?", "What does 막막하다 mean?"], ["Bế tắc, mịt mờ", "Mãn nguyện", "Xúc động"], 0),
    mc(["\"뿌듯하다\" nghĩa là gì?", "What does 뿌듯하다 mean?"], ["Tự hào, mãn nguyện", "Áp lực", "Tiếc nuối"], 0),
    mc(["\"당황하다\" nghĩa là gì?", "What does 당황하다 mean?"], ["Bối rối", "Nhẹ nhõm", "Xúc động"], 0),
    fill("어제 먹어 보니까 정말 ___ .", "맛있더라고요", ["맛있더라고요", "맛있을 법해요", "맛있을 거예요"]),
    fill("그런 말을 들으면 화낼 ___ 하다.", "법도", ["법도", "수도", "듯도"]),
    fill("처음이니까 긴장할 ___ 해요.", "법", ["법", "줄", "뿐"]),
    fill("어제 그 친구를 만났는데 많이 ___ .", "피곤해 보이더라", ["피곤해 보이더라", "피곤해 보일 법해", "피곤해 보이겠다고"]),
    order(["그런", "말을", "들으면", "서운할", "법해요."]),
    order(["어제", "가", "보니", "사람이", "많더라고요."]),
    listen("어머니 편지를 읽다가 울컥했어요.", ["어머니 편지를 읽다가 울컥했어요.", "어머니 편지를 쓰다가 울컥했어요.", "어머니 전화를 받다가 울컥했어요."], 0),
    listen("하고 싶은 말을 다 하니 속이 후련했어요.", ["하고 싶은 말을 다 하니 속이 후련했어요.", "하고 싶은 말을 못 하니 속이 답답했어요.", "하고 싶은 말을 다 하니 속이 막막했어요."], 0),
  ],
});
