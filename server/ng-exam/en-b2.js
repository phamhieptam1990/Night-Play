"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Anh B2. Cùng hình dạng với en-b1.js; đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Ngân hàng: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy mẫu 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2), chấm bằng LLM theo thang CEFR B2.
   Nội dung theo 10 chương scripts/ngoaingu/course/src/en/b2: phỏng vấn (điều kiện loại 3), khoa học (bị động nâng cao), vấn đề toàn cầu (wish/if only),
   giáo dục (câu tường thuật), nghệ thuật/truyền thông (mệnh đề quan hệ không xác định), du lịch (modal quá khứ), tranh luận (từ nối tương phản),
   đạo đức công nghệ (điều kiện hỗn hợp), phát triển bản thân (tương lai tiếp diễn/hoàn thành), thuyết trình (đảo ngữ, câu chẻ, cụm động từ). Nghe lấy văn bản đọc ở trường tts. */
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
  mc("l01", L("Vì sao cô ấy không được nhận vào làm?", "Why did she not get the job?"), ["She arrived late", "She had no degree", "She forgot her résumé"], 0, { tts: "If I had left home ten minutes earlier, I would have arrived on time. Instead, I missed the start of the interview, and the recruiter chose another candidate." }),
  mc("l02", L("Anh ấy tiếc điều gì?", "What does he regret?"), ["Not practising his answers", "Choosing the wrong job", "Asking for a high salary"], 0, { tts: "If I had practised my answers, I would have felt much calmer. I was so nervous that I forgot my best example." }),
  mc("l03", L("Cô ấy sẽ làm gì nếu qua vòng này?", "What will she do if she passes this round?"), ["Negotiate her salary", "Take a holiday", "Change her résumé"], 0, { tts: "I am on the shortlist for the vacancy. If I get through the next round, I will negotiate my salary and ask about a possible promotion." }),
  mc("l04", L("Thiết bị mới làm được gì?", "What can the new device do?"), ["Clean the air", "Charge a phone", "Record sounds"], 0, { tts: "The new prototype is said to clean the air in a whole classroom. It is believed to use very little energy, and it is expected to be sold next year." }),
  mc("l05", L("Cô ấy đã nhờ người làm gì?", "What did she have done?"), ["Her laptop repaired", "Her room painted", "Her hair cut"], 0, { tts: "My laptop stopped working last week, so I had it repaired at a small shop near my school. It only took two days." }),
  mc("l06", L("Nhà nghiên cứu được cho là đã làm gì?", "What is the researcher said to have done?"), ["Found a new species", "Built a robot", "Won a prize"], 0, { tts: "The researcher is said to have found a new species of frog in the mountains. She is believed to have worked on the project for four years." }),
  mc("l07", L("Anh ấy ước điều gì?", "What does he wish?"), ["People would recycle more", "The weather were warmer", "He had a car"], 0, { tts: "I wish people would recycle more. Every week I see plastic bottles in the river, and it makes me really sad." }),
  mc("l08", L("Cô ấy tiếc điều gì?", "What does she regret?"), ["Not joining the campaign earlier", "Not studying science", "Not saving money"], 0, { tts: "If only I had joined the tree campaign earlier. I wish I had known how many volunteers they needed." }),
  mc("l09", L("Vấn đề nào đang xảy ra ở ngôi làng?", "What problem is the village facing?"), ["A shortage of water", "Too much traffic", "A lack of teachers"], 0, { tts: "Because of the long drought, there is a serious shortage of water in the village, so our school started a campaign to collect bottled water." }),
  mc("l10", L("Cô giáo đã hỏi gì?", "What did the teacher ask?"), ["Whether he had finished the project", "Where he lived", "Why he was late"], 0, { tts: "My teacher asked me whether I had finished the project. I told her that I would send it the next day." }),
  mc("l11", L("Cố vấn đã dặn điều gì?", "What did the advisor tell her to do?"), ["Read the syllabus", "Pay the tuition", "Find a tutor"], 0, { tts: "The advisor told me to read the syllabus before the first class, and she asked me not to miss the first lecture." }),
  mc("l12", L("Anh ấy muốn biết điều gì?", "What did he want to know?"), ["Where the faculty office was", "How much tuition cost", "When the exam started"], 0, { tts: "On my first day, I asked where the faculty office was. A student told me to take the stairs and turn left." }),
  mc("l13", L("Bộ phim được quay ở đâu?", "Where was the documentary filmed?"), ["In Iceland", "In Japan", "In Peru"], 0, { tts: "The documentary, which was filmed in Iceland, is about whales. The director, who is a marine scientist, spent two years on it." }),
  mc("l14", L("Triển lãm nằm ở đâu?", "Where is the exhibition?"), ["At the old market site", "At a school", "At the station"], 0, { tts: "The exhibition is at the City Gallery, where the old market used to be. It shows the sculptures of Mai, whose work is made of glass." }),
  mc("l15", L("Nhà phê bình nói gì?", "What did the critic say?"), ["It was a masterpiece", "It was too long", "It was boring"], 0, { tts: "A famous critic, who wrote for our local newspaper, called the new film a masterpiece. The audience clapped for five minutes at the end." }),
  mc("l16", L("Anh ấy mắc lỗi gì khi đi du lịch?", "What mistake did he make on his trip?"), ["Kept his shoes on", "Lost his passport", "Missed his flight"], 0, { tts: "I should have taken off my shoes before I went inside the house. The family must have thought I was rude, but they were very kind." }),
  mc("l17", L("Ví của anh ấy có thể rơi ở đâu?", "Where might his wallet have fallen?"), ["On the train", "At the hotel", "In the taxi"], 0, { tts: "I lost my wallet on the trip. It might have fallen out of my pocket on the train, but a stranger found it and returned it." }),
  mc("l18", L("Cô ấy nghĩ gì về người bạn?", "What does she think about her friend?"), ["He can't have forgotten", "He must be angry", "He should have called"], 0, { tts: "Linh isn't here yet. She can't have forgotten the meeting, because she wrote it in her calendar. She might have missed the bus." }),
  mc("l19", L("Học sinh nào thích tự do?", "Which student prefers freedom?"), ["Linh", "Minh", "Both"], 0, { tts: "Although uniforms look smart, Linh thinks they limit our freedom, whereas Minh believes students feel more equal when they wear the same clothes." }),
  mc("l20", L("Vì sao khảo sát chưa thuyết phục?", "Why is the survey not fully convincing?"), ["It was small", "It was old", "It was secret"], 0, { tts: "A survey says 60 percent of students agree. However, it was a small survey, so the evidence is not very convincing." }),
  mc("l21", L("Hình ảnh của Hoa bị làm sao?", "What happened to Hoa's photo?"), ["It was posted without consent", "It was deleted", "It was sold"], 0, { tts: "Tom posted Hoa's photo without her consent. If he had asked her, she would have said no. Now the photo is everywhere, and she is very upset." }),
  mc("l22", L("Cô ấy sẽ làm gì lần sau?", "What will she do next time?"), ["Check her privacy settings", "Delete her account", "Buy a new phone"], 0, { tts: "If I were more careful online, I wouldn't have clicked that strange link. Next time, I will check my privacy settings and my password first." }),
  mc("l23", L("Cô ấy sẽ làm gì vào giờ này năm sau?", "What will she be doing this time next year?"), ["Studying design", "Working in a bank", "Travelling"], 0, { tts: "This time next year, I hope I will be studying design at university. By then, I will have finished my portfolio and saved some money." }),
  mc("l24", L("Điều gì đã chứng minh ý tưởng của nhóm?", "What backed up the team's idea?"), ["A customer survey", "A new advert", "A discount"], 0, { tts: "Not only did our sales rise, but our costs also fell. It was the customer survey that backed up our idea, so let me sum up the results." }),
];

