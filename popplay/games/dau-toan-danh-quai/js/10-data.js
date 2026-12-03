"use strict";
/* Đấu Toán Đánh Quái — cấu hình game (Q) + chữ vi/en. Nạp sau core.js, trước dict.js. Bảng 10 level hữu hạn nằm ở 20-math.js (LEVELS). */
const Q = {
  id: "dau-toan-danh-quai", icon: "🐿️", tyIcons: ["🍀", "🍄", "🌋", "🐉"], confetti: ["⭐", "💥", "🏅", "✨"],
catalog: [["basic", "linear-gradient(#bff0d4,#7fd3a8)", "🐿️"], ["arcade", "linear-gradient(#2a1458,#7a2cff)", "🕹️"], ["candy", "linear-gradient(#ffd1e8,#b8f0e0)", "🍭"], ["space",
    "linear-gradient(#0c1030,#3a2a8a)", "🪐"]],
  dict: {
    vi: {
      "sk.basic": "Phòng thí nghiệm", "sk.arcade": "Võ Đài Neon", "sk.candy": "Xứ Kẹo Ngọt", "sk.space": "Trạm Vũ Trụ",
      title: "Đấu Toán Đánh Quái", ty: ["Trong 10", "Trong 20", "Trong 100", "Cửu chương"], lv: ["Cấp 1", "Cấp 2", "Cấp 3"],
      how: [
        ["Một phép tính **trong phạm vi 10**, chọn **1 trong 3** đáp án", "Chọn đúng là sóc **đấm trúng quái**", "Chọn sai thì quái **đánh lại nhẹ**, mất 1 tim"],
        ["Cộng trừ **trong phạm vi 20** (có nhớ)", "Đúng **liên tiếp** thì **COMBO** tăng, đòn đánh mạnh hơn", "Quái hết máu là **bị hạ gục**"],
        ["Cộng trừ **trong phạm vi 100**", "Combo càng cao, tia sáng và vòng xung kích càng **hoành tráng**", "Hạ hết quái để được **3 sao**"],
        ["**Bảng cửu chương** nhẹ: nhân, và chia dễ", "Tính nhanh để nối **combo thật dài**", "Còn nhiều tim ở cuối thì được **3 sao**"]
      ],
      hook: "Mình đấu toán đánh quái, bạn thử nhé!", foe: "Quái", ko: "K.O.!", win: "Hạ hết quái!", lose: "Sóc mệt rồi, thử lại nhé",
      evo: "TIẾN HOÁ!", form: "Dạng {n}/5", combo: "COMBO", word: ["", "", "Hay!", "Tuyệt!", "Siêu!", "Thần sầu!"], ouch: "Ối!", miss: "Hết giờ!", 
      "end.h": "Hạ hết quái!", "end.h0": "Sóc mệt rồi!", info: "hạ {k}/{n} quái · combo cao nhất {c}", "info.l": "hạ được {k}/{n} quái", "lvl.max": "Cấp tối thượng"
    },
    en: {
      "sk.basic": "Science lab", "sk.arcade": "Neon Arena", "sk.candy": "Candy Land", "sk.space": "Space Station",
      title: "Math Duel", ty: ["Within 10", "Within 20", "Within 100", "Times tables"], lv: ["Level 1", "Level 2", "Level 3"],
      how: [
        ["A sum **within 10**, pick **1 of 3** answers", "A right pick makes the squirrel **punch the monster**", "A wrong pick lets the monster **hit back gently**, lose 1 heart"],
        ["Add and subtract **within 20** (with carrying)", "Right answers **in a row** raise the **COMBO** and hit harder", "A monster with no health is **knocked out**"],
        ["Add and subtract **within 100**", "The higher the combo, the **bigger** the sparks and shockwaves", "Beat every monster for **3 stars**"],
        ["Gentle **times tables**: multiply, and easy divide", "Be quick to build a **long combo**", "Keep lots of hearts to earn **3 stars**"]
      ],
      hook: "I'm duelling monsters with math, can you?", foe: "Monster", ko: "K.O.!", win: "All monsters beaten!", lose: "The squirrel is tired, try again",
      evo: "EVOLVED!", form: "Form {n}/5", combo: "COMBO", word: ["", "", "Nice!", "Great!", "Super!", "Amazing!"], ouch: "Ouch!", miss: "Time's up!",
      "end.h": "All monsters beaten!", "end.h0": "The squirrel is tired!", info: "beat {k}/{n} monsters · best combo {c}", "info.l": "beat {k}/{n} monsters", "lvl.max": "Ultimate level"
    }
  }
};
