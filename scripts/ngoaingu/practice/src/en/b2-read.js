const { read, mc, tf } = require("./h");
module.exports = [
  read("b2", 1, "technology", "Should AI tools be allowed in the classroom?", "Có nên cho phép công cụ AI trong lớp học?", [
    "Few developments have divided teachers as sharply as the arrival of AI writing tools. Some see them as a threat that will destroy independent thinking; " +
      "others regard them as the most powerful learning aid since the calculator.",
    "Critics point out that students who ask a program to write their essays learn nothing about structuring an argument. Worse, because the text is fluent, " +
      "mistakes and invented facts can go unnoticed. Several universities have therefore returned to handwritten, supervised exams.",
    "Supporters, however, argue that banning the technology is both unrealistic and short-sighted. Employers will expect graduates to use such tools, so " +
      "schools should teach pupils how to question the output, check sources and improve the draft rather than pretend the software does not exist.",
    "A middle path is emerging in some schools. Pupils are allowed to use AI for brainstorming or for feedback on a first draft, but they must submit their " +
      "notes and explain which parts are their own. Teachers report that this approach reveals far more about a student's understanding than a polished final " +
      "essay ever could.",
    "Whatever the outcome, assessment will have to change. If a task can be completed in seconds by a machine, perhaps it was never a very good measure of learning in the first place.",
  ], { divided: "chia rẽ", independent: "độc lập", fluent: "trôi chảy", invented: "bịa đặt", supervised: "có giám sát", "short-sighted": "thiển cận", output: "kết quả đầu ra",
    brainstorming: "động não ý tưởng", polished: "trau chuốt", assessment: "đánh giá" }, [
    mc("What worry do critics express?", "Giới phê bình lo ngại điều gì?", ["Students may learn nothing about structuring an argument", "Computers are too expensive",
      "Teachers will lose jobs immediately", "Students read too much"], 0, "'Students ... learn nothing about structuring an argument.'", "Học sinh không học được cách xây dựng lập luận."),
    mc("Why can errors go unnoticed?", "Vì sao lỗi có thể không bị phát hiện?", ["The software hides them", "Teachers are too busy", "Students never read the text",
      "The text sounds fluent, so false facts look convincing"], 3,
        "'Because the text is fluent, mistakes and invented facts can go unnoticed.'", "Văn bản trôi chảy nên lỗi và dữ kiện bịa khó bị phát hiện."),
    mc("What do supporters say about banning AI?", "Người ủng hộ nói gì về việc cấm AI?", ["It is both unrealistic and short-sighted", "It is the best option", "It is already working",
      "It is cheap"], 0, "'Banning the technology is both unrealistic and short-sighted.'", "Cấm là phi thực tế và thiển cận."),
    tf("In the middle-path schools, pupils must hide their use of AI.", "Ở các trường chọn hướng dung hoà, học sinh phải giấu việc dùng AI.", false,
      "They must submit notes and explain which parts are their own.", "Họ phải nộp ghi chú và giải thích phần nào của mình."),
    mc("What does the writer suggest in the final paragraph?", "Ở đoạn cuối, tác giả gợi ý điều gì?", ["Exams should be longer", "Assessment will have to change",
      "AI should be banned", "Teachers should use AI more"], 1, "'Assessment will have to change.'", "Cách đánh giá sẽ phải thay đổi."),
  ]),
  read("b2", 2, "urban life", "The bicycle revolution of Copenhagen", "Cuộc cách mạng xe đạp ở Copenhagen", [
    "Today, around half of all commuters in Copenhagen travel to work or school by bicycle, a figure that many cities can only dream of. Yet this was not " +
      "always the case. In the 1960s, the Danish capital was clogged with cars, and planners were busy widening roads.",
    "The turning point came in the 1970s, when an oil crisis and a growing number of road deaths led to public protests. Citizens demanded safer streets, " +
      "and the city responded by gradually building protected bike lanes, often at the expense of parking spaces.",
    "Crucially, the authorities did not stop at building infrastructure. They synchronised traffic lights for cyclists, installed footrests at junctions and " +
      "cleared snow from bike lanes before roads. Such details make cycling not merely possible, but convenient.",
    "The benefits go well beyond cleaner air. Residents are healthier, noise has decreased, and the city saves millions each year in healthcare costs. " +
      "Economists even calculate that each kilometre cycled brings a net gain to society, whereas each kilometre driven results in a loss.",
    "Of course, not every city can replicate Copenhagen's success overnight. It has a flat landscape and a compact centre. Nevertheless, its history shows " +
      "that attitudes can change when political will and public demand align.",
  ], { commuters: "người đi làm hằng ngày", clogged: "tắc nghẽn", planners: "nhà quy hoạch", "turning point": "bước ngoặt", protected: "được bảo vệ",
    "at the expense of": "với cái giá là", infrastructure: "cơ sở hạ tầng", synchronised: "đồng bộ", replicate: "tái tạo", align: "phù hợp, khớp nhau" }, [
    mc("What was the situation in Copenhagen in the 1960s?", "Tình hình Copenhagen thập niên 1960 thế nào?", ["Cars dominated, and planners widened roads", "Most people cycled",
      "Cycling was illegal", "The city had no roads"], 0, "It was clogged with cars and planners were widening roads.", "Thành phố tắc nghẽn xe hơi và người ta mở rộng đường."),
    mc("What led to the change in the 1970s?", "Điều gì dẫn đến thay đổi vào thập niên 1970?", ["A new mayor", "A change in the weather", "A bicycle factory opening",
      "An oil crisis, road deaths and public protests"], 3, "An oil crisis and road deaths led to protests.", "Khủng hoảng dầu mỏ và tai nạn dẫn đến biểu tình."),
    mc("Which detail shows that the city made cycling convenient?", "Chi tiết nào cho thấy thành phố làm xe đạp thuận tiện?", ["Free bicycles for all", "Cheap parking for cars",
      "Clearing snow from bike lanes before roads", "Banning all cars"], 2, "'Cleared snow from bike lanes before roads.'", "Dọn tuyết đường xe đạp trước đường xe hơi."),
    tf("The article says cycling brings a loss to society for each kilometre.", "Bài viết nói mỗi cây số đạp xe gây thiệt hại cho xã hội.", false,
      "Each kilometre cycled brings a net gain; driving results in a loss.", "Đạp xe có lợi ròng; lái xe mới gây thiệt hại."),
    mc("What is the writer's conclusion?", "Kết luận của tác giả là gì?", ["Only flat cities can succeed", "Attitudes can change when political will and public demand align",
      "Cars will disappear soon", "Copenhagen is unique"], 1, "Its history 'shows that attitudes can change'.", "Lịch sử cho thấy thái độ có thể thay đổi."),
  ]),
  read("b2", 3, "psychology", "Why we forget", "Vì sao chúng ta quên", [
    "Most of us believe that forgetting is a failure of the brain, a sign that something has gone wrong. Psychologists, however, increasingly view it as a " +
      "useful feature. If we remembered every face, conversation and phone number we had ever encountered, our minds would be so cluttered that we could " +
      "hardly think.",
    "A famous experiment from the 1880s showed that people lose roughly half of newly learned information within an hour, and about two thirds within a day, " +
      "unless they revise it. The good news is that the process slows down dramatically if the material is reviewed at intervals. This is why learning a " +
      "little each day is more effective than cramming the night before an exam.",
    "Emotion also plays a part. We tend to remember events that were surprising, frightening or joyful, because the brain marks them as important. Ordinary " +
      "Tuesday mornings, by contrast, melt into one another.",
    "Interestingly, trying to recall something strengthens the memory more than reading it again. Students who test themselves regularly consistently " +
      "outperform those who simply re-read their notes, even though re-reading feels more comfortable.",
  ], { feature: "đặc điểm", cluttered: "bừa bộn, nhồi nhét", encountered: "bắt gặp, gặp phải", roughly: "xấp xỉ", revise: "ôn lại", dramatically: "đáng kể",
    intervals: "khoảng cách thời gian", cramming: "học nhồi", recall: "nhớ lại", outperform: "vượt trội hơn" }, [
    mc("How do psychologists increasingly see forgetting?", "Các nhà tâm lý học ngày càng nhìn việc quên thế nào?", ["As a useful feature", "As an illness", "As a sign of laziness",
      "As a sign of old age"], 0, "They view it as 'a useful feature'.", "Họ coi quên là một đặc điểm hữu ích."),
    mc("According to the old experiment, how much is lost within an hour?", "Theo thí nghiệm xưa, sau một giờ mất khoảng bao nhiêu?", ["A quarter", "Two thirds", "Nearly everything",
      "About half"], 3, "'Roughly half ... within an hour.'", "Khoảng một nửa."),
    mc("Why is studying a little each day better than cramming?", "Vì sao học mỗi ngày một ít tốt hơn học nhồi?", ["It is quicker", "It slows forgetting by reviewing at intervals",
      "It uses less paper", "It avoids exams"], 1, "The forgetting process slows if the material is reviewed at intervals.", "Ôn theo quãng làm quá trình quên chậm lại."),
    tf("Ordinary events are remembered more easily than surprising ones.", "Sự kiện bình thường dễ nhớ hơn sự kiện bất ngờ.", false,
      "The brain marks surprising, frightening or joyful events as important.", "Não đánh dấu sự kiện bất ngờ, đáng sợ, vui mừng là quan trọng."),
    mc("What works better than re-reading notes?", "Điều gì hiệu quả hơn việc đọc lại ghi chú?", ["Testing yourself", "Listening to music", "Writing in colour",
      "Studying with friends"], 0, "'Trying to recall something strengthens the memory more than reading it again.'", "Tự kiểm tra bản thân củng cố trí nhớ hơn."),
  ]),
  read("b2", 4, "literature", "Book review: The Lighthouse Keeper's Daughter", "Điểm sách: Con gái người gác hải đăng", [
    "Set on a remote Scottish island in the 1920s, this debut novel follows Isla, a young woman who has spent her whole life helping her father tend the " +
      "lighthouse. When he disappears during a storm, she is left to face the isolated community that has always regarded the family with suspicion.",
    "The author's greatest strength is her ability to evoke atmosphere. The relentless wind, the smell of salt and the slow rhythm of the tides are " +
      "described so vividly that one almost feels cold while reading. By contrast, the plot develops rather slowly in the first third, and some readers may " +
      "lose patience.",
    "Isla herself is a memorable creation: stubborn, observant and flawed. Her relationship with the island's doctor, which begins in mistrust, is handled " +
      "with subtlety and avoids the clichés of romantic fiction. Unfortunately, the secondary characters are less convincing, and the villain's motives remain " +
      "vague.",
    "The ending, though not entirely unexpected, is moving and satisfying. Despite its weaknesses, this is a thoughtful, beautifully written book that " +
      "rewards patient readers. I would recommend it to anyone who enjoys quiet, character-driven stories rather than fast-paced thrillers.",
  ], { remote: "hẻo lánh", tend: "chăm sóc, trông coi", isolated: "biệt lập", suspicion: "sự nghi ngờ", evoke: "gợi lên", relentless: "không ngừng", vividly: "sống động",
    stubborn: "bướng bỉnh", subtlety: "sự tinh tế", clichés: "sáo rỗng" }, [
    mc("What happens to Isla's father?", "Chuyện gì xảy ra với bố của Isla?", ["He disappears during a storm", "He moves abroad", "He becomes ill", "He sells the lighthouse"], 0,
      "'He disappears during a storm.'", "Ông biến mất trong một cơn bão."),
    mc("What is the author's greatest strength, according to the reviewer?", "Theo người điểm sách, thế mạnh lớn nhất của tác giả là gì?", ["A fast plot", "Funny dialogue",
      "Strong secondary characters", "Creating atmosphere"], 3, "'Her ability to evoke atmosphere.'", "Khả năng gợi không khí."),
    mc("What criticism is made of the plot?", "Cốt truyện bị chê điều gì?", ["It is too fast", "It develops slowly at first", "It is too short", "It has no ending"], 1,
      "'The plot develops rather slowly in the first third.'", "Một phần ba đầu diễn ra khá chậm."),
    tf("The reviewer finds the villain's motives convincing.",
      "Người điểm sách thấy động cơ của nhân vật phản diện thuyết phục.", false, "'The villain's motives remain vague.'", "Động cơ của nhân vật phản diện còn mơ hồ."),
    mc("Who would enjoy this book most?", "Ai sẽ thích cuốn sách này nhất?", ["Fans of fast thrillers", "Readers who like quiet, character-driven stories", "Children",
      "Historians only"], 1, "Recommended to those who enjoy quiet, character-driven stories.", "Dành cho người thích truyện chậm rãi, xoay quanh nhân vật."),
  ]),
  read("b2", 5, "language", "Languages on the edge", "Những ngôn ngữ trên bờ vực", [
    "Of the roughly seven thousand languages spoken today, linguists estimate that nearly half could disappear by the end of the century. On average, one " +
      "language dies every two weeks, usually when its last fluent speaker passes away.",
    "The causes are rarely dramatic. Parents do not decide to abandon their mother tongue; instead, they gradually conclude that a dominant language offers " +
      "their children better chances of finding jobs and education. Within two or three generations, the grandchildren can no longer talk to their " +
      "grandparents.",
    "The loss is not only sentimental. Every language contains unique knowledge, from the names of local plants and their medicinal uses to ways of " +
      "describing time and space that shape how speakers think. When a language vanishes, this heritage is often lost for good.",
    "Yet there are encouraging examples of revival. In New Zealand, immersion nurseries have helped Māori return from the brink. Welsh, once in steep " +
      "decline, is now taught in all schools and used on road signs and television.",
    "Experts stress that these successes depend on communities, not on governments alone. Technology can help, for instance through dictionaries and apps, " +
      "but a language survives only if people choose to speak it at home.",
  ], { linguists: "nhà ngôn ngữ học", estimate: "ước tính", fluent: "thông thạo", abandon: "từ bỏ", dominant: "thống trị", medicinal: "làm thuốc", heritage: "di sản",
    revival: "sự hồi sinh", brink: "bờ vực", decline: "suy giảm" }, [
    mc("How often does a language die, on average?", "Trung bình cứ bao lâu một ngôn ngữ biến mất?", ["Every two weeks", "Every year", "Every month", "Every decade"], 0,
      "'One language dies every two weeks.'", "Cứ hai tuần một ngôn ngữ biến mất."),
    mc("Why do parents move away from their mother tongue?", "Vì sao cha mẹ rời xa tiếng mẹ đẻ?", ["They are forced by law", "They dislike it",
      "They believe a dominant language gives children better opportunities", "They move abroad"], 2,
        "They conclude a dominant language gives better chances of jobs and education.", "Họ cho rằng ngôn ngữ thống trị cho con cơ hội tốt hơn."),
    mc("What is lost when a language disappears?", "Mất gì khi một ngôn ngữ biến mất?", ["Only old songs", "Unique knowledge and ways of describing the world", "Nothing important",
      "Only grammar"], 1, "Each language contains unique knowledge and ways of thinking.", "Mỗi ngôn ngữ chứa tri thức và cách nghĩ riêng."),
    tf("Welsh is now taught in all schools.", "Tiếng Wales hiện được dạy ở mọi trường học.", true, "'Welsh ... is now taught in all schools.'", "Tiếng Wales được dạy ở tất cả các trường."),
    mc("What do experts say about the success stories?", "Chuyên gia nói gì về các câu chuyện thành công?", ["Governments alone achieved them",
      "They depend on communities choosing to speak the language", "Technology did everything", "They were accidental"], 1,
        "A language survives only if people choose to speak it at home.", "Ngôn ngữ chỉ sống nếu người ta chọn nói nó ở nhà."),
  ]),
  read("b2", 6, "economy", "The rise of the gig economy", "Sự trỗi dậy của kinh tế việc làm tự do", [
    "Ten years ago, few people had heard the term 'gig economy'. Today, millions of workers earn their living by delivering meals, driving passengers or " +
      "completing short online tasks through digital platforms. For many, the attraction is obvious: they can choose their own hours and there is no boss " +
      "looking over their shoulder.",
    "The reality, however, is more complicated. Because most platform workers are classed as self-employed, they are not entitled to paid holidays, sick pay " +
      "or a pension. Their income can fluctuate wildly, and a drop in demand or a technical glitch can cost them a day's wages without warning. Studies in " +
      "several countries suggest that, once expenses such as fuel and insurance are deducted, many earn less than the minimum wage.",
    "Governments are starting to react. Some have ruled that certain drivers should be treated as employees, which would give them basic protections. " +
      "Companies object that this would raise prices and reduce the flexibility that workers value.",
    "The debate is unlikely to end soon. What seems clear is that traditional labour laws, written for factories and offices, struggle to keep pace with a " +
      "world in which an algorithm can act as a manager.",
  ], { platforms: "nền tảng", attraction: "sức hút", "self-employed": "làm tự do", entitled: "có quyền được hưởng", pension: "lương hưu", fluctuate: "biến động",
    glitch: "trục trặc kỹ thuật", deducted: "bị trừ đi", protections: "sự bảo vệ", algorithm: "thuật toán" }, [
    mc("What attracts workers to gig jobs?", "Điều gì thu hút người lao động đến công việc gig?", ["Higher pay", "Free insurance", "Flexible hours and no boss watching",
      "Paid holidays"], 2, "They can choose their own hours and have no boss over their shoulder.", "Tự chọn giờ làm và không có sếp giám sát."),
    mc("Why do platform workers lack benefits?", "Vì sao người làm nền tảng thiếu quyền lợi?", ["They are classed as self-employed", "They work too little", "They refuse them",
      "They are foreigners"], 0, "'Most platform workers are classed as self-employed.'", "Họ được xếp là lao động tự do."),
    mc("What do studies suggest about earnings after expenses?", "Các nghiên cứu cho thấy gì về thu nhập sau chi phí?", ["Most earn a lot", "Earnings are stable",
      "Nobody earns anything", "Many earn less than the minimum wage"], 3, "Many earn less than the minimum wage once expenses are deducted.", "Nhiều người kiếm thấp hơn lương tối thiểu."),
    tf("Companies welcome the idea of treating drivers as employees.", "Các công ty hoan nghênh việc coi tài xế là nhân viên.", false,
      "They object that it would raise prices and reduce flexibility.", "Họ phản đối vì sẽ tăng giá và giảm linh hoạt."),
    mc("What does the writer conclude?", "Tác giả kết luận gì?", ["Labour laws struggle to keep pace with new work models", "The gig economy will vanish",
      "Governments should ban apps", "Workers prefer factories"], 0, "'Traditional labour laws ... struggle to keep pace.'", "Luật lao động truyền thống khó theo kịp."),
  ]),
  read("b2", 7, "short story", "The last train", "Chuyến tàu cuối cùng", [
    "When Clara reached the platform, the departure board was already blank. She checked her watch twice, hoping that she had misread the time, but the last " +
      "train to the coast had left eleven minutes earlier. A cold wind swept through the empty station, and she pulled her scarf tighter.",
    "She had promised her sister that she would be at the wedding rehearsal by nine. Now she would have to call and explain, which she dreaded, because she " +
      "had already cancelled twice that year. Taking out her phone, she discovered that the battery had died.",
    "An elderly man sitting on the only bench looked up from his newspaper. 'You can use mine,' he said, holding out an old mobile phone, 'although I should " +
      "warn you that it has a very dramatic ringtone.' Clara laughed in spite of herself.",
    "While she dialled, he told her that a night bus to the coast left from behind the station at ten past ten. It was slower and stopped in every village, " +
      "but it would get her there by midnight. 'Better late than never,' he added.",
    "Clara thanked him, and for the first time that day, she felt that things might turn out all right after all.",
  ], { platform: "sân ga", "departure board": "bảng giờ khởi hành", misread: "đọc nhầm", swept: "thổi qua", rehearsal: "buổi tập dượt", dreaded: "sợ hãi", elderly: "cao tuổi",
    ringtone: "nhạc chuông", dialled: "bấm số", "in spite of": "mặc dù" }, [
    mc("Why was Clara upset when she arrived at the station?", "Vì sao Clara buồn khi đến ga?", ["Her ticket was lost", "The last train had already left", "The station was closed",
      "She forgot her bag"], 1, "The last train had left eleven minutes earlier.", "Chuyến cuối đã rời đi mười một phút trước."),
    mc("Why did she dread calling her sister?", "Vì sao cô ngại gọi cho chị gái?", ["She had no money", "Her sister was angry with her family",
      "She had already cancelled twice that year", "She did not like weddings"], 2, "She had already cancelled twice that year.", "Cô đã huỷ hẹn hai lần trong năm."),
    mc("What problem did she discover with her phone?", "Cô phát hiện điện thoại gặp vấn đề gì?", ["It was stolen", "The battery had died", "It had no signal", "It was broken"], 1,
      "'The battery had died.'", "Điện thoại hết pin."),
    tf("The old man refused to help her.", "Ông cụ từ chối giúp cô.", false, "He offered her his phone and told her about a night bus.", "Ông cho cô mượn điện thoại và chỉ xe buýt đêm."),
    mc("What does 'Better late than never' mean in this story?", "'Better late than never' có nghĩa gì trong truyện?", ["Arriving late is acceptable if she arrives at all",
      "She should not go", "The bus is cheap", "She must hurry"], 0, "The night bus is slower but she will still arrive.", "Đến muộn còn hơn không đến."),
  ]),
  read("b2", 8, "health", "The truth about breakfast", "Sự thật về bữa sáng", [
    "'Breakfast is the most important meal of the day' is one of the most repeated pieces of nutritional advice. But how much evidence is there to support " +
      "it? Surprisingly, less than you might expect.",
    "Early studies noticed that people who ate breakfast tended to be slimmer and healthier. However, breakfast-eaters also tend to exercise more, smoke " +
      "less and have more regular routines, so it is difficult to say whether the meal itself makes the difference. Moreover, much of the research was funded " +
      "by cereal manufacturers, which raises questions about its objectivity.",
    "More recent trials, in which people were randomly assigned either to eat breakfast or to skip it, have produced mixed results. Some found that skipping " +
      "breakfast made no difference to weight, while others reported that breakfast eaters simply consumed more calories over the whole day.",
    "That does not mean breakfast is harmful. For children and teenagers, a good morning meal is linked to better concentration at school. People with " +
      "certain conditions, such as diabetes, may also need regular meals.",
    "The most sensible conclusion is that there is no single rule for everybody. If you are hungry in the morning, eat something nourishing; if you are not, " +
      "there is little evidence that you must force yourself.",
  ], { nutritional: "dinh dưỡng", evidence: "bằng chứng", slimmer: "thon gọn hơn", moreover: "hơn nữa", funded: "được tài trợ", objectivity: "tính khách quan", randomly: "ngẫu nhiên",
    skip: "bỏ qua", concentration: "sự tập trung", nourishing: "bổ dưỡng" }, [
    mc("What does the writer say about the evidence for 'breakfast is the most important meal'?", "Tác giả nói gì về bằng chứng cho câu 'bữa sáng quan trọng nhất'?",
      ["It is weaker than people think", "It is overwhelming", "It does not exist", "It is new"], 0, "There is 'less than you might expect'.", "Ít hơn người ta tưởng."),
    mc("Why is it hard to say that breakfast itself makes people healthier?", "Vì sao khó nói bữa sáng khiến người ta khoẻ hơn?",
      ["Breakfast eaters also exercise more and live more regularly", "Breakfast is unhealthy", "Studies were too short", "People lie about breakfast"], 0,
      "Breakfast eaters also exercise more, smoke less and have regular routines.", "Người ăn sáng còn tập thể dục nhiều hơn, ít hút thuốc."),
    mc("What concern is raised about the early research?", "Mối lo nào được nêu về nghiên cứu ban đầu?", ["It used too few people", "It was too old", "It was never published",
      "Much of it was funded by cereal manufacturers"], 3, "Much of it was funded by cereal manufacturers.", "Phần lớn do các nhà sản xuất ngũ cốc tài trợ."),
    tf("Recent trials clearly proved that skipping breakfast causes weight gain.", "Các thử nghiệm gần đây chứng minh rõ bỏ bữa sáng gây tăng cân.", false,
      "The recent results are mixed.", "Kết quả gần đây không thống nhất."),
    mc("What is the writer's final advice?", "Lời khuyên cuối cùng của tác giả là gì?", ["Always eat a big breakfast", "Never eat in the morning",
      "Eat something nourishing if you are hungry, but there is no single rule", "Eat cereal"], 2, "'There is no single rule for everybody.'", "Không có quy tắc chung cho mọi người."),
  ]),
];
