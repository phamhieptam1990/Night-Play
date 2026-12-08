"use strict";
/* ĐỀ THI CUỐI CẤP Tiếng Anh A1. Đáp án KHÔNG bao giờ gửi cho trình duyệt (xem server/ng-exam-core.js strip()).
   LƯU Ý: đề CÔNG KHAI trong repo, chỉ không được phục vụ tĩnh (nằm ngoài landing/). Khi có nhiều người thi sẽ chuyển sang ngân hàng lớn qua
   biến môi trường NG_EXAM_BANK_URL; đã hỗ trợ sẵn NG_EXAM_BANK_JSON (chuỗi JSON {"en-a1": {...cùng hình dạng module.exports dưới đây}}) dùng thay tệp này.
   Ngân hàng: nghe 24 + đọc 24 câu tự chấm (mỗi lượt lấy mẫu 10 + 10), viết 3 đề (lấy 2), nói 3 đề (lấy 2), chấm bằng LLM theo thang CEFR A1.
   Từ vựng/ngữ pháp lấy từ 10 chương scripts/ngoaingu/course/src/en/a1 (chào hỏi, gia đình, số, đồ ăn, nhà cửa, thì hiện tại đơn, giờ giấc...). */
const L = (vi, en) => ({ vi, en });
const mc = (id, q, choices, a, extra) => ({ id, q, choices, a, ...extra });
const TF = ["True", "False"];
const QL = L("Nghe rồi chọn đáp án đúng.", "Listen and choose the correct answer.");

const listening = [
  mc("l01", QL, ["Her name is Lan.", "Her name is Linh.", "His name is Nam."], 0, { tts: "Hello! I'm Lan. Nice to meet you." }),
  mc("l02", L("Người nói bao nhiêu tuổi?", "How old is the speaker?"), ["Nine", "Ten", "Twelve"], 1, { tts: "I'm ten years old and my sister is twelve." }),
  mc("l03", L("Người nói thích ăn gì?", "What does the speaker like?"), ["Rice", "Noodles", "Bread"], 1, { tts: "I like noodles. I don't like bread." }),
  mc("l04", L("Mấy giờ lớp học bắt đầu?", "What time does the class start?"), ["7:30", "8:00", "8:30"], 1, { tts: "The class starts at eight o'clock." }),
  mc("l05", L("Cô ấy sống ở đâu?", "Where does she live?"), ["In a house", "In a flat", "In a village"], 1, { tts: "My friend Mai lives in a small flat in Hanoi." }),
  mc("l06", L("Bố của người nói làm nghề gì?", "What is the speaker's father?"), ["A teacher", "A doctor", "A driver"], 2, { tts: "My father is a driver. My mother is a teacher." }),
  mc("l07", L("Cái cặp ở đâu?", "Where is the bag?"), ["On the chair", "Under the table", "On the bed"], 1, { tts: "Your bag is under the table, not on the chair." }),
  mc("l08", L("Chủ nhật Tom làm gì?", "What does Tom do on Sunday?"), ["Plays football", "Watches TV", "Goes shopping"], 0, { tts: "On Sunday, Tom plays football with his friends." }),
  mc("l09", L("Chiếc áo giá bao nhiêu?", "How much is the T-shirt?"), ["Five dollars", "Fifteen dollars", "Fifty dollars"], 1, { tts: "How much is this T-shirt? It's fifteen dollars." }),
  mc("l10", L("Hôm nay thời tiết thế nào?", "What is the weather today?"), ["Sunny", "Rainy", "Cold"], 1, { tts: "It's rainy today, so take your umbrella." }),
  mc("l11", L("Người nói muốn uống gì?", "What does the speaker want to drink?"), ["Tea", "Coffee", "Water"], 0, { tts: "Can I have a cup of tea, please? No coffee for me." }),
  mc("l12", L("Bạn ấy có bao nhiêu anh em trai?", "How many brothers does the speaker have?"), ["One", "Two", "Three"], 1, { tts: "I have two brothers and no sisters." }),
  mc("l13", L("Bạn ấy thức dậy lúc mấy giờ?", "What time does he get up?"), ["6:00", "6:30", "7:00"], 1, { tts: "He gets up at half past six every day." }),
  mc("l14", L("Họ đi đâu?", "Where are they going?"), ["To the market", "To the park", "To school"], 2, { tts: "We are going to school now. The bus is here." }),
  mc("l15", L("Con mèo ở đâu?", "Where is the cat?"), ["On the sofa", "In the box", "Under the bed"], 1, { tts: "The cat is in the box. It is sleeping." }),
  mc("l16", L("Người nói có mấy cuốn sách?", "How many books does the speaker have?"), ["Three", "Five", "Seven"], 1, { tts: "I have five books in my bag." }),
  mc("l17", L("Sinh nhật của Mai là ngày nào?", "When is Mai's birthday?"), ["In May", "In March", "In June"], 0, { tts: "Mai's birthday is in May. She will be eleven." }),
  mc("l18", L("Bạn ấy thích môn nào?", "Which subject does he like?"), ["Maths", "Art", "Sport"], 1, { tts: "He likes art. He doesn't like maths." }),
  mc("l19", L("Họ ăn trưa ở đâu?", "Where do they have lunch?"), ["At home", "At school", "At a cafe"], 1, { tts: "We have lunch at school with our friends." }),
  mc("l20", L("Anh ấy mặc gì?", "What is he wearing?"), ["A blue shirt", "A red coat", "A green hat"], 0, { tts: "Look at Tom. He is wearing a blue shirt and black shoes." }),
  mc("l21", L("Siêu thị ở đâu?", "Where is the supermarket?"), ["Next to the bank", "Behind the school", "Opposite the park"], 0, { tts: "The supermarket is next to the bank." }),
  mc("l22", L("Bạn ấy biết làm gì?", "What can she do?"), ["Swim", "Dance", "Sing"], 0, { tts: "She can swim very well, but she can't dance." }),
  mc("l23", L("Bữa tiệc vào thứ mấy?", "What day is the party?"), ["Friday", "Saturday", "Sunday"], 1, { tts: "The party is on Saturday at four o'clock." }),
  mc("l24", L("Gia đình có mấy người?", "How many people are in the family?"), ["Three", "Four", "Five"], 2, { tts: "There are five people in my family: my parents, my brother, my sister and me." }),
];

