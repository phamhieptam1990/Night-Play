"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Anh A2. Cùng hình dạng với en-a1.js; đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   Ngân hàng: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy mẫu 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2), chấm bằng LLM theo thang CEFR A2.
   Nội dung theo 10 chương scripts/ngoaingu/course/src/en/a2: du lịch, quá khứ đơn/tiếp diễn, đếm được/không đếm được, so sánh, sức khỏe, nghề nghiệp,
   hiện tại hoàn thành (ever/never), nhà cửa, kế hoạch (going to/will), thời tiết + câu điều kiện loại 1. Nghe lấy văn bản đọc ở trường tts. */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["True", "False"];
const QL = L("Nghe rồi chọn đáp án đúng.", "Listen and choose the correct answer.");

const listening = [
  mc("l01", QL, ["She went to Hue last summer.", "She goes to Hue every summer.", "She is going to Hue next summer."], 0, { tts: "Last summer I went to Hue with my family. We took the train." }),
  mc("l02", L("Họ đi đến đảo bằng gì?", "How did they get to the island?"), ["By plane", "By boat", "By bus"], 1, { tts: "We took a boat to the island. The journey took about an hour." }),
  mc("l03", L("Cô ấy làm gì khi trời mưa?", "What was she doing when it started to rain?"), ["Having a picnic", "Watching a film", "Doing homework"], 0, { tts: "We were having a picnic by the lake when it suddenly started to rain." }),
  mc("l04", L("Tom làm mất gì?", "What did Tom lose?"), ["His phone", "His passport", "His bag"], 1, { tts: "Oh no! I lost my passport at the airport. I can't find it anywhere." }),
  mc("l05", L("Khách cần thêm gì?", "What does the customer want?"), ["Some sugar", "Some cheese", "Some butter"], 2, { tts: "Excuse me, do you have any butter? I'd like some for my bread." }),
  mc("l06", L("Cần mua bao nhiêu chai nước?", "How many bottles of water do they need?"), ["Two", "Four", "Six"], 1, { tts: "We need four bottles of water for the picnic, and a little salt." }),
  mc("l07", L("Đôi giày nào rẻ hơn?", "Which shoes are cheaper?"), ["The black ones", "The white ones", "Both cost the same"], 1, { tts: "The white shoes are cheaper than the black ones, but the black ones are better." }),
  mc("l08", L("Cửa hàng giảm giá bao nhiêu?", "How much is the discount?"), ["Ten percent", "Twenty percent", "Fifty percent"], 1, { tts: "Today there is a twenty percent discount on all bags." }),
  mc("l09", L("Ai cao nhất?", "Who is the tallest?"), ["Nam", "Binh", "Minh"], 2, { tts: "Nam is tall, Binh is taller, but Minh is the tallest boy in our class." }),
  mc("l10", L("Đường phố này thế nào?", "What is the street like?"), ["Noisy", "Quiet", "Crowded"], 1, { tts: "I live on the quietest street in town. At night it is very peaceful." }),
  mc("l11", L("Bạn ấy bị làm sao?", "What is the matter with him?"), ["He has a toothache", "He has a stomach ache", "He has a headache"], 0, { tts: "I can't eat because I have a terrible toothache. I must see a dentist." }),
  mc("l12", L("Bác sĩ khuyên gì?", "What does the doctor advise?"), ["Play football", "Rest at home", "Go to school"], 1, { tts: "You have a fever. You should rest at home and drink a lot of water." }),
  mc("l13", L("Chú của bạn ấy làm nghề gì?", "What is his uncle's job?"), ["A pilot", "A chef", "An engineer"], 2, { tts: "My uncle is an engineer. He has built bridges in three countries." }),
  mc("l14", L("Cô ấy đã bao giờ đi máy bay chưa?", "Has she ever flown in a plane?"), ["Yes, once", "No, never", "Yes, many times"], 1, { tts: "I have never flown in a plane. I'm a little afraid, but I want to try." }),
  mc("l15", L("Bạn ấy làm việc nhà bao lâu một lần?", "How often does he wash the dishes?"), ["Every day", "Twice a week", "Once a month"], 1, { tts: "I wash the dishes twice a week and I tidy my room every day." }),
  mc("l16", L("Căn hộ có gì?", "What does the apartment have?"), ["A garden", "A balcony", "A swimming pool"], 1, { tts: "Our apartment is small, but it has a nice balcony and a modern kitchen." }),
  mc("l17", L("Cuối tuần Sam sẽ làm gì?", "What is Sam going to do this weekend?"), ["Go camping", "Visit his aunt", "Join a club"], 0, { tts: "This weekend I'm going to go camping with my team. We are going to hike up a hill." }),
  mc("l18", L("Cô ấy hứa làm gì?", "What does she promise?"), ["To cook dinner", "To help him practice", "To call him later"], 1, { tts: "Don't worry about the competition. I'll help you practice the guitar every evening." }),
  mc("l19", L("Nếu mưa họ sẽ làm gì?", "What will they do if it rains?"), ["Go to the park", "Stay indoors", "Go swimming"], 1, { tts: "If it rains tomorrow, we will stay indoors and watch a film." }),
  mc("l20", L("Nhiệt độ là bao nhiêu?", "What is the temperature?"), ["Eighteen degrees", "Twenty-eight degrees", "Thirty-eight degrees"], 1, { tts: "The forecast says it will be sunny with a temperature of twenty-eight degrees." }),
  mc("l21", L("Họ đã làm gì ở lễ hội?", "What did they do at the festival?"), ["Watched fireworks", "Played football", "Cooked dinner"], 0, { tts: "At the festival we watched the parade and then we saw beautiful fireworks." }),
  mc("l22", L("Bạn ấy gặp ai ở sân bay?", "Who did he meet at the airport?"), ["A pilot", "A teacher", "A farmer"], 0, { tts: "At the airport I met a pilot. He told me about his job." }),
  mc("l23", L("Mùa nào cô ấy thích nhất?", "Which season does she like best?"), ["Spring", "Summer", "Autumn"], 2, { tts: "I like autumn best because the weather is cool and the leaves are beautiful." }),
  mc("l24", L("Cô ấy phải làm gì?", "What does she have to do?"), ["Take medicine", "Go to the dentist", "Stay in bed all week"], 0, { tts: "I have to take this medicine three times a day, but I don't have to stay in bed." }),
];

