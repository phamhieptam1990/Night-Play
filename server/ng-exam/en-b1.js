"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Anh B1. Cùng hình dạng với en-a2.js; đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Ngân hàng: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy mẫu 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2), chấm bằng LLM theo thang CEFR B1.
   Nội dung theo 10 chương scripts/ngoaingu/course/src/en/b1: công việc/học tập (for/since), công nghệ (just/already/yet), môi trường (bị động),
   tin tức (câu tường thuật), sự cố đi lại (quá khứ hoàn thành), quan hệ (used to), tiền bạc (điều kiện loại 2), lễ hội (mệnh đề quan hệ),
   sức khỏe (V-ing/to V), ý kiến (might/must/can't). Nghe lấy văn bản đọc ở trường tts. */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["True", "False"];
/* Đáp án gõ sẵn ở vị trí đầu; xoay vòng lựa chọn theo số thứ tự để đáp án đúng rải đều (không đụng câu Đúng/Sai). */
const spread = (arr) => arr.map((x, i) => {
  if (x.choices === TF) return x;
  const k = (i * 2 + 1) % x.choices.length;
  return { ...x, choices: [...x.choices.slice(k), ...x.choices.slice(0, k)], a: (x.a - k + x.choices.length) % x.choices.length };
});

const listening = [
  mc("l01", L("Mai đã học tiếng Anh được bao lâu?", "How long has Mai studied English?"), ["For two years", "Since 2020", "For six months"], 0, { tts: "I have studied English for two years. I started in a small class at my school." }),
  mc("l02", L("Anh ấy làm ở ngân hàng từ khi nào?", "Since when has he worked at the bank?"), ["Since March", "Since last year", "Since he was a student"], 0, { tts: "I have worked at this bank since March. Before that, I was an intern in a shop." }),
  mc("l03", L("Cô ấy sẽ nộp bài khi nào?", "When is the deadline?"), ["Tuesday", "Friday", "Sunday"], 1, { tts: "The deadline for the project is Friday, so I have to finish my article by Thursday night." }),
  mc("l04", L("Bạn ấy đã làm xong chưa?", "Has he finished his homework?"), ["Yes, he has just finished", "No, not yet", "He never does it"], 1, { tts: "I haven't finished my homework yet. I have only done the first two exercises." }),
  mc("l05", L("Pin điện thoại thế nào?", "What is wrong with the phone?"), ["The screen is broken", "The battery is empty", "The charger is lost"], 1, { tts: "My phone battery has just died, and I have already used my friend's charger twice today." }),
  mc("l06", L("Cô ấy đã làm gì với phần mềm?", "What has she done with the software?"), ["Deleted it", "Updated it", "Sold it"], 1, { tts: "I have already updated the software on my laptop. It only took ten minutes." }),
  mc("l07", L("Rác nhựa được xử lý thế nào ở thành phố?", "What happens to plastic in the city?"), ["It is recycled", "It is burned", "It is thrown into the river"], 0, { tts: "In our city, plastic bottles are collected every week and recycled in a factory." }),
  mc("l08", L("Điều gì đã làm hư hại khu rừng?", "What damaged the forest?"), ["A storm", "A fire", "A flood"], 1, { tts: "The forest was damaged by a big fire last summer, but many trees were planted again." }),
  mc("l09", L("Các loài vật được bảo vệ thế nào?", "How are the animals protected?"), ["By the law", "By farmers", "They are not protected"], 0, { tts: "Many species in this park are protected by the law, so hunting is not allowed." }),
  mc("l10", L("Nhà báo nói gì?", "What did the journalist say?"), ["The match would start at six", "The match was cancelled", "The match had ended"], 0, { tts: "The journalist said that the match would start at six, and that it would be broadcast on Channel Five." }),
  mc("l11", L("Chú của Nam nói gì về tin đó?", "What did Nam's uncle say about the news?"), ["It was a rumor", "It was true", "It was old"], 0, { tts: "My uncle told me that the news was only a rumor, so I didn't believe the headline." }),
  mc("l12", L("Cô giáo nói gì?", "What did the teacher say?"), ["The test was easy", "The test would be on Monday", "The test was cancelled"], 1, { tts: "Our teacher said that the test would be on Monday and that we should read the article again." }),
  mc("l13", L("Khi họ đến sân ga thì sao?", "What had happened when they reached the platform?"), ["The train had left", "The train was late", "The train had not arrived"], 0, { tts: "When we got to the platform, the train had already left. We had to wait two hours for the next one." }),
  mc("l14", L("Vì sao cô ấy không có phòng?", "Why did she have no room?"), ["She hadn't made a reservation", "The hotel was closed", "She lost her passport"], 0, { tts: "I hadn't made a reservation, so the hotel had no room for me. Luckily, a friend let me stay." }),
  mc("l15", L("Chuyến bay bị làm sao?", "What happened to the flight?"), ["It was cancelled", "It was early", "It was full"], 0, { tts: "The flight had been cancelled before we arrived at the airport, so we asked for compensation." }),
  mc("l16", L("Hồi nhỏ Linh như thế nào?", "What was Linh like as a child?"), ["Shy", "Noisy", "Generous"], 0, { tts: "When I was a child, I used to be very shy. I didn't use to talk to new people." }),
  mc("l17", L("Họ từng làm gì?", "What did they use to do?"), ["Argue about games", "Play music", "Cook together"], 0, { tts: "My brother and I used to argue about games all the time, but now we play together." }),
  mc("l18", L("Ông của Hoa thường làm gì?", "What did Hoa's grandfather use to do?"), ["Tell stories every night", "Sing folk songs", "Cook breakfast"], 0, { tts: "My grandfather used to tell us stories every night before we went to sleep." }),
  mc("l19", L("Nếu có nhiều tiền, cậu ấy sẽ làm gì?", "What would he do if he had a lot of money?"), ["Travel", "Buy a house", "Open a shop"], 0, { tts: "If I had a lot of money, I would travel to Japan and visit all the old temples." }),
  mc("l20", L("Cô ấy sẽ làm gì với tiền?", "What would she do with the money?"), ["Donate half of it", "Spend it all", "Hide it"], 0, { tts: "If I were rich, I would donate half of my money to a school and invest the rest." }),
  mc("l21", L("Lễ hội mà cô ấy thích nhất là gì?", "Which festival does she like best?"), ["The Mid-Autumn Festival", "Tet", "A music festival"], 0, { tts: "The festival which I like best is the Mid-Autumn Festival. Children carry lanterns and eat moon cakes." }),
  mc("l22", L("Ngôi làng như thế nào?", "What is the village like?"), ["Old and quiet", "New and busy", "Big and modern"], 0, { tts: "This is the village where my ancestors lived. It is old and quiet, and it has a beautiful temple." }),
  mc("l23", L("Anh ấy bỏ thói quen nào?", "What did he give up?"), ["Drinking sweet drinks", "Running", "Eating fruit"], 0, { tts: "I gave up drinking sweet drinks last month. Now I enjoy running in the morning." }),
  mc("l24", L("Cô ấy đoán thế nào?", "What does she guess?"), ["He must be tired", "He can't be tired", "He might be late"], 0, { tts: "Look at Nam. He worked all night, so he must be very tired." }),
];

const T_JOB = "Anna has studied design at university since 2021. She has been doing an internship at a small company for six months. She loves the work, but her income is low. She hasn't received a job offer yet, so she has applied to three other firms.";
const T_TECH = "Ben has just bought a new laptop. He has already downloaded the software he needs, and he has changed his password. He hasn't connected the wireless printer yet because he can't find the charger for it.";
const T_ENV = "The river near our town was polluted for many years. Last spring, volunteers cleaned it, and new trees were planted along the bank. Now plastic bags are not allowed in the market, and many species of fish are returning.";
const T_NEWS = "A newspaper article said that the school library would reopen in September. The head teacher told students that new books would be bought. One student said that she was glad, because she had missed reading in the quiet room.";
const T_TRIP = "Tom and his sister went to the station early, but the train had been cancelled. They hadn't checked the timetable. They were stranded for three hours, so they asked for compensation and finally got a refund.";
const T_FRND = "Lan and Huong used to be best friends. They used to argue sometimes, and Lan was jealous of Huong's marks. Last year Lan apologized, and Huong forgave her. Now they trust each other again.";
const T_FEST = "The lantern festival is a tradition which my town has kept for two hundred years. People who live in the old streets make colorful lanterns. At night, everyone walks to the temple where a short ceremony takes place.";
const T_FIT = "Duc wants to improve his fitness. He decided to give up eating snacks at night, and he enjoys swimming every Saturday. His doctor suggested drinking more water. Duc hopes to join a running club next month.";

const reading = [
  mc("r01", L("Anna học ngành gì?", "What does Anna study?"), ["Design", "Law", "Cooking"], 0, { text: T_JOB }),
  mc("r02", L("Đúng hay sai: Anna đã nhận được lời mời làm việc.", "True or false: Anna has received a job offer."), TF, 1, { text: T_JOB }),
  mc("r03", L("Anna thực tập bao lâu?", "How long has Anna done her internship?"), ["For six months", "For six years", "Since 2021"], 0, { text: T_JOB }),
  mc("r04", L("Ben vừa làm gì?", "What has Ben just done?"), ["Bought a laptop", "Sold a printer", "Lost a charger"], 0, { text: T_TECH }),
  mc("r05", L("Ben đã làm xong việc nào?", "Which thing has Ben already done?"), ["Changed his password", "Connected the printer", "Found the charger"], 0, { text: T_TECH }),
  mc("r06", L("Vì sao Ben chưa kết nối máy in?", "Why hasn't Ben connected the printer?"), ["He can't find its charger", "It is broken", "He has no time"], 0, { text: T_TECH }),
  mc("r07", L("Ai đã dọn dòng sông?", "Who cleaned the river?"), ["Volunteers", "Factory workers", "Teachers"], 0, { text: T_ENV }),
  mc("r08", L("Đúng hay sai: Bây giờ túi nhựa được phép dùng ở chợ.", "True or false: Plastic bags are allowed in the market now."), TF, 1, { text: T_ENV }),
  mc("r09", L("Điều gì đang trở lại?", "What is returning?"), ["Many species of fish", "Factories", "The pollution"], 0, { text: T_ENV }),
  mc("r10", L("Thư viện sẽ mở lại khi nào?", "When will the library reopen?"), ["In September", "In June", "Next week"], 0, { text: T_NEWS }),
  mc("r11", L("Hiệu trưởng nói điều gì?", "What did the head teacher say?"), ["New books would be bought", "The library was closed", "Students could not read"], 0, { text: T_NEWS }),
  mc("r12", L("Vì sao một học sinh vui?", "Why was one student glad?"), ["She had missed reading there", "She had a test", "She liked the headline"], 0, { text: T_NEWS }),
  mc("r13", L("Điều gì đã xảy ra với chuyến tàu?", "What had happened to the train?"), ["It had been cancelled", "It had left", "It was full"], 0, { text: T_TRIP }),
  mc("r14", L("Đúng hay sai: Tom và em gái đã xem giờ tàu.", "True or false: Tom and his sister had checked the timetable."), TF, 1, { text: T_TRIP }),
  mc("r15", L("Cuối cùng họ nhận được gì?", "What did they finally get?"), ["A refund", "A new ticket for free", "A hotel room"], 0, { text: T_TRIP }),
  mc("r16", L("Lan từng cảm thấy thế nào về Hương?", "How did Lan use to feel about Huong?"), ["Jealous", "Lonely", "Generous"], 0, { text: T_FRND }),
  mc("r17", L("Ai là người xin lỗi?", "Who apologized?"), ["Lan", "Huong", "Both"], 0, { text: T_FRND }),
  mc("r18", L("Đúng hay sai: Bây giờ họ vẫn còn giận nhau.", "True or false: They are still angry with each other."), TF, 1, { text: T_FRND }),
  mc("r19", L("Lễ hội đèn lồng đã được giữ bao lâu?", "How long has the lantern festival been kept?"), ["Two hundred years", "Twenty years", "Two years"], 0, { text: T_FEST }),
  mc("r20", L("Ai làm đèn lồng?", "Who makes the lanterns?"), ["People who live in the old streets", "Tourists", "Students at school"], 0, { text: T_FEST }),
  mc("r21", L("Buổi lễ diễn ra ở đâu?", "Where does the ceremony take place?"), ["At the temple", "At the market", "At school"], 0, { text: T_FEST }),
  mc("r22", L("Đức đã bỏ thói quen nào?", "What did Duc give up?"), ["Eating snacks at night", "Swimming", "Drinking water"], 0, { text: T_FIT }),
  mc("r23", L("Bác sĩ gợi ý điều gì?", "What did the doctor suggest?"), ["Drinking more water", "Running every day", "Sleeping late"], 0, { text: T_FIT }),
  mc("r24", L("Đúng hay sai: Đức hy vọng tham gia câu lạc bộ chạy bộ.", "True or false: Duc hopes to join a running club."), TF, 0, { text: T_FIT }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số từ tối thiểu mong đợi. */
const writing = [
  { id: "w1", min: 60, kw: ["have", "has", "since", "for", "been", "just", "already", "yet", "because"], prompt: L("Viết 8–10 câu về việc học hoặc công việc của bạn: bạn đã làm gì, được bao lâu, và điều gì bạn vừa hoàn thành hoặc chưa làm xong. Dùng for, since, just, already, yet.", "Write 8–10 sentences about your studies or work: what you have done, for how long, and what you have just finished or haven't finished yet. Use for, since, just, already, yet.") },
  { id: "w2", min: 60, kw: ["used", "would", "if", "was", "were", "who", "which", "that", "where"], prompt: L("Viết 8–10 câu so sánh cuộc sống của bạn ngày trước và bây giờ (used to), và nói bạn sẽ làm gì nếu có thể thay đổi một điều (If + quá khứ đơn, would).", "Write 8–10 sentences comparing your life now with the past (used to), and say what you would do if you could change one thing (If + past simple, would).") },
  { id: "w3", min: 60, kw: ["think", "opinion", "agree", "might", "must", "because", "should", "is", "are"], prompt: L("Viết 8–10 câu nêu ý kiến của bạn về việc dùng điện thoại ở trường. Nêu lý do, một ý kiến trái chiều và một câu đoán bằng might hoặc must.", "Write 8–10 sentences giving your opinion about using phones at school. Give reasons, an opposite view and one guess with might or must.") },
];
const speaking = [
  { id: "s1", min: 40, kw: ["have", "since", "for", "been", "studied", "worked", "career", "because"], prompt: L("Nói 6–8 câu về việc học hoặc nghề nghiệp mà bạn mong muốn. Bạn đã chuẩn bị gì và từ khi nào?", "Say 6–8 sentences about your studies or the career you want. What have you done to prepare, and since when?") },
  { id: "s2", min: 40, kw: ["festival", "tradition", "which", "who", "where", "celebrate", "used", "people"], prompt: L("Nói 6–8 câu giới thiệu một lễ hội hoặc phong tục ở nơi bạn sống. Dùng who, which, that hoặc where.", "Say 6–8 sentences introducing a festival or custom where you live. Use who, which, that or where.") },
  { id: "s3", min: 40, kw: ["would", "if", "think", "agree", "opinion", "might", "should", "because"], prompt: L("Nói về điều bạn sẽ làm nếu có nhiều tiền, rồi nêu ý kiến của bạn về cách dùng tiền hợp lý.", "Talk about what you would do if you had a lot of money, then give your opinion on how to use money wisely.") },
];

module.exports = { lang: "en", level: "B1", minutes: 50, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening: spread(listening), reading: spread(reading) }, writing, speaking };