const T_ANNA = "Hi! My name is Anna. I'm nine. I live in Da Nang with my mum, dad and little brother.";
const T_SHOP = "Green Shop is open from 8 a.m. to 6 p.m. Monday to Saturday. It is closed on Sunday.";
const T_BEN = "Ben has eggs and bread for breakfast. He drinks orange juice. He doesn't like milk.";
const T_ROOM = "This is my room. There is a bed, a desk and a small lamp. There are two posters on the wall.";
const T_NOTE = "Hi Tom, I'm at the library. I will be home at five o'clock. Please wash the dishes. Love, Mum";
const T_SAM = "Sam goes to school by bike. It takes ten minutes. His sister walks because her school is near.";
const T_POOL = "Swimming pool. No running. Children under ten must be with an adult.";
const T_HOA = "My name is Hoa. I like English and maths, but music is my favourite subject. We have music on Friday.";

const T_LIB = "The library opens at nine and closes at five. You can borrow three books for two weeks. Please be quiet.";
const T_MAI = "Mai gets up at six. She has breakfast and goes to school by bus. After school she does her homework and plays with her dog.";
const T_FOOD = "Welcome to Sun Cafe. Tea is two dollars. Coffee is three dollars. A sandwich is four dollars. We don't sell pizza.";
const T_WEATH = "It is winter in Hanoi. It is cold and cloudy. In the south it is hot and sunny, so my cousins wear T-shirts all year.";