const T_HUE = "Last August Linh and her family went to Hue. They stayed in a small hotel near the river. On the second day they visited an old palace and bought some souvenirs. Linh took a lot of photos.";
const T_SHOP = "Mrs Hoa wanted a new bag. The red bag cost thirty dollars. The brown bag cost forty dollars, but it was bigger and better. She chose the brown bag and got a ten percent discount.";
const T_GARD = "Mr Tam is a farmer. He gets up at five every morning. He always feeds the chickens first. He sometimes sells vegetables at the market, usually on Sunday.";
const T_FOOD = "To make a simple salad you need some tomatoes, a little salt and a bottle of oil. You don't need any sugar. Cut the tomatoes carefully and mix everything together.";
const T_STORM = "Last night there was a big storm. We were watching TV when the lights went out. We stayed indoors, played cards and waited. At eleven the storm stopped.";
const T_NOTE = "Hi Nam, I have a fever, so I can't come to school tomorrow. The doctor says I must rest for two days. Please send me the homework. Thanks! Binh";
const T_JOB = "Ann has been a chef for six years. She has never worked in a hotel, but she has cooked in two big restaurants. Now she wants to open her own small cafe.";
const T_FLAT = "Our new apartment is on the third floor. The elevator is old and slow. The kitchen is the biggest room. From the balcony you can see a quiet park.";
const T_CLUB = "The school music club meets on Tuesday and Thursday. Members practice the guitar for an hour. Next month the club is going to play at the school festival. Everyone can join.";
const T_FCST = "Weather forecast for the weekend: Saturday will be cloudy with a few showers. Sunday will be sunny and warm. The temperature will be about twenty-five degrees.";
const T_TOM = "Tom is the tallest boy in his class. He is also very polite and clever, but he is a bit shy. His best friend, Duc, is shorter and much noisier.";
const T_RULE = "Library rules: You must be quiet. You mustn't eat or drink. You can borrow three books for two weeks. You don't have to pay, but you have to bring your card.";

