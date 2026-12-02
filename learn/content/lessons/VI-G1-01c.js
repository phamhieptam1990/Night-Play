/* Bài học · Tiếng Việt lớp 1 · Vần đơn giản: an, am, on, ơn. Soạn tay theo yêu cầu cần đạt GDPT 2018 (không chép SGK); linh vật đọc to, chữ to, ít chữ. */
window.LearnLessons.reg({
 "id": "VI-G1-01c",
 "grade": 1,
 "subj": "tviet",
 "title": "Vần đơn giản: an, am, on, ơn",
 "screens": [
  {"k":"say","t":"Vần là phần cuối của tiếng. a ghép với n thành vần an. Chạm vào vần để nghe!","chips":[["an","an"],["am","am"],["on","on"],["ơn","ơn"]]},
  {"k":"say","t":"Đờ ghép với vần an, đọc là đan. Thêm dấu huyền, đọc là đàn.","art":"đ + an = đan\nđan → đàn"},
  {"k":"say","t":"Cờ ghép với vần am, đọc là cam. Cờ ghép với vần on, đọc là con.","art":"c + am = cam\nc + on = con"},
  {"k":"choose","t":"Hình này đọc là gì?","opts":["đàn","đan","đơn"],"ok":0,"yes":"Đúng rồi! Cây đàn có vần an.","no":"Có vần an: đờ, an, đan, thêm dấu huyền.","art":"🎸"},
  {"k":"choose","t":"Hình này đọc là gì?","opts":["cam","cơm","ca"],"ok":0,"yes":"Giỏi quá! Quả cam có vần am.","no":"Có vần am: cờ, am, cam.","art":"🍊"},
  {
   "k": "game",
   "t": "Nghe rồi chạm tiếng có vần đúng nhé!",
   "done": "Giỏi quá! Em nhận ra vần rồi!",
   "rounds": [
    {
     "say": "Tiếng nào có vần an?",
     "opts": [
      "đàn",
      "cam",
      "con"
     ],
     "ok": 0
    },
    {
     "say": "Tiếng nào có vần am?",
     "opts": [
      "cam",
      "đàn",
      "con"
     ],
     "ok": 0
    },
    {
     "say": "Tiếng nào có vần on?",
     "opts": [
      "con",
      "cam",
      "đàn"
     ],
     "ok": 0
    }
   ]
  },
  {"k":"choose","t":"Cơn mưa! Chữ nào đọc là cơn?","opts":["cơn","con","can"],"ok":0,"yes":"Đúng rồi! Vần ơn: cơn.","no":"Vần ơn có chữ ơ rồi đến n.","art":"🌧️"},
  {"k":"sum","t":"Em nhớ nhé!","pts":["Vần là phần cuối của tiếng","an, am, on, ơn là các vần em học hôm nay","Âm đầu ghép vần thành tiếng: c + am = cam"]}
 ],
 "tryit": [
  {"q":"Tiếng nào có vần am?","opts":["cam","đàn","cơn"],"ok":0,"hint":"Vần am có a rồi đến m.","yes":"Giỏi quá! Cam có vần am.","art":"🍊"},
  {"q":"Cờ ghép vần on thành tiếng gì?","opts":["con","cơn","can"],"ok":0,"hint":"Đọc chậm: cờ, on, con.","yes":"Đúng rồi! Cờ với on thành con.","art":"c + on = ❓"},
  {"q":"Tiếng nào có vần an?","opts":["đàn","cam","cơn"],"ok":0,"hint":"Vần an có a rồi đến n.","yes":"Hay quá! Đàn có vần an.","art":"🎸"}
 ]
});
