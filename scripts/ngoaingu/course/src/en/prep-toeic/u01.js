/* TOEIC 1: Photographs, tả ảnh công sở bằng lời (Part 1) */
const { L, mc, fill, order, listen, unit, AI_WORK, TASK_SPEAK } = require("../prep/h");
module.exports = unit(1, {
  title: L("Mô tả ảnh (Photographs)", "Photographs: describing a picture"),
  cando: {
    vi: ["Nghe câu mô tả và chọn câu khớp ảnh", "Nói người đang làm gì bằng thì hiện tại tiếp diễn", "Nói vị trí đồ vật bằng giới từ"],
    en: ["I can pick the sentence that matches a photo", "I can say what people are doing with the present continuous", "I can place objects with prepositions"],
  },
  vocab: {
    title: L("Từ vựng: tả hành động và vị trí", "Vocabulary: actions and positions"),
    words: [
      { t: "is typing", vi: "đang gõ máy", ex: "The man is typing on a laptop.", exVi: "Người đàn ông đang gõ trên máy tính xách tay." },
      { t: "are shaking hands", vi: "đang bắt tay", ex: "Two colleagues are shaking hands.", exVi: "Hai đồng nghiệp đang bắt tay." },
      { t: "is carrying", vi: "đang mang, xách", ex: "A woman is carrying a box.", exVi: "Một phụ nữ đang xách một chiếc hộp." },
      { t: "are seated", vi: "đang ngồi", ex: "The guests are seated around a table.", exVi: "Khách đang ngồi quanh bàn." },
      { t: "is pointing at", vi: "đang chỉ vào", ex: "He is pointing at the screen.", exVi: "Anh ấy đang chỉ vào màn hình." },
      { t: "are lined up", vi: "xếp thành hàng", ex: "Bicycles are lined up along the wall.", exVi: "Xe đạp xếp thành hàng dọc tường." },
      { t: "is being repaired", vi: "đang được sửa", ex: "The road is being repaired.", exVi: "Con đường đang được sửa." },
      { t: "next to", vi: "bên cạnh", ex: "A lamp is next to the sofa.", exVi: "Một cái đèn ở cạnh ghế sofa." },
      { t: "in front of", vi: "phía trước", ex: "A car is parked in front of the building.", exVi: "Một ô tô đỗ phía trước toà nhà." },
      { t: "is reviewing", vi: "đang xem lại", ex: "She is reviewing some documents.", exVi: "Cô ấy đang xem lại vài tài liệu." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: hiện tại tiếp diễn và bị động tiếp diễn", "Grammar: present continuous and passive continuous"),
    body: {
      point: L("is/are + V-ing cho người; is/are being + V3 cho vật", "is/are + V-ing for people; is/are being + V3 for things"),
      rule: L(
        "Phần ảnh của TOEIC dùng câu mô tả ngắn. Người đang làm gì: is/are + V-ing (A man is typing). Vật đang được tác động: is/are being + quá khứ phân từ (The floor is being cleaned). Trạng thái có sẵn: is/are + giới từ (The files are on the desk). Cẩn thận bẫy: câu đúng từ nhưng sai ảnh, ví dụ nói \"is buying\" khi chỉ thấy người đang đứng.",
        "Photo items use short descriptions. People doing things: is/are + V-ing (A man is typing). Things being acted on: is/are being + past participle (The floor is being cleaned). Existing state: is/are + preposition (The files are on the desk). Watch for traps: right words, wrong photo, such as \"is buying\" when the person is only standing."),
      examples: [
        { t: "A woman is writing on a whiteboard.", vi: "Một phụ nữ đang viết lên bảng trắng." },
        { t: "Some chairs are arranged in a circle.", vi: "Vài chiếc ghế được xếp thành vòng tròn." },
        { t: "The windows are being washed.", vi: "Các cửa sổ đang được lau." },
        { t: "Papers are scattered across the desk.", vi: "Giấy tờ rải rác khắp bàn." },
        { t: "They are walking toward the entrance.", vi: "Họ đang đi về phía lối vào." },
      ],
      quiz: [
        fill("A man ___ typing on a keyboard.", "is"),
        fill("The windows are ___ washed.", "being"),
        mc(["Ảnh: một cái bàn trống. Câu nào có thể đúng?", "Photo: an empty table. Which could be correct?"], ["A table is unoccupied.", "People are dining.", "A man is cooking."], 0),
        mc(["Câu nào dùng bị động tiếp diễn?", "Which uses the passive continuous?"], ["The road is being repaired.", "The road is long.", "He repairs the road."], 0),
      ],
    },
  },
  listen: {
    title: L("Nghe: chọn câu khớp ảnh", "Listening: choose the matching sentence"),
    body: {
      dialog: [
        { who: "A", t: "Look at the photo on page one. A woman is standing next to a printer.", vi: "Nhìn ảnh ở trang một. Một phụ nữ đứng cạnh máy in." },
        { who: "B", t: "She is carrying some papers in her hand.", vi: "Cô ấy đang cầm vài tờ giấy trên tay." },
        { who: "A", t: "Behind her, two men are seated at a long table.", vi: "Phía sau cô ấy, hai người đàn ông đang ngồi bên bàn dài." },
        { who: "B", t: "One of them is pointing at a chart on the wall.", vi: "Một người đang chỉ vào biểu đồ trên tường." },
        { who: "A", t: "The other man is typing on a laptop.", vi: "Người kia đang gõ máy tính xách tay." },
        { who: "B", t: "Some folders are lined up in front of them.", vi: "Vài tập hồ sơ xếp thành hàng trước mặt họ." },
      ],
      quiz: [
        mc(["Người phụ nữ đứng ở đâu?", "Where is the woman standing?"], ["Next to a printer", "At the door", "On a ladder"], 0),
        mc(["Một người đàn ông đang làm gì?", "What is one man doing?"], ["Pointing at a chart", "Cooking", "Driving"], 0),
        mc(["Hồ sơ được xếp thế nào?", "How are the folders placed?"], ["Lined up in front of them", "On the floor", "In a bag"], 0),
        listen("Some folders are lined up in front of them.", ["Some folders are lined up in front of them.", "Some folders are lined up in front of him.", "Some holders are lined up in front of them."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với AI: tả một bức ảnh", "Talk to AI: describe a photo"),
    body: {
      goal: L("Tả bằng lời một cảnh văn phòng (mọi người ngồi họp, một người đang chỉ vào màn hình).", "Describe an office scene aloud (people seated at a meeting, one person pointing at a screen)."),
      mustUse: ["is typing", "are seated", "is pointing at", "next to"],
      opener: { t: "Imagine a photo of a meeting room. Can you tell me what the people in it are doing?", vi: "Hãy tưởng tượng ảnh một phòng họp. Bạn kể xem mọi người đang làm gì nhé?" },
      sit: "meeting",
      rubric: AI_WORK,
    },
  },
  task: {
    title: L("Bài tập: tả ảnh 5 câu", "Task: describe a photo in 5 sentences"),
    body: {
      kind: "speak",
      prompt: L("Tưởng tượng ảnh một văn phòng. Nói 5 câu: một người đang làm gì, vật ở đâu, và một câu về cả khung cảnh.", "Imagine an office photo. Say 5 sentences: what one person is doing, where an object is, and one sentence about the whole scene."),
      model: { t: "A woman is typing on a laptop. A lamp is next to her desk. Two colleagues are seated across from her. Some papers are scattered on the table. It looks like a busy office.", vi: "Một phụ nữ đang gõ máy tính. Một đèn ở cạnh bàn cô ấy. Hai đồng nghiệp ngồi đối diện. Vài tờ giấy rải trên bàn. Trông như một văn phòng bận rộn." },
      rubric: TASK_SPEAK,
    },
  },
  test: [
    mc(["Ảnh: người đang gõ máy. Câu đúng?", "Photo: a man at a computer. Which is correct?"], ["He is typing.", "He is swimming.", "He is cooking."], 0),
    mc(["\"Bên cạnh\" là gì?", "What is \"bên cạnh\"?"], ["next to", "in front of", "lined up"], 0),
    mc(["Câu nào nói vật đang được tác động?", "Which sentence has an object being acted on?"], ["The floor is being cleaned.", "The floor is wet.", "He cleans."], 0),
    mc(["Ảnh không có ai. Câu nào gần như chắc sai?", "Photo with no people. Which is almost surely wrong?"], ["A man is typing.", "A desk is next to a window.", "Chairs are lined up."], 0),
    mc(["\"are seated\" nghĩa gì?", "What does \"are seated\" mean?"], ["đang ngồi", "đang đứng", "đang chạy"], 0),
    fill("Two men are ___ hands.", "shaking"),
    fill("A car is parked in ___ of the building.", "front"),
    order(["A", "woman", "is", "carrying", "a", "box."]),
    listen("The man is typing on a laptop.", ["The man is typing on a laptop.", "The man is tapping on a laptop.", "The men are typing on a laptop."], 0),
    listen("The road is being repaired.", ["The road is being repaired.", "The road is being prepared.", "The roads are being repaired."], 0),
    listen("Bicycles are lined up along the wall.", ["Bicycles are lined up along the wall.", "Bicycles are lined up along the mall.", "A bicycle is lined up along the wall."], 0),
    listen("She is reviewing some documents.", ["She is reviewing some documents.", "She is viewing some documents.", "She is reviewing some doctors."], 0),
  ],
}, "toeic", "en");
