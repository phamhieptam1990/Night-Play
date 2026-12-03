"use strict";
/* Đấu Từ Đánh Quái (EN "Word Duel") — cấu hình game (Q) + chữ vi/en. Nạp sau core.js, trước dict.js. Từ vựng ở data/*.js, câu hỏi ở 20-quiz.js. */
const Q = {
  id: "dau-tu-danh-quai", icon: "🦉", tyIcons: ["🖼️", "🔤", "🔁", "💬"], confetti: ["⭐", "💥", "📘", "✨"],
  catalog: [["basic", "linear-gradient(#bfe8ff,#d9f5c8)", "🦉"], ["arcade", "linear-gradient(#2a1458,#7a2cff)",
    "🕹️"], ["candy", "linear-gradient(#ffd1e8,#b8f0e0)", "🍭"], ["cave", "linear-gradient(#2b1608,#7a3a12)", "🐲"]],
  dict: {
    vi: {
      "sk.basic": "Lớp Học Vui", "sk.arcade": "Võ Đài Neon", "sk.candy": "Xứ Kẹo Ngọt", "sk.cave": "Hang Rồng Chữ",
      title: "Đấu Từ Đánh Quái", ty: ["Nhìn hình", "Chữ cái", "Nghĩa & loại", "Điền câu"], lv: ["Cấp 1", "Cấp 2", "Cấp 3"],
      how: [
        ["Nhìn **hình** rồi chọn **từ tiếng Anh** đúng", "Đúng là cú **đánh trúng quái**, đúng liền nhau thì **COMBO**", "Sai thì quái **đánh lại nhẹ**, mất 1 tim"],
        ["**Điền chữ cái thiếu** hoặc **sắp xếp** các chữ cái", "Mỗi lần chọn có **3 đáp án** to", "Hạ hết quái để được **3 sao**"],
        ["Chọn **nghĩa tiếng Việt**, **từ trái nghĩa** hoặc **từ khác loại**", "Combo càng cao, đòn càng **hoành tráng**", "Level cao quái **to và dữ** hơn"],
        ["Chọn **từ đúng** điền vào câu ngắn", "Có cả **số nhiều** và **quá khứ** ở cấp cao", "Lên level để cú **tiến hoá**"]
      ],
      hook: "Học từ tiếng Anh, đánh quái cùng cú mèo!", "end.h": "Xong trận!", info: "hạ {k}/{m} quái", win: "THẮNG!", lose: "Hết tim rồi, thử lại nhé!", "lose.t": "Hết giờ!",
      "q.pic": "Đây là gì?", "q.count": "Có bao nhiêu?", "q.letter": "Điền chữ cái còn thiếu", "q.scramble": "Sắp xếp chữ cái thành từ",
        "q.ve": "Từ tiếng Anh là gì?", "q.ev": "Nghĩa tiếng Việt là gì?",
      "q.odd": "Từ nào khác loại?", "q.opp": "Từ trái nghĩa với", "q.plural": "Số nhiều của từ này?", "q.past": "Chọn dạng quá khứ", "q.sent": "Chọn từ điền vào chỗ trống",
      "ko": "HẠ GỤC!", combo: "COMBO", evo: "TIẾN HOÁ!", "frm": ["Cú Con", "Cú Học Trò", "Cú Giáp Sắt", "Cú Cánh Bay", "Cú Hoàng"], lvl: "Cấp {n}", monsters: "Quái {a}/{b}"
    },
    en: {
      "sk.basic": "Fun Classroom", "sk.arcade": "Neon Arena", "sk.candy": "Candy Land", "sk.cave": "Letter Dragon Cave",
      title: "Word Duel", ty: ["See & pick", "Letters", "Meaning & odd", "Fill the gap"], lv: ["Level 1", "Level 2", "Level 3"],
      how: [
        ["Look at the **picture** and pick the right **English word**", "A right answer **hits the monster**; keep going for a **COMBO**",
          "A wrong one lets the monster **strike back**, lose 1 heart"],
        ["**Fill the missing letter** or **unscramble** the letters", "Every time there are **3 big answers**", "Beat all monsters for **3 stars**"],
        ["Pick the **Vietnamese meaning**, the **opposite** or the **odd one out**", "A higher combo makes a **bigger hit**", "Higher levels bring **bigger, fiercer** monsters"],
        ["Pick the **right word** to fill a short sentence", "Higher levels add **plurals** and **past tense**", "Level up and your owl **evolves**"]
      ],
      hook: "Learn English words and fight monsters with the owl!", "end.h": "Battle over!", info: "{k}/{m} monsters beaten",
        win: "VICTORY!", lose: "Out of hearts, try again!", "lose.t": "Time's up!",
      "q.pic": "What is this?", "q.count": "How many?", "q.letter": "Fill in the missing letter", "q.scramble": "Unscramble the word",
        "q.ve": "What is the English word?", "q.ev": "What does it mean?",
      "q.odd": "Which word is different?", "q.opp": "Opposite of", "q.plural": "What is the plural?", "q.past": "Pick the past form", "q.sent": "Pick the word for the gap",
      "ko": "K.O.!", combo: "COMBO", evo: "EVOLVED!", "frm": ["Owlet", "Scholar Owl", "Armor Owl", "Wing Owl", "Royal Owl"], lvl: "Level {n}", monsters: "Monster {a}/{b}"
    }
  }
};