const reading = [
  mc("r01", L("Gia đình Linh ở đâu?", "Where did Linh's family stay?"), ["In a big hotel", "In a small hotel", "With friends"], 1, { text: T_HUE }),
  mc("r02", L("Đúng hay sai: Linh mua quà lưu niệm.", "True or false: Linh bought some souvenirs."), TF, 0, { text: T_HUE }),
  mc("r03", L("Họ làm gì vào ngày thứ hai?", "What did they do on the second day?"), ["Visited an old palace", "Went to the beach", "Took a boat"], 0, { text: T_HUE }),
  mc("r04", L("Cái cặp nào to và tốt hơn?", "Which bag was bigger and better?"), ["The red bag", "The brown bag", "Both"], 1, { text: T_SHOP }),
  mc("r05", L("Bà Hoa được giảm bao nhiêu?", "How much discount did Mrs Hoa get?"), ["Five percent", "Ten percent", "Thirty percent"], 1, { text: T_SHOP }),
  mc("r06", L("Đúng hay sai: Cặp màu đỏ đắt hơn cặp màu nâu.", "True or false: The red bag was more expensive than the brown bag."), TF, 1, { text: T_SHOP }),
  mc("r07", L("Bác Tâm thức dậy lúc mấy giờ?", "What time does Mr Tam get up?"), ["Four", "Five", "Six"], 1, { text: T_GARD }),
  mc("r08", L("Bác ấy làm gì đầu tiên?", "What does he do first?"), ["Sells vegetables", "Feeds the chickens", "Goes to the market"], 1, { text: T_GARD }),
  mc("r09", L("Đúng hay sai: Bác Tâm luôn bán rau ở chợ.", "True or false: Mr Tam always sells vegetables at the market."), TF, 1, { text: T_GARD }),
  mc("r10", L("Để làm salad bạn không cần gì?", "What don't you need for the salad?"), ["Salt", "Sugar", "Oil"], 1, { text: T_FOOD }),
  mc("r11", L("Cắt cà chua như thế nào?", "How should you cut the tomatoes?"), ["Quickly", "Carefully", "Loudly"], 1, { text: T_FOOD }),
  mc("r12", L("Khi mất điện họ đang làm gì?", "What were they doing when the lights went out?"), ["Playing cards", "Watching TV", "Sleeping"], 1, { text: T_STORM }),
  mc("r13", L("Bão dừng lúc mấy giờ?", "When did the storm stop?"), ["At nine", "At ten", "At eleven"], 2, { text: T_STORM }),
  mc("r14", L("Ai viết tin nhắn này?", "Who wrote this note?"), ["Nam", "Binh", "The doctor"], 1, { text: T_NOTE }),
  mc("r15", L("Vì sao Bình không đi học?", "Why can't Binh go to school?"), ["He has a fever", "He has a toothache", "He lost his bag"], 0, { text: T_NOTE }),
  mc("r16", L("Bình nhờ Nam làm gì?", "What does Binh ask Nam to do?"), ["Call the doctor", "Send the homework", "Bring some medicine"], 1, { text: T_NOTE }),
  mc("r17", L("Ann đã làm đầu bếp bao lâu?", "How long has Ann been a chef?"), ["Two years", "Six years", "Ten years"], 1, { text: T_JOB }),
  mc("r18", L("Đúng hay sai: Ann đã làm việc trong khách sạn.", "True or false: Ann has worked in a hotel."), TF, 1, { text: T_JOB }),
  mc("r19", L("Ann muốn làm gì bây giờ?", "What does Ann want to do now?"), ["Open her own cafe", "Work in a hotel", "Become a farmer"], 0, { text: T_JOB }),
  mc("r20", L("Căn hộ ở tầng mấy?", "Which floor is the apartment on?"), ["First", "Third", "Fifth"], 1, { text: T_FLAT }),
  mc("r21", L("Từ ban công bạn thấy gì?", "What can you see from the balcony?"), ["A quiet park", "A busy street", "The sea"], 0, { text: T_FLAT }),
  mc("r22", L("Câu lạc bộ âm nhạc sắp làm gì?", "What is the music club going to do?"), ["Go camping", "Play at the festival", "Take a trip"], 1, { text: T_CLUB }),
  mc("r23", L("Chủ nhật thời tiết thế nào?", "What will Sunday be like?"), ["Sunny and warm", "Cloudy with showers", "Cold and windy"], 0, { text: T_FCST }),
  mc("r24", L("Đúng hay sai: Tom là bạn nam cao nhất lớp.", "True or false: Tom is the tallest boy in his class."), TF, 0, { text: T_TOM }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số từ tối thiểu mong đợi. */
const writing = [
  { id: "w1", min: 40, kw: ["went", "last", "was", "we", "took", "bought", "stayed", "visited", "yesterday"], prompt: L("Viết 5–7 câu kể về một chuyến đi hoặc kỳ nghỉ gần đây của bạn: đi đâu, với ai, làm gì và bạn cảm thấy thế nào.", "Write 5–7 sentences about a recent trip or holiday: where you went, who with, what you did and how you felt.") },
  { id: "w2", min: 40, kw: ["is", "tall", "friendly", "than", "most", "best", "she", "he", "clever"], prompt: L("Viết 5–7 câu tả một người bạn hoặc người thân và so sánh người ấy với một người khác.", "Write 5–7 sentences describing a friend or relative and compare this person with someone else.") },
  { id: "w3", min: 40, kw: ["going", "will", "if", "plan", "weekend", "next", "rain", "tomorrow"], prompt: L("Viết 5–7 câu về kế hoạch cuối tuần của bạn. Nói bạn sẽ làm gì nếu trời mưa.", "Write 5–7 sentences about your plans for the weekend. Say what you will do if it rains.") },
];
const speaking = [
  { id: "s1", min: 25, kw: ["went", "was", "we", "last", "took", "bought", "had", "visited"], prompt: L("Nói 4–5 câu về chuyến đi hoặc kỳ nghỉ gần nhất của bạn.", "Say 4–5 sentences about your last trip or holiday.") },
  { id: "s2", min: 25, kw: ["want", "be", "job", "have", "never", "ever", "because", "experience"], prompt: L("Nói về công việc bạn muốn làm sau này và vì sao. Bạn đã có trải nghiệm nào liên quan chưa?", "Talk about the job you want in the future and why. Have you had any related experience?") },
  { id: "s3", min: 25, kw: ["going", "will", "plan", "weekend", "if", "next", "tomorrow", "friends"], prompt: L("Nói về kế hoạch của bạn cho cuối tuần tới và cho kỳ nghỉ sắp tới.", "Talk about your plans for next weekend and for your next holiday.") },
];

module.exports = { lang: "en", level: "A2", minutes: 45, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