const T_JOB = "Mai applied for a job as a junior designer. She was on the shortlist, but she was nervous in the interview. If she had practised with a friend, she would have felt calmer. Although she forgot her best example, the recruiter liked her honest answers. Mai will know the result on Friday. If she gets the offer, she plans to negotiate her salary.";
const T_SCI = "A young researcher has built a prototype that cleans the air inside a classroom. It is said to use very little energy, and it is expected to reach the shops next year. Her first experiment failed, so she had the whole machine rebuilt in the laboratory. It is now believed to be a real breakthrough.";
const T_GLOBAL = "Many villages suffer from a shortage of clean water because of a long drought. Nam wishes governments would act faster. He also wishes he had joined the school campaign last year, when volunteers collected bottled water. This year, he is helping to organise a sustainable project to dig new wells.";
const T_EDU = "On the first day at university, an advisor asked Linh which courses she wanted to take. She told Linh to read the syllabus before the first class, and she asked her not to miss the first lecture. Linh also asked whether the tuition was expensive, and the advisor said she could apply for a scholarship.";
const T_ART = "The City Gallery, which opened last week, shows sculptures by Mai, whose work is made of glass. The exhibition is in the old market building, where traders once sold fish. A critic, who writes for the local paper, called it a masterpiece. Visitors, who come from all over the country, can join a free guided tour on Saturdays.";
const T_TRAVEL = "On his trip to Japan, Nam should have taken off his shoes at a restaurant, and the staff must have thought he was rude. He also lost his wallet. It might have fallen out of his pocket on the train, but a stranger returned it. Nam says he needn't have worried so much, because most people were very kind.";
const T_DEBATE = "Although school uniforms look smart, Linh says they limit freedom. Minh supports them, whereas Linh opposes them. Despite losing some choice, Minh believes students feel more equal. A survey shows 60 percent agree with him. However, it was a small survey, so the class decided to collect more evidence before the final vote.";
const T_TECH = "If Hoa's friend had asked for her consent, he would not have posted her photo. Now the picture is everywhere, and the algorithm keeps showing it. Hoa reported the post. She thinks companies should be accountable for personal data. By next month, she will have learned how to use every privacy setting, and she will be teaching her classmates too.";