const reading = [
  mc("r01", L("Tên cô bé là gì?", "What is the girl's name?"), ["Anna", "Amy", "Ann"], 0, { text: T_ANNA }),
  mc("r02", L("Đúng hay sai: Anna sống một mình.", "True or false: Anna lives alone."), TF, 1, { text: T_ANNA }),
  mc("r03", L("Cửa hàng mở cửa lúc mấy giờ?", "When does the shop open?"), ["7 a.m.", "8 a.m.", "9 a.m."], 1, { text: T_SHOP }),
  mc("r04", L("Đúng hay sai: Cửa hàng mở cửa Chủ nhật.", "True or false: The shop is open on Sunday."), TF, 1, { text: T_SHOP }),
  mc("r05", L("Ben ăn sáng với gì?", "What does Ben have for breakfast?"), ["Eggs and bread", "Rice and fish", "Cereal and milk"], 0, { text: T_BEN }),
  mc("r06", L("Đúng hay sai: Ben thích sữa.", "True or false: Ben likes milk."), TF, 1, { text: T_BEN }),
  mc("r07", L("Phòng có gì?", "What is in the room?"), ["A bed and a desk", "A sofa and a TV", "A bed and a sofa"], 0, { text: T_ROOM }),
  mc("r08", L("Có bao nhiêu tấm áp phích?", "How many posters are there?"), ["One", "Two", "Three"], 1, { text: T_ROOM }),
  mc("r09", L("Ghi chú này viết cho ai?", "Who is the note for?"), ["Mum", "Tom", "The teacher"], 1, { text: T_NOTE }),
  mc("r10", L("Mẹ muốn Tom làm gì?", "What does Mum want Tom to do?"), ["Cook dinner", "Wash the dishes", "Go to the library"], 1, { text: T_NOTE }),
  mc("r11", L("Sam đến trường bằng gì?", "How does Sam go to school?"), ["By bus", "By bike", "On foot"], 1, { text: T_SAM }),
  mc("r12", L("Đúng hay sai: Chị của Sam đi bộ đến trường.", "True or false: Sam's sister walks to school."), TF, 0, { text: T_SAM }),
  mc("r13", L("Biển báo này nói gì?", "What does this sign say?"), ["You can run here", "Do not run here", "Run to the exit"], 1, { text: T_POOL }),
  mc("r14", L("Ai phải đi cùng người lớn?", "Who must be with an adult?"), ["Children under ten", "Children over ten", "Everyone"], 0, { text: T_POOL }),
  mc("r15", L("Hoa thích môn nào nhất?", "What is Hoa's favourite subject?"), ["Maths", "English", "Music"], 2, { text: T_HOA }),
  mc("r16", L("Đúng hay sai: Hoa học nhạc vào thứ Sáu.", "True or false: Hoa has music on Friday."), TF, 0, { text: T_HOA }),
  mc("r17", L("Thư viện đóng cửa lúc mấy giờ?", "When does the library close?"), ["4 o'clock", "5 o'clock", "9 o'clock"], 1, { text: T_LIB }),
  mc("r18", L("Đúng hay sai: Bạn có thể mượn năm cuốn sách.", "True or false: You can borrow five books."), TF, 1, { text: T_LIB }),
  mc("r19", L("Mai đến trường bằng gì?", "How does Mai go to school?"), ["By bus", "By bike", "On foot"], 0, { text: T_MAI }),
  mc("r20", L("Sau giờ học Mai làm gì?", "What does Mai do after school?"), ["Watches TV", "Does homework", "Goes shopping"], 1, { text: T_MAI }),
  mc("r21", L("Một ly cà phê giá bao nhiêu?", "How much is a coffee?"), ["Two dollars", "Three dollars", "Four dollars"], 1, { text: T_FOOD }),
  mc("r22", L("Đúng hay sai: Quán bán pizza.", "True or false: The cafe sells pizza."), TF, 1, { text: T_FOOD }),
  mc("r23", L("Mùa đông ở Hà Nội thế nào?", "What is winter in Hanoi like?"), ["Hot and sunny", "Cold and cloudy", "Warm and rainy"], 1, { text: T_WEATH }),
  mc("r24", L("Đúng hay sai: Ở miền Nam trời nóng.", "True or false: It is hot in the south."), TF, 0, { text: T_WEATH }),
];

/* Đề viết/nói (chấm LLM). kw: từ gợi ý để chấm dự phòng khi LLM không dùng được; min: số từ tối thiểu mong đợi. */
const writing = [
  { id: "w1", min: 25, kw: ["my", "name", "i", "am", "live", "like", "have"], prompt: L("Viết 3–5 câu giới thiệu về bản thân: tên, tuổi, nơi sống, điều bạn thích.", "Write 3–5 sentences about yourself: your name, age, where you live and something you like.") },
  { id: "w2", min: 25, kw: ["family", "mother", "father", "mum", "dad", "brother", "sister", "is", "has"], prompt: L("Viết 3–5 câu về gia đình hoặc một người bạn của bạn.", "Write 3–5 sentences about your family or a friend.") },
  { id: "w3", min: 25, kw: ["day", "morning", "get", "go", "school", "eat", "at", "every"], prompt: L("Viết 3–5 câu về một ngày bình thường của bạn.", "Write 3–5 sentences about a normal day in your life.") },
];
const speaking = [
  { id: "s1", min: 15, kw: ["my", "name", "i", "am", "like", "live"], prompt: L("Nói 3–4 câu để tự giới thiệu: tên, tuổi, bạn thích gì.", "Say 3–4 sentences to introduce yourself: name, age and what you like.") },
  { id: "s2", min: 15, kw: ["breakfast", "lunch", "eat", "like", "rice", "drink", "food", "have"], prompt: L("Nói về món bạn thích ăn hoặc uống và vì sao.", "Say what food or drink you like and why.") },
  { id: "s3", min: 15, kw: ["home", "room", "house", "there", "is", "have", "my"], prompt: L("Nói về căn phòng hoặc ngôi nhà của bạn.", "Say something about your room or your home.") },
];

module.exports = { lang: "en", level: "A1", minutes: 45, take: { listening: 10, reading: 10, writing: 2, speaking: 2 }, bank: { listening, reading }, writing, speaking };
