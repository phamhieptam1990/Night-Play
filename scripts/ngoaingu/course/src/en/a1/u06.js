/* Chương 6: Địa điểm và chỉ đường */
const { L, mc, fill, order, listen, unit } = require("./h");
const RB = [
  { k: "phrases", vi: "Dùng các mẫu hỏi và chỉ đường", en: "Uses the direction phrases" },
  { k: "sentences", vi: "Nói/viết thành câu đầy đủ", en: "Complete sentences" },
  { k: "fluency", vi: "Rõ ràng, đúng thứ tự các bước", en: "Clear, steps in the right order" },
];
module.exports = unit(6, {
  title: L("Địa điểm và chỉ đường", "Places and directions"),
  cando: {
    vi: ["Nói tên các nơi trong thành phố", "Hỏi một nơi ở đâu", "Chỉ đường đơn giản: rẽ trái, rẽ phải, đi thẳng"],
    en: ["I can name places in a town", "I can ask where a place is", "I can give simple directions: turn left, turn right, go straight"],
  },
  vocab: {
    title: L("Từ vựng: nơi chốn", "Vocabulary: places"),
    words: [
      { t: "street", vi: "đường phố", ipa: "strit", ex: "The shop is on this street.", exVi: "Cửa hàng ở trên con đường này." },
      { t: "corner", vi: "góc đường", ipa: "ˈkɔrnər", ex: "Turn left at the corner.", exVi: "Rẽ trái ở góc đường." },
      { t: "bank", vi: "ngân hàng", ipa: "bæŋk", ex: "The bank opens at eight.", exVi: "Ngân hàng mở cửa lúc tám giờ." },
      { t: "library", vi: "thư viện", ipa: "ˈlaɪˌbrɛri", ex: "I read books at the library.", exVi: "Mình đọc sách ở thư viện." },
      { t: "market", vi: "chợ", ipa: "ˈmɑrkɪt", ex: "We buy fruit at the market.", exVi: "Chúng mình mua trái cây ở chợ." },
      { t: "station", vi: "nhà ga, trạm", ipa: "ˈsteɪʃən", ex: "The station is near here.", exVi: "Nhà ga ở gần đây." },
      { t: "left", vi: "bên trái", ipa: "lɛft", ex: "Turn left.", exVi: "Rẽ trái." },
      { t: "right", vi: "bên phải", ipa: "raɪt", ex: "The park is on the right.", exVi: "Công viên ở bên phải." },
      { t: "straight", vi: "thẳng", ipa: "streɪt", ex: "Go straight for two blocks.", exVi: "Đi thẳng hai dãy nhà." },
      { t: "near", vi: "gần", ipa: "nɪr", ex: "My house is near the school.", exVi: "Nhà mình gần trường." },
      { t: "far", vi: "xa", ipa: "fɑr", ex: "The airport is far.", exVi: "Sân bay ở xa." },
      { t: "map", vi: "bản đồ", ipa: "mæp", ex: "Look at the map.", exVi: "Hãy nhìn bản đồ." },
    ],
  },
  grammar: {
    title: L("Ngữ pháp: Where is...? và chỉ đường", "Grammar: Where is...? and directions"),
    body: {
      point: L("Hỏi vị trí và dùng câu mệnh lệnh để chỉ đường", "Asking where things are and using commands to give directions"),
      rule: L(
        "Hỏi: \"Where is the bank?\" (số nhiều: \"Where are the shops?\"). Trả lời bằng giới từ: " +
        "next to (bên cạnh), in front of (phía trước), behind (phía sau), between (ở giữa), on the corner (ở góc). Chỉ đường dùng câu mệnh lệnh, không cần chủ ngữ: Turn left. " +
        "Go straight. Cross the street. Cuối cùng: \"It's on your right.\"",
        "Ask: \"Where is the bank?\" (plural: \"Where are the shops?\"). Answer with prepositions: next to, in front of, behind, between, on the corner. " +
        "Directions use commands with no subject: Turn left. Go straight. Cross the street. Finish with \"It's on your right.\""
      ),
      examples: [
        { t: "Where is the library?", vi: "Thư viện ở đâu?" },
        { t: "It's next to the bank.", vi: "Nó ở cạnh ngân hàng." },
        { t: "Go straight and turn left.", vi: "Đi thẳng rồi rẽ trái." },
        { t: "The station is behind the market.", vi: "Nhà ga ở phía sau chợ." },
        { t: "Excuse me, is it far?", vi: "Xin lỗi, chỗ đó có xa không?" },
        { t: "No, it's near. It's on your right.", vi: "Không, gần thôi. Nó ở bên phải bạn." },
      ],
      quiz: [
        fill("___ is the market?", "Where"),
        mc(["Chọn câu chỉ đường đúng.", "Choose the correct direction."], ["You turn left.", "Turn left.", "Turning left."], 1),
        mc(["\"Next to\" nghĩa là gì?", "What does \"next to\" mean?"], ["Bên cạnh", "Phía sau", "Xa"], 0),
        order(["The", "bank", "is", "next", "to", "the", "library."]),
      ],
    },
  },
  listen: {
    title: L("Nghe: hỏi đường đến nhà ga", "Listening: asking the way to the station"),
    body: {
      dialog: [
        { who: "A", t: "Excuse me, where is the station?", vi: "Xin lỗi, nhà ga ở đâu ạ?" },
        { who: "B", t: "Go straight on this street.", vi: "Bạn đi thẳng đường này." },
        { who: "A", t: "OK. Then what?", vi: "Vâng. Rồi sao nữa ạ?" },
        { who: "B", t: "Turn right at the bank.", vi: "Đến ngân hàng thì rẽ phải." },
        { who: "A", t: "Is it far?", vi: "Có xa không ạ?" },
        { who: "B", t: "No, it's near. It's next to the market.", vi: "Không, gần thôi. Nó ở cạnh chợ." },
        { who: "A", t: "Thank you so much!", vi: "Cảm ơn bạn nhiều!" },
        { who: "B", t: "You're welcome. Have a nice day!", vi: "Không có gì. Chúc bạn một ngày vui vẻ!" },
      ],
      quiz: [
        mc(["Người hỏi muốn đến đâu?", "Where does A want to go?"], ["The bank", "The station", "The library"], 1),
        mc(["Rẽ phải ở đâu?", "Where do you turn right?"], ["At the bank", "At the market", "At the school"], 0),
        mc(["Nhà ga có xa không?", "Is the station far?"], ["Yes", "No", "It's very far"], 1),
        listen("Turn left at the corner.", ["Turn right at the corner.", "Turn left at the corner.", "Turn left at the bank."], 1),
      ],
    },
  },
  ai: {
    title: L("Nói với giáo viên AI: hỏi đường", "Talk to the AI teacher: ask the way"),
    body: {
      goal: L("Hỏi đường đến một nơi, nhắc lại các bước và cảm ơn.", "Ask the way to a place, repeat the steps and say thanks."),
      mustUse: ["Excuse me", "Where is", "Turn left", "Go straight", "Thank you"],
      opener: { t: "Hi! You look lost. Can I help you?", vi: "Chào bạn! Trông bạn như bị lạc. Mình giúp gì được không?" },
      persona: "ask-way",
      sit: "walk",
      rubric: RB,
    },
  },
  task: {
    title: L("Bài tập: viết chỉ đường", "Task: write directions"),
    body: {
      kind: "write",
      prompt: L("Viết 3 đến 4 câu chỉ đường từ trường bạn đến một nơi gần đó (thư viện, chợ hoặc nhà ga).", "Write 3 to 4 sentences giving directions from your school to a place nearby (library, market or station)."),
      model: { t: "Go straight on this street. Turn left at the corner. The library is next to the bank. It's not far.", vi: "Đi thẳng trên con đường này. Rẽ trái ở góc đường. Thư viện ở cạnh ngân hàng. Không xa đâu." },
      rubric: RB,
    },
  },
  test: [
    mc(["\"Rẽ trái\" tiếng Anh là gì?", "What is \"rẽ trái\" in English?"], ["Turn right", "Turn left", "Go straight"], 1),
    mc(["Nơi để mượn sách là gì?", "Where can you borrow books?"], ["Bank", "Library", "Station"], 1),
    mc(["Trái nghĩa với near là gì?", "What is the opposite of near?"], ["Far", "Left", "Straight"], 0),
    mc(["Muốn hỏi đường lịch sự, bạn mở đầu bằng...", "To ask the way politely, start with..."], ["Hey you!", "Excuse me,", "Goodbye,"], 1),
    fill("Where ___ the shops? (are/is)", "are"),
    fill("Go ___ for two blocks.", "straight"),
    fill("The bank is ___ to the market.", "next"),
    fill("It's on your ___. (opposite of left)", "right"),
    order(["Turn", "left", "at", "the", "corner."]),
    order(["Where", "is", "the", "station?"]),
    listen("The park is behind the school.", ["The park is behind the school.", "The park is near the school.", "The market is behind the school."], 0),
    listen("Go straight and turn right.", ["Go straight and turn left.", "Go straight and turn right.", "Turn right and go straight."], 1),
  ],
});
