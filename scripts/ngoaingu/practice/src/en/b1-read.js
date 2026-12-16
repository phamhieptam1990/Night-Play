const { read, mc, tf } = require("./h");
module.exports = [
  read("b1", 1, "work", "Working from home: good or bad?", "Làm việc tại nhà: tốt hay xấu?", [
    "Since the pandemic, millions of people have started working from home, and many of them do not want to go back to the office. The advantages are clear. " +
      "There is no stressful journey, you save money on transport and lunch, and you can organise your day more freely.",
    "However, working at home is not perfect for everyone. Some people find it difficult to separate work from private life, and they end up working longer " +
      "hours than before. Others miss the conversations with colleagues and feel lonely. Younger employees, in particular, may lose the chance to learn from " +
      "more experienced people.",
    "Many companies now try a middle way: employees spend two or three days in the office and the rest at home. This allows teams to meet and plan together, " +
      "while still giving people flexibility.",
    "Experts agree that the best solution depends on the type of work and on the person. What matters most is that managers trust their employees and measure results rather than hours.",
  ], { pandemic: "đại dịch", advantages: "ưu điểm", journey: "chuyến đi, quãng đường", separate: "tách biệt", colleagues: "đồng nghiệp", lonely: "cô đơn", employees: "nhân viên",
    flexibility: "sự linh hoạt", experts: "chuyên gia", results: "kết quả" }, [
    mc("Which advantage of working from home is mentioned?", "Ưu điểm nào của làm việc tại nhà được nhắc đến?", ["Higher salaries", "Saving money on transport and lunch",
      "More holidays", "Better computers"], 1, "'You save money on transport and lunch.'", "Tiết kiệm tiền đi lại và ăn trưa."),
    mc("What problem do some people have at home?", "Một số người gặp khó khăn gì khi ở nhà?", ["They sleep too much", "They cannot use the internet",
      "They separate work and private life too much", "They work longer hours than before"], 3,
        "They find it difficult to separate work from private life and work longer hours.", "Họ khó tách công việc khỏi đời tư và làm việc lâu hơn."),
    mc("Why are younger employees at a disadvantage?", "Vì sao nhân viên trẻ bị thiệt thòi?", ["They lose chances to learn from experienced people", "They earn less",
      "They have no computer", "They live far away"], 0, "They 'may lose the chance to learn from more experienced people'.", "Họ mất cơ hội học hỏi người có kinh nghiệm."),
    tf("Many companies now ask people to work from home five days a week.", "Nhiều công ty yêu cầu làm việc tại nhà năm ngày một tuần.", false,
      "They try a middle way: two or three days in the office.", "Họ chọn cách trung dung: hai hoặc ba ngày ở văn phòng."),
    mc("According to experts, what matters most?", "Theo chuyên gia, điều gì quan trọng nhất?", ["Cheaper offices", "Working fewer hours", "Managers trust staff and measure results",
      "Using more technology"], 2, "'Managers trust their employees and measure results rather than hours.'", "Quản lý tin nhân viên và đo bằng kết quả."),
  ]),
  read("b1", 2, "volunteering", "Why I volunteer at an animal shelter", "Vì sao tôi tình nguyện ở trạm cứu hộ thú", [
    "Two years ago, I felt that my life was all about work and screens. A friend suggested volunteering at an animal shelter, so I went along one Saturday, not expecting much.",
    "My first job was cleaning the dog kennels, which was not glamorous, but when an old dog called Bruno rested his head on my knee, I was hooked. Since then, I have gone every weekend.",
    "Volunteering has taught me patience. Many animals arrive frightened or injured, and they need time before they trust people. Seeing a shy cat finally " +
      "purr is more rewarding than any bonus at work.",
    "The shelter depends entirely on donations, so money is always tight. We also need people to walk the dogs, answer the phone and take photos for the " +
      "website. You don't need special skills, just reliability.",
    "If you have a few free hours, I would strongly recommend trying it. You might get far more out of it than you give.",
  ], { volunteering: "làm tình nguyện", shelter: "trạm cứu hộ", glamorous: "hào nhoáng", hooked: "bị cuốn hút", patience: "sự kiên nhẫn", frightened: "sợ hãi", injured: "bị thương",
    purr: "kêu rừ rừ", donations: "đóng góp, quyên góp", reliability: "sự đáng tin cậy" }, [
    mc("Why did the writer first go to the shelter?", "Vì sao người viết lần đầu đến trạm cứu hộ?", ["A friend suggested it", "She wanted a pet", "She lost her job",
      "It was a school project"], 0, "'A friend suggested volunteering.'", "Một người bạn gợi ý."),
    mc("What was her first job there?", "Công việc đầu tiên của cô ở đó là gì?", ["Walking dogs", "Cleaning the dog kennels", "Taking photos", "Answering the phone"], 1,
      "'My first job was cleaning the dog kennels.'", "Dọn chuồng chó."),
    mc("What has volunteering taught her?", "Tình nguyện đã dạy cô điều gì?", ["How to cook", "How to train dogs", "Patience", "How to save money"], 2,
      "'Volunteering has taught me patience.'", "Sự kiên nhẫn."),
    tf("The shelter has plenty of money.", "Trạm cứu hộ có nhiều tiền.", false, "It depends on donations and 'money is always tight'.", "Trạm sống nhờ quyên góp và luôn thiếu tiền."),
    mc("What do volunteers need most?", "Tình nguyện viên cần nhất điều gì?", ["Special qualifications", "Veterinary training", "A car", "Reliability"], 3,
      "'You don't need special skills, just reliability.'", "Không cần kỹ năng đặc biệt, chỉ cần đáng tin cậy."),
  ]),
  read("b1", 3, "science", "Why bees matter", "Vì sao loài ong quan trọng", [
    "Bees are small, but they do an enormous job. About one third of the food we eat depends on pollination, and bees are responsible for a large part of " +
      "it. Apples, almonds, strawberries and many other crops need bees to produce fruit.",
    "In recent years, scientists have noticed that bee populations are falling in many countries. There are several causes. Farmers use chemicals that can " +
      "harm bees, and cities and fields leave fewer wild flowers for them to feed on. Climate change also confuses bees, because flowers sometimes bloom " +
      "earlier than usual.",
    "The good news is that ordinary people can help. You don't need a garden: even a few pots of flowers on a balcony can provide food. Choose plants such " +
      "as lavender, sunflowers or thyme, and avoid spraying insecticides.",
    "Some towns have also stopped cutting the grass in parks during the summer, so that wild flowers can grow. Small changes like these could make a big difference.",
  ], { enormous: "to lớn", pollination: "sự thụ phấn", crops: "cây trồng", populations: "quần thể", chemicals: "hoá chất", harm: "gây hại", bloom: "nở hoa", confuses: "làm rối",
    lavender: "hoa oải hương", insecticides: "thuốc trừ sâu" }, [
    mc("What proportion of our food depends on pollination?", "Bao nhiêu phần thức ăn phụ thuộc vào thụ phấn?", ["About one third", "About half", "About one tenth", "Almost all"], 0,
      "'About one third of the food we eat depends on pollination.'", "Khoảng một phần ba."),
    mc("Which is NOT mentioned as a cause of falling bee numbers?", "Điều nào KHÔNG được nêu là nguyên nhân khiến ong giảm?", ["Farm chemicals", "Fewer wild flowers",
      "Flowers blooming earlier", "Too many predators"], 3, "The text mentions chemicals, fewer wild flowers and climate change.", "Bài nêu hoá chất, ít hoa dại và biến đổi khí hậu."),
    mc("How can a person without a garden help bees?", "Người không có vườn có thể giúp ong thế nào?", ["By keeping bees", "By buying honey", "By watering the street",
      "By growing flowers in pots on a balcony"], 3, "'Even a few pots of flowers on a balcony can provide food.'", "Vài chậu hoa trên ban công cũng cung cấp thức ăn."),
    tf("Some towns have stopped cutting the grass in parks in summer.", "Một số thị trấn ngừng cắt cỏ công viên vào mùa hè.", true,
      "'Some towns have also stopped cutting the grass ... so that wild flowers can grow.'", "Để hoa dại có thể mọc."),
    mc("What is the main idea of the text?", "Ý chính của bài là gì?", ["Bees are dangerous", "Honey is healthy", "Bees are important and everyone can help them",
      "Farmers are the main problem"], 2, "It explains why bees matter and how people can help.", "Bài giải thích tầm quan trọng của ong và cách giúp chúng."),
  ]),
  read("b1", 4, "travel", "Travel blog: a week in Portugal", "Nhật ký du lịch: một tuần ở Bồ Đào Nha", [
    "We arrived in Lisbon on a rainy Monday, which was not the best start. Our flight was delayed by three hours, and our luggage came a day late. Luckily, " +
      "the owner of our small hotel was very kind and lent us towels and a hairdryer.",
    "By Tuesday, the sun had come out, and the city looked completely different. We spent the day riding the old yellow trams and eating custard tarts, " +
      "which are sold in almost every bakery. They cost less than a euro each, so we had a few too many!",
    "On Thursday, we took a train to Sintra, a town full of palaces in the hills. It was crowded and quite expensive, so I would recommend going early in " +
      "the morning, before the tour buses arrive.",
    "Our favourite part of the trip was the last two days on the south coast. The beaches there were nearly empty, the water was clear, and the seafood was " +
      "the best I have ever tasted. We are already planning to go back next year.",
  ], { delayed: "bị hoãn", luggage: "hành lý", lent: "cho mượn", towels: "khăn tắm", completely: "hoàn toàn", custard: "kem trứng", palaces: "cung điện", crowded: "đông đúc",
    recommend: "khuyên, giới thiệu", seafood: "hải sản" }, [
    mc("What went wrong on the first day?", "Điều gì trục trặc vào ngày đầu?", ["They lost their passports", "The hotel was full", "They missed a train",
      "The flight was late and the luggage arrived a day late"], 3, "Flight delayed by three hours; luggage came a day late.", "Chuyến bay trễ ba giờ và hành lý đến muộn một ngày."),
    mc("What did they do in Lisbon on Tuesday?", "Thứ Ba ở Lisbon họ làm gì?", ["Rode trams and ate custard tarts", "Visited palaces", "Went to the beach", "Went shopping"], 0,
      "They rode old yellow trams and ate custard tarts.", "Đi tàu điện cũ màu vàng và ăn bánh trứng."),
    mc("Why does the writer suggest going to Sintra early?", "Vì sao tác giả khuyên đến Sintra sớm?", ["The palaces close early", "It is cheaper",
      "Before the tour buses arrive and it gets crowded", "The weather is better"], 2, "'Go early in the morning, before the tour buses arrive.'", "Để tránh xe du lịch và đám đông."),
    tf("The writer was disappointed with the south coast.", "Tác giả thất vọng về bờ biển phía nam.", false, "It was their favourite part of the trip.", "Đó là phần họ thích nhất."),
    mc("What do they plan to do next year?", "Năm sau họ dự định làm gì?", ["Visit Spain", "Move to Portugal", "Go back to Portugal", "Write a book"], 2,
      "'We are already planning to go back next year.'", "Họ định quay lại Bồ Đào Nha."),
  ]),
  read("b1", 5, "relationships", "Advice column: a friend who never replies", "Chuyên mục tư vấn: người bạn không bao giờ trả lời", [
    "Dear Sam, I have a close friend called Lucy. We have known each other since primary school, but recently she has stopped replying to my messages. When " +
      "I do see her, she is friendly, but she never suggests meeting. I feel hurt and I don't know what I did wrong. Should I stop contacting her? Karen",
    "Dear Karen, I understand how upsetting this is, but please don't jump to conclusions. People sometimes withdraw from friends because of problems that " +
      "have nothing to do with the friendship, such as stress at work, family worries or simply feeling overwhelmed.",
    "My advice is to be honest but gentle. Send one message, or better still, invite her for a walk, and say that you miss her and that you are there if she " +
      "wants to talk. Avoid blaming her or sounding angry, because that may push her further away.",
    "If she still doesn't respond after a few weeks, accept that she may need space. A real friendship can survive silence, and you can always get back in " +
      "touch later. In the meantime, spend time with other friends so that you don't feel alone. Sam",
  ], { replying: "trả lời", suggests: "đề xuất", hurt: "tổn thương", upsetting: "đáng buồn", "jump to conclusions": "vội kết luận", withdraw: "rút lui, xa lánh",
    overwhelmed: "quá tải", gentle: "nhẹ nhàng", blaming: "đổ lỗi", survive: "tồn tại qua" }, [
    mc("What is Karen's problem?", "Vấn đề của Karen là gì?", ["Lucy moved away", "Lucy has stopped replying to her messages", "Lucy borrowed money", "Lucy argued with her"], 1,
      "'She has stopped replying to my messages.'", "Lucy không còn trả lời tin nhắn."),
    mc("What does Sam say about why Lucy may be distant?", "Sam nói gì về lý do Lucy xa cách?", ["She dislikes Karen", "She has a new best friend",
      "She may have problems unrelated to the friendship", "She is angry about something"], 2,
        "Problems like stress or family worries may have nothing to do with the friendship.", "Có thể do căng thẳng hay chuyện gia đình, không liên quan tình bạn."),
    mc("What does Sam suggest Karen should do first?", "Sam khuyên Karen trước hết nên làm gì?", ["Invite Lucy for a walk and be honest but gentle", "Call Lucy's parents",
      "Stop all contact", "Write a long email"], 0, "'Invite her for a walk, and say that you miss her.'", "Rủ cô ấy đi dạo và nói rằng mình nhớ cô ấy."),
    tf("Sam recommends blaming Lucy for her silence.", "Sam khuyên nên trách Lucy vì sự im lặng.", false, "He says to 'avoid blaming her'.", "Sam khuyên tránh đổ lỗi."),
    mc("What should Karen do if Lucy still does not respond?", "Karen nên làm gì nếu Lucy vẫn không trả lời?", ["Visit her at work", "Give her space and spend time with others",
      "Send messages every day", "Ask a teacher"], 1, "'Accept that she may need space ... spend time with other friends.'", "Chấp nhận cho Lucy không gian và dành thời gian cho bạn khác."),
  ]),
  read("b1", 6, "history", "The man who invented the sandwich?", "Người phát minh ra bánh sandwich?", [
    "According to a popular story, the sandwich is named after John Montagu, the fourth Earl of Sandwich, who lived in England in the eighteenth century. " +
      "The Earl loved playing cards, and he often did not want to stop for a proper meal.",
    "One day, around 1762, he asked his servants to bring him some meat between two pieces of bread, so that he could eat with one hand and keep playing " +
      "with the other. His friends noticed this and began to order 'the same as Sandwich'. The name stuck.",
    "Of course, people had eaten bread with a filling for centuries before that. However, the Earl's habit made the idea fashionable among rich people, and " +
      "later it became popular with workers because it was cheap and easy to carry.",
    "Today, sandwiches are eaten all over the world, with fillings from cheese and ham to fried eggs and vegetables. Not everyone agrees about the Earl's " +
      "story, but the name is certainly here to stay.",
  ], { named: "được đặt tên", Earl: "bá tước", servants: "người hầu", proper: "đúng nghĩa", stuck: "gắn liền", filling: "nhân", centuries: "nhiều thế kỷ", habit: "thói quen",
    fashionable: "thời thượng", "here to stay": "sẽ tồn tại lâu dài" }, [
    mc("Why did the Earl want food between bread?", "Vì sao bá tước muốn đồ ăn kẹp trong bánh mì?", ["He was on a diet", "He had no plates",
      "He could eat with one hand and keep playing cards", "He was travelling"], 2, "So he could eat with one hand and keep playing.", "Để ăn bằng một tay và tiếp tục chơi bài."),
    mc("What did his friends do?", "Bạn bè của ông đã làm gì?", ["They laughed at him", "They asked for 'the same as Sandwich'", "They stopped playing", "They invented a new game"], 1,
      "They began to order 'the same as Sandwich'.", "Họ gọi 'món giống Sandwich'."),
    tf("People had never eaten bread with a filling before the Earl.", "Trước bá tước chưa ai ăn bánh mì kẹp nhân.", false,
      "People had done this for centuries.", "Người ta đã làm vậy hàng thế kỷ."),
    mc("Why did sandwiches become popular with workers?", "Vì sao sandwich phổ biến với công nhân?", ["They were cheap and easy to carry", "They were healthy",
      "They were rich in meat", "They were invented by workers"], 0, "'It was cheap and easy to carry.'", "Rẻ và dễ mang theo."),
    mc("What does the writer say about the Earl's story at the end?", "Cuối bài tác giả nói gì về câu chuyện của bá tước?", ["It is certainly true", "It was invented recently",
      "Not everyone agrees with it", "It is in a famous book"], 2, "'Not everyone agrees about the Earl's story.'", "Không phải ai cũng đồng ý với câu chuyện này."),
  ]),
  read("b1", 7, "city", "Letter to the local newspaper", "Thư gửi báo địa phương", [
    "Dear Editor,",
    "I am writing to complain about the closure of the Elm Street library, which the council announced last week. As a parent of two young children, I use " +
      "the library at least twice a week, and I know that many other families do the same.",
    "The council says the building is too expensive to repair and that people can use the new central library instead. However, the central library is five " +
      "kilometres away, and the bus service on Sundays is very poor. For elderly residents and people without cars, it will be almost impossible to get there.",
    "The library is not just a place to borrow books. It offers free computer classes, a reading club for children and a warm room for people who have " +
      "nowhere to go during the day. These services cannot easily be replaced.",
    "I urge the council to reconsider and to look for other ways to pay for the repairs, for example by asking local businesses for support. A town without a library loses part of its heart.",
    "Yours faithfully, Martin Hughes",
  ], { editor: "biên tập viên", complain: "phàn nàn", closure: "việc đóng cửa", council: "hội đồng", repair: "sửa chữa", elderly: "người cao tuổi", residents: "cư dân", borrow: "mượn",
    replaced: "được thay thế", urge: "kêu gọi" }, [
    mc("Why is the writer angry?", "Vì sao người viết bức xúc?", ["The library is too noisy", "The library is closing", "The books are old", "The prices are high"], 1,
      "He complains about the closure of the library.", "Ông phàn nàn việc đóng cửa thư viện."),
    mc("What reason does the council give?", "Hội đồng đưa ra lý do gì?", ["Not enough readers", "A new law", "A lack of staff", "The building is too expensive to repair"], 3,
      "'The building is too expensive to repair.'", "Toà nhà quá tốn kém để sửa."),
    mc("Why is the central library a problem for some people?", "Vì sao thư viện trung tâm bất tiện với một số người?", ["It is far and Sunday buses are poor",
      "It is closed at weekends", "It is too small", "It has few books"], 0, "It is five kilometres away; the Sunday bus service is poor.", "Cách năm cây số và xe buýt Chủ nhật kém."),
    tf("The Elm Street library offers only books.", "Thư viện Elm Street chỉ cho mượn sách.", false,
      "It also offers computer classes, a children's club and a warm room.", "Còn có lớp máy tính, câu lạc bộ thiếu nhi và phòng ấm."),
    mc("What does the writer ask the council to do?", "Người viết đề nghị hội đồng làm gì?", ["Build a new library", "Raise taxes", "Reconsider and look for other ways to pay",
      "Close all libraries"], 2, "'I urge the council to reconsider.'", "Xem xét lại và tìm cách khác để trả tiền sửa."),
  ]),
  read("b1", 8, "technology", "How online maps know about traffic", "Bản đồ trực tuyến biết giao thông bằng cách nào?", [
    "Millions of drivers use navigation apps every day, and many of them wonder how the app knows that there is a traffic jam ahead. The answer is that the app learns from the users themselves.",
    "Every phone that has the app open sends small pieces of anonymous data to the company: where it is and how fast it is moving. If hundreds of phones on " +
      "the same road are suddenly moving very slowly, the system concludes that there is heavy traffic and shows the road in red.",
    "The app also uses past information. By studying years of data, it can predict that a certain road will be busy at five o'clock on Friday afternoon, and " +
      "it suggests another route before you even leave home.",
    "Users can report accidents and roadworks, too, which makes the maps more accurate. Some people worry about privacy, but companies say that the data " +
      "cannot be linked to individual people. Still, you can switch off location sharing in the settings if you prefer.",
  ], { navigation: "định vị, dẫn đường", wonder: "tự hỏi", "traffic jam": "kẹt xe", anonymous: "ẩn danh", concludes: "kết luận", predict: "dự đoán", route: "tuyến đường",
    roadworks: "công trình đường", accurate: "chính xác", privacy: "quyền riêng tư" }, [
    mc("How does the app know about a traffic jam?", "Ứng dụng biết kẹt xe bằng cách nào?", ["From police reports", "From cameras on every road",
      "From phones sending location and speed", "From the weather"], 2, "Phones send data on position and speed.", "Điện thoại gửi vị trí và tốc độ."),
    mc("What colour shows heavy traffic?", "Màu nào cho thấy giao thông đông đúc?", ["Green", "Blue", "Yellow", "Red"], 3, "'Shows the road in red.'", "Đường hiện màu đỏ."),
    mc("How does past data help?", "Dữ liệu quá khứ giúp ích thế nào?", ["It predicts when a road will be busy", "It saves fuel", "It repairs roads", "It shows the weather"], 0,
      "It can predict a road will be busy at five on Friday.", "Dự đoán khi nào đường đông."),
    tf("Users cannot report accidents in the app.", "Người dùng không thể báo tai nạn trong ứng dụng.", false,
      "'Users can report accidents and roadworks, too.'", "Người dùng có thể báo tai nạn và công trình."),
    mc("What can people do if they worry about privacy?", "Người lo ngại về quyền riêng tư có thể làm gì?", ["Delete their phone", "Switch off location sharing", "Pay the company",
      "Use a paper map only"], 1, "'You can switch off location sharing in the settings.'", "Tắt chia sẻ vị trí trong cài đặt."),
  ]),
];
