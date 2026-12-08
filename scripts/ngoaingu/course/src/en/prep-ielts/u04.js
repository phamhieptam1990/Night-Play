/* IELTS 4: Writing Task 1, tả biểu đồ bằng lời */
const { L, mc, fill, order, listen, unit, TASK_WRITE, AI_WORK } = require("../prep/h");
module.exports = unit(4, {
  title: L("Writing Task 1: tả biểu đồ", "Writing Task 1: describing a chart"),
  cando: {
    vi: ["Viết đoạn mở bài diễn đạt lại đề (paraphrase)", "Tả xu hướng tăng, giảm, ổn định kèm số liệu", "Viết tổng quan (overview) 2 câu"],
    en: ["I can paraphrase the question in an introduction", "I can describe rises, falls and stable trends with figures", "I can write a two-sentence overview"],
  },
  vocab: {
    title: L("Từ vựng: tả số liệu", "Vocabulary: describing data"),
    words: [
      { t: "rose sharply", vi: "tăng mạnh", ex: "The number of visitors rose sharply in July.", exVi: "Lượng khách tăng mạnh vào tháng Bảy." },
      { t: "fell slightly", vi: "giảm nhẹ", ex: "Sales fell slightly in the second year.", exVi: "Doanh số giảm nhẹ ở năm thứ hai." },
      { t: "remained stable", vi: "giữ ổn định", ex: "Prices remained stable between 2015 and 2018.", exVi: "Giá giữ ổn định từ 2015 đến 2018." },
      { t: "reached a peak", vi: "đạt đỉnh", ex: "Sales reached a peak of 80 units in May.", exVi: "Doanh số đạt đỉnh 80 sản phẩm vào tháng Năm." },
      { t: "the figure for", vi: "con số của", ex: "The figure for tea was higher than that for coffee.", exVi: "Con số của trà cao hơn của cà phê." },
      { t: "accounted for", vi: "chiếm (tỉ lệ)", ex: "Rent accounted for 40 percent of spending.", exVi: "Tiền thuê nhà chiếm 40 phần trăm chi tiêu." },
      { t: "in contrast", vi: "ngược lại", ex: "In contrast, the figure for trains fell.", exVi: "Ngược lại, con số của tàu hoả giảm." },
      { t: "overall", vi: "nhìn chung", ex: "Overall, the trend was upward.", exVi: "Nhìn chung xu hướng là đi lên." },
      { t: "a significant increase", vi: "mức tăng đáng kể", ex: "There was a significant increase in online sales.", exVi: "Có mức tăng đáng kể ở doanh số trực tuyến." },
      { t: "the highest proportion", vi: "tỉ lệ cao nhất", ex: "Cars had the highest proportion of all vehicles.", exVi: "Ô tô có tỉ lệ cao nhất trong các phương tiện." },
    ],
  },
  grammar: {
    title: L("Cấu trúc: quá khứ đơn và so sánh số liệu", "Structure: past simple and comparing figures"),
    body: {
      point: L("Chọn thì theo mốc thời gian và so sánh nhất", "Choosing tenses by time frame, and superlatives"),
      rule: L(
        "Bài viết 150 từ: mở bài diễn đạt lại đề; overview nêu xu hướng chính hoặc điểm nổi bật (không số liệu nhỏ); 1–2 đoạn thân tả số liệu. Mốc quá khứ dùng quá khứ đơn (rose, fell); mốc tương lai (dự báo) dùng will / is expected to. So sánh: higher than, the highest; tỉ lệ: from 20% to 35%. Tránh nêu ý kiến cá nhân.",
        "A 150-word report: an introduction that paraphrases the question; an overview of the main trend or standout feature (no small figures); one or two body paragraphs with data. Past dates take the past simple (rose, fell); future projections take will / is expected to. Compare with higher than, the highest; give ranges: from 20% to 35%. Do not add personal opinion."),
      examples: [
        { t: "The graph shows how many people used the library between 2010 and 2020.", vi: "Biểu đồ cho thấy số người dùng thư viện từ 2010 đến 2020." },
        { t: "The number rose from 200 to 450 over the period.", vi: "Con số tăng từ 200 lên 450 trong giai đoạn đó." },
        { t: "Cars were the most popular choice, at 45 percent.", vi: "Ô tô là lựa chọn phổ biến nhất, 45 phần trăm." },
        { t: "The figure for buses was lower than that for trains.", vi: "Con số của xe buýt thấp hơn của tàu hoả." },
        { t: "Overall, the figure increased steadily.", vi: "Nhìn chung con số tăng đều." },
      ],
      quiz: [
        fill("The number ___ from 10 to 30 in 2015.", "rose"),
        mc(["Câu nào là overview?", "Which sentence is an overview?"], ["Overall, online sales grew while store sales fell.", "In 2012, sales were 12 million.", "I think shops are bad."], 0),
        mc(["Mốc \"in 2008\" dùng thì nào?", "Which tense goes with \"in 2008\"?"], ["Past simple", "Future simple", "Present simple"], 0),
        fill("Cars had the ___ proportion, at 50 percent.", "highest"),
      ],
    },
  },
  listen: {
    title: L("Nghe: giải thích biểu đồ", "Listening: explaining a chart"),
    body: {
      dialog: [
        { who: "A", t: "Look at this chart about transport use in a small city.", vi: "Hãy nhìn biểu đồ về việc đi lại trong một thành phố nhỏ." },
        { who: "B", t: "Overall, the use of bikes rose, while the use of cars fell.", vi: "Nhìn chung xe đạp tăng, còn ô tô giảm." },
        { who: "A", t: "Right. How many people cycled in 2010?", vi: "Đúng. Năm 2010 bao nhiêu người đi xe đạp?" },
        { who: "B", t: "About 20 percent. By 2020 the figure had reached 35 percent.", vi: "Khoảng 20 phần trăm. Đến 2020 con số đạt 35 phần trăm." },
        { who: "A", t: "And what about buses?", vi: "Còn xe buýt thì sao?" },
        { who: "B", t: "Buses remained stable at around 15 percent.", vi: "Xe buýt giữ ổn định quanh 15 phần trăm." },
        { who: "A", t: "Which mode had the highest proportion in 2020?", vi: "Năm 2020 phương tiện nào có tỉ lệ cao nhất?" },
        { who: "B", t: "Walking, which accounted for 40 percent.", vi: "Đi bộ, chiếm 40 phần trăm." },
      ],
      quiz: [
        mc(["Xe đạp thay đổi thế nào?", "How did cycling change?"], ["Rose", "Fell", "Stayed the same"], 0),
        mc(["Tỉ lệ xe buýt?", "What about buses?"], ["Stable at about 15%", "Up to 35%", "Down to 5%"], 0),
        mc(["Phương tiện chiếm tỉ lệ cao nhất năm 2020?", "Which had the highest share in 2020?"], ["Walking", "Cars", "Bikes"], 0),
        listen("By 2020 the figure had reached 35 percent.", ["By 2020 the figure had reached 35 percent.", "By 2020 the figure had reached 15 percent.", "By 2010 the figure had reached 35 percent."], 0),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: giải thích số liệu", "Talk to an AI teacher: explain the data"),
    body: {
      goal: L("Nói miệng về một biểu đồ giả định (xe đạp tăng, ô tô giảm) bằng các cụm tả xu hướng.", "Describe an imaginary chart aloud (bikes up, cars down) using trend phrases."),
      mustUse: ["rose sharply", "fell slightly", "remained stable", "overall"],
      opener: { t: "Imagine a chart showing how people travel to work. What is the main trend you would mention first?", vi: "Hãy tưởng tượng một biểu đồ về cách người ta đi làm. Bạn sẽ nêu xu hướng chính nào đầu tiên?" },
      sit: "teacher",
      rubric: AI_WORK,
    },
  },
  task: {
    title: L("Bài viết: tả biểu đồ 120 từ", "Writing: describe a chart in 120 words"),
    body: {
      kind: "write",
      prompt: L("Dữ liệu giả định: số khách của một bảo tàng năm 2015 là 30 nghìn, 2018 là 45 nghìn, 2021 là 38 nghìn. Viết mở bài, overview và đoạn thân (khoảng 120 từ).", "Imagined data: a museum had 30 thousand visitors in 2015, 45 thousand in 2018 and 38 thousand in 2021. Write an introduction, overview and body paragraph (about 120 words)."),
      model: { t: "The chart shows how many people visited a museum in three years. Overall, visitor numbers were higher in 2021 than in 2015, but they peaked in 2018. In 2015 the museum had 30 thousand visitors. The figure rose sharply to 45 thousand in 2018. However, it fell to 38 thousand in 2021.", vi: "Biểu đồ cho thấy số khách tham quan một bảo tàng trong ba năm. Nhìn chung năm 2021 cao hơn 2015 nhưng đỉnh là 2018. Năm 2015 có 30 nghìn khách. Con số tăng mạnh lên 45 nghìn năm 2018. Tuy nhiên giảm xuống 38 nghìn năm 2021." },
      rubric: TASK_WRITE,
    },
  },
  test: [
    mc(["\"Giữ ổn định\" là gì?", "What is \"giữ ổn định\"?"], ["remained stable", "rose sharply", "reached a peak"], 0),
    mc(["Overview nên chứa gì?", "What belongs in an overview?"], ["Xu hướng chính", "Ý kiến cá nhân", "Mọi con số"], 0),
    mc(["Mốc 2012 dùng thì nào?", "Which tense for 2012?"], ["Past simple", "Future", "Present continuous"], 0),
    mc(["Từ nào nghĩa \"chiếm tỉ lệ\"?", "Which verb means \"chiếm tỉ lệ\"?"], ["accounted for", "looked for", "asked for"], 0),
    mc(["\"Ngược lại\" là gì?", "What is \"ngược lại\"?"], ["in contrast", "overall", "for instance"], 0),
    fill("The figure ___ sharply from 10 to 40.", "rose"),
    fill("Sales ___ slightly in 2019.", "fell"),
    fill("Cars had the ___ proportion of all trips.", "highest"),
    order(["Overall,", "the", "trend", "was", "upward."]),
    order(["The", "figure", "for", "bikes", "rose", "sharply."]),
    listen("Prices remained stable between 2015 and 2018.", ["Prices remained stable between 2015 and 2018.", "Prices remained table between 2015 and 2018.", "Prices remained stable between 2050 and 2018."], 0),
    listen("There was a significant increase in sales.", ["There was a significant increase in sales.", "There was a significant decrease in sales.", "There was a significant increase in sails."], 0),
  ],
}, "ielts", "en");
