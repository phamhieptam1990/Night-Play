/* Bài học · Tiếng Việt lớp 1 · Đọc từ hai tiếng có hình. Soạn tay theo yêu cầu cần đạt GDPT 2018 (không chép SGK); linh vật đọc to, chữ to, ít chữ. */
window.LearnLessons.reg({
 "id": "VI-G1-01d",
 "grade": 1,
 "subj": "tviet",
 "title": "Đọc từ hai tiếng có hình",
 "screens": [
  {
   "k": "say",
   "t": "Hai tiếng ghép lại thành một từ. Chạm vào từ để nghe!",
   "chips": [
    [
     "ô tô",
     "ô tô"
    ],
    [
     "con gà",
     "con gà"
    ],
    [
     "con bò",
     "con bò"
    ],
    [
     "bố mẹ",
     "bố mẹ"
    ],
    [
     "đi bộ",
     "đi bộ"
    ]
   ]
  },
  {"k":"say","t":"Đọc từng tiếng: con, gà. Ghép lại là con gà.","art":"con + gà\n= con gà"},
  {
   "k": "game",
   "t": "Nhìn hình rồi chạm từ đúng nhé!",
   "done": "Giỏi quá! Em đọc được từ rồi!",
   "rounds": [
    {
     "say": "Hình này là gì?",
     "opts": [
      "ô tô",
      "con gà",
      "đi bộ"
     ],
     "ok": 0,
     "art": "🚗"
    },
    {
     "say": "Hình này là gì?",
     "opts": [
      "con gà",
      "con bò",
      "ô tô"
     ],
     "ok": 0,
     "art": "🐔"
    },
    {
     "say": "Hình này là gì?",
     "opts": [
      "con bò",
      "con gà",
      "bố mẹ"
     ],
     "ok": 0,
     "art": "🐄"
    }
   ]
  },
  {"k":"say","t":"Bố và mẹ. Đọc chậm: bố, mẹ. Bố mẹ.","art":"👨 + 👩\nbố mẹ"},
  {"k":"choose","t":"Ghép hai tiếng thành từ.","opts":["đi bộ","đi bò","đo bộ"],"ok":0,"yes":"Đúng rồi! Đi bộ.","no":"Đọc chậm: đi, bộ. Đi bộ.","art":"đi + bộ = ❓"},
  {
   "k": "game",
   "t": "Nghe rồi chạm từ đúng nhé!",
   "done": "Giỏi quá! Em nghe và đọc được rồi!",
   "rounds": [
    {
     "say": "Từ nào là bố mẹ?",
     "opts": [
      "bố mẹ",
      "ô tô",
      "đi bộ"
     ],
     "ok": 0
    },
    {
     "say": "Từ nào là con bò?",
     "opts": [
      "con bò",
      "con gà",
      "ô tô"
     ],
     "ok": 0
    },
    {
     "say": "Từ nào là đi bộ?",
     "opts": [
      "đi bộ",
      "con bò",
      "bố mẹ"
     ],
     "ok": 0
    }
   ]
  },
  {"k":"choose","t":"Hình này là từ nào?","opts":["đi bộ","ô tô","con bò"],"ok":0,"yes":"Hay quá! Đi bộ.","no":"Người đang đi bằng chân.","art":"🚶"},
  {"k":"sum","t":"Em nhớ nhé!","pts":["Hai tiếng ghép lại thành một từ","Đọc từng tiếng rồi đọc cả từ","Nhìn hình để đoán từ"]}
 ],
 "tryit": [
  {"q":"Hình này là từ nào?","opts":["ô tô","đi bộ","bố mẹ"],"ok":0,"hint":"Xe chạy trên đường.","yes":"Đúng rồi! Ô tô.","art":"🚗"},
  {"q":"Từ này đọc là gì?","opts":["con gà","con bò","ô tô"],"ok":0,"hint":"Đọc chậm: con, gà.","yes":"Giỏi quá! Con gà.","art":"con + gà"},
  {"q":"Hình này là từ nào?","opts":["bố mẹ","đi bộ","con bò"],"ok":0,"hint":"Là bố và mẹ của em.","yes":"Hay quá! Bố mẹ.","art":"👨👩"}
 ]
});