const reading = [
  mc("r01", L("Mai ứng tuyển vào vị trí nào?", "What job did Mai apply for?"), ["Junior designer", "Teacher", "Journalist"], 0, { text: T_JOB }),
  mc("r02", L("Đúng hay sai: Mai đã luyện tập với bạn trước buổi phỏng vấn.", "True or false: Mai practised with a friend before the interview."), TF, 1, { text: T_JOB }),
  mc("r03", L("Nhà tuyển dụng thích điều gì?", "What did the recruiter like?"), ["Her honest answers", "Her résumé", "Her clothes"], 0, { text: T_JOB }),
  mc("r04", L("Thiết bị làm gì?", "What does the prototype do?"), ["Cleans the air", "Makes water", "Cooks food"], 0, { text: T_SCI }),
  mc("r05", L("Đúng hay sai: Thí nghiệm đầu tiên thành công ngay.", "True or false: The first experiment succeeded at once."), TF, 1, { text: T_SCI }),
  mc("r06", L("Khi nào thiết bị dự kiến được bán?", "When is the device expected in the shops?"), ["Next year", "Next week", "In ten years"], 0, { text: T_SCI }),
  mc("r07", L("Điều gì gây thiếu nước?", "What caused the water shortage?"), ["A long drought", "A flood", "A broken pipe"], 0, { text: T_GLOBAL }),
  mc("r08", L("Nam ước điều gì về chính phủ?", "What does Nam wish about governments?"), ["They would act faster", "They would spend less", "They would build roads"], 0, { text: T_GLOBAL }),
  mc("r09", L("Năm nay Nam đang làm gì?", "What is Nam doing this year?"), ["Helping to dig new wells", "Studying abroad", "Writing a book"], 0, { text: T_GLOBAL }),
  mc("r10", L("Cố vấn đã bảo Linh làm gì?", "What did the advisor tell Linh to do?"), ["Read the syllabus", "Meet the dean", "Pay the tuition"], 0, { text: T_EDU }),
  mc("r11", L("Đúng hay sai: Cố vấn bảo Linh có thể bỏ buổi giảng đầu tiên.", "True or false: The advisor said Linh could miss the first lecture."), TF, 1, { text: T_EDU }),
  mc("r12", L("Linh có thể xin gì để giảm học phí?", "What can Linh apply for?"), ["A scholarship", "A loan", "A job"], 0, { text: T_EDU }),
  mc("r13", L("Triển lãm trước đây là gì?", "What was the exhibition building before?"), ["An old market", "A school", "A station"], 0, { text: T_ART }),
  mc("r14", L("Các tác phẩm của Mai làm bằng gì?", "What are Mai's sculptures made of?"), ["Glass", "Wood", "Bronze"], 0, { text: T_ART }),
  mc("r15", L("Đúng hay sai: Chuyến tham quan có hướng dẫn vào thứ Bảy là miễn phí.", "True or false: The Saturday guided tour is free."), TF, 0, { text: T_ART }),
  mc("r16", L("Nam nên làm gì ở nhà hàng?", "What should Nam have done at the restaurant?"), ["Taken off his shoes", "Booked a table", "Paid earlier"], 0, { text: T_TRAVEL }),
  mc("r17", L("Ví của Nam có thể rơi ở đâu?", "Where might Nam's wallet have fallen?"), ["On the train", "At the hotel", "In a shop"], 0, { text: T_TRAVEL }),
  mc("r18", L("Đúng hay sai: Cuối cùng Nam không tìm lại được ví.", "True or false: In the end Nam never got his wallet back."), TF, 1, { text: T_TRAVEL }),
  mc("r19", L("Ai ủng hộ đồng phục?", "Who supports school uniforms?"), ["Minh", "Linh", "The teacher"], 0, { text: T_DEBATE }),
  mc("r20", L("Vì sao lớp chưa bỏ phiếu cuối cùng?", "Why did the class not vote yet?"), ["They wanted more evidence", "It was too late", "The teacher was away"], 0, { text: T_DEBATE }),
  mc("r21", L("Đúng hay sai: Linh thấy đồng phục làm học sinh bình đẳng hơn.", "True or false: Linh thinks uniforms make students more equal."), TF, 1, { text: T_DEBATE }),
  mc("r22", L("Hoa đã làm gì với bài đăng?", "What did Hoa do about the post?"), ["Reported it", "Shared it", "Ignored it"], 0, { text: T_TECH }),
  mc("r23", L("Hoa nghĩ ai nên chịu trách nhiệm về dữ liệu cá nhân?", "Who does Hoa think should be accountable for personal data?"), ["Companies", "Teachers", "Parents"], 0, { text: T_TECH }),
  mc("r24", L("Đúng hay sai: Hoa sẽ dạy các bạn dùng cài đặt riêng tư.", "True or false: Hoa will teach her classmates about privacy settings."), TF, 0, { text: T_TECH }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số từ tối thiểu mong đợi. */
const writing = [
  { id: "w1", min: 80, kw: ["if", "had", "would", "have", "wish", "should", "might", "must", "because"], prompt: L("Viết 10–12 câu về một quyết định hoặc cơ hội trong quá khứ mà bạn tiếc hoặc thấy may mắn. Dùng điều kiện loại 3, wish hoặc if only, và should have hoặc might have.", "Write 10–12 sentences about a past decision or opportunity you regret or feel lucky about. Use the third conditional, wish or if only, and should have or might have.") },
  { id: "w2", min: 80, kw: ["although", "despite", "however", "whereas", "while", "in conclusion", "firstly", "evidence"], prompt: L("Viết bài luận 10–12 câu: học trực tuyến có tốt hơn học ở lớp không? Nêu cả hai phía, dùng although, despite, however hoặc whereas và kết luận rõ ràng.", "Write a 10–12 sentence essay: is online learning better than learning in class? Present both sides, use although, despite, however or whereas, and give a clear conclusion.") },
  { id: "w3", min: 80, kw: ["who", "which", "whose", "where", "not only", "it was", "said", "asked", "by"], prompt: L("Viết bản nhận xét 10–12 câu về một bộ phim, triển lãm hoặc chương trình. Dùng mệnh đề không xác định (who, which, whose, where) và một câu tường thuật lời của một nhà phê bình hoặc bạn bè.", "Write a 10–12 sentence review of a film, exhibition or programme. Use non-defining clauses (who, which, whose, where) and one reported sentence about what a critic or a friend said.") },
];
const speaking = [
  { id: "s1", min: 50, kw: ["will", "by", "have", "been", "be", "ambition", "goal", "because"], prompt: L("Nói 8–10 câu về mục tiêu của bạn trong năm năm tới. Dùng will be + V-ing và will have + V3.", "Say 8–10 sentences about your goals for the next five years. Use will be + -ing and will have + past participle.") },
  { id: "s2", min: 50, kw: ["agree", "opinion", "although", "however", "despite", "whereas", "evidence", "conclude"], prompt: L("Nói 8–10 câu: học sinh có nên dùng điện thoại trong lớp không? Nêu ý kiến, hai lý do, một phản biện và kết luận.", "Say 8–10 sentences: should students use phones in class? Give your opinion, two reasons, one counter-argument and a conclusion.") },
  { id: "s3", min: 50, kw: ["would", "if", "wish", "should", "privacy", "data", "responsible", "because"], prompt: L("Nói 8–10 câu về một vấn đề đạo đức công nghệ (quyền riêng tư, AI, bắt nạt trên mạng). Dùng if hoặc wish để nói điều bạn mong thay đổi.", "Say 8–10 sentences about a technology ethics issue (privacy, AI, cyberbullying). Use if or wish to say what you would like to change.") },
];

module.exports = { lang: "en", level: "B2", minutes: 55, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening: spread(listening), reading: spread(reading) }, writing, speaking };
