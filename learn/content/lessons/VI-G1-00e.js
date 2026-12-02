/* Bài LÀM QUEN lớp 1 · Các bạn chữ m, n, t, l (gặp bạn, tô theo, bắn bóng, nghe và chạm). Soạn tay, đặt trước bài 01 vì bài sau dùng m, n, t, l. */
window.LearnLessons.reg({
 "id": "VI-G1-00e",
 "grade": 1,
 "subj": "tviet",
 "title": "Làm quen các bạn chữ: m, n, t, l",
 "screens": [
  {"k":"say","t":"Xin chào! Cùng gặp thêm các bạn chữ nhé! Chạm vào chữ để nghe.","chips":[["m","mờ"],["n","nờ"],["t","tờ"],["l","lờ"]]},
  {"k":"meet","sym": "m","t":"Gặp bạn m nè! Bạn m có hai cái cổng cong, như hai ngọn núi. Chạm vào bạn để chào nhé!"},
  {"k":"trace","sym": "m","t":"Tô theo bạn m nhé! Dùng ngón tay vẽ."},
  {"k":"meet","sym": "n","t":"Gặp bạn n nè! Bạn n có một cái cổng cong, như cây cầu. Chạm vào bạn để chào nhé!"},
  {"k":"trace","sym": "n","t":"Tô theo bạn n nhé! Dùng ngón tay vẽ."},
  {
   "k": "game",
   "t": "Nghe tên rồi chạm vào đúng bạn nhé!",
   "done": "Giỏi quá! Em nhận ra các bạn rồi!",
   "rounds": [
    {
     "say": "Bạn mờ đâu nào?",
     "opts": [
      "m",
      "n",
      "a"
     ],
     "ok": 0
    },
    {
     "say": "Bạn nờ đâu nào?",
     "opts": [
      "n",
      "m",
      "o"
     ],
     "ok": 0
    },
    {
     "say": "Bạn mờ đâu nào?",
     "opts": [
      "m",
      "a",
      "n"
     ],
     "ok": 0
    }
   ]
  },
  {"k":"meet","sym": "t","t":"Gặp bạn t nè! Bạn t như cái búa, có thanh ngang ở trên. Chạm vào bạn để chào nhé!"},
  {"k":"trace","sym": "t","t":"Tô theo bạn t nhé! Dùng ngón tay vẽ."},
  {"k":"meet","sym": "l","t":"Gặp bạn l nè! Bạn l là cây gậy thẳng đứng, như cái thước. Chạm vào bạn để chào nhé!"},
  {"k":"trace","sym": "l","t":"Tô theo bạn l nhé! Dùng ngón tay vẽ."},
  {
   "k": "game",
   "t": "Nghe tên rồi chạm vào đúng bạn nhé!",
   "done": "Giỏi quá! Em nhận ra các bạn rồi!",
   "rounds": [
    {
     "say": "Bạn tờ đâu nào?",
     "opts": [
      "t",
      "l",
      "c"
     ],
     "ok": 0
    },
    {
     "say": "Bạn lờ đâu nào?",
     "opts": [
      "l",
      "t",
      "h"
     ],
     "ok": 0
    },
    {
     "say": "Bạn mờ đâu nào?",
     "opts": [
      "m",
      "n",
      "b"
     ],
     "ok": 0
    },
    {
     "say": "Bạn nờ đâu nào?",
     "opts": [
      "n",
      "m",
      "d"
     ],
     "ok": 0
    }
   ]
  },
  {
   "k": "game",
   "t": "Bạn nào cầm đồ vật này? Chạm vào nhé!",
   "done": "Giỏi quá! Em nhớ mặt các bạn rồi!",
   "rounds": [
    {
     "say": "Bạn nào cầm con mèo?",
     "art": "🐱",
     "opts": [
      "m",
      "n",
      "t"
     ],
     "ok": 0
    },
    {
     "say": "Bạn nào cầm cái nơ?",
     "art": "🎀",
     "opts": [
      "n",
      "m",
      "l"
     ],
     "ok": 0
    },
    {
     "say": "Bạn nào cầm con tôm?",
     "art": "🦐",
     "opts": [
      "t",
      "l",
      "b"
     ],
     "ok": 0
    },
    {
     "say": "Bạn nào cầm chiếc lá?",
     "art": "🍃",
     "opts": [
      "l",
      "t",
      "n"
     ],
     "ok": 0
    }
   ]
  },
  {"k":"pop","target":"m","pool":["m","n","t","l","a","o","b","c"],"need":3,"t":"Bắn bóng bay! Chạm vào các bóng có mờ nhé!"},
  {
   "k": "game",
   "t": "Nghe tên rồi chạm vào đúng bạn nhé!",
   "done": "Giỏi quá! Em nhận ra các bạn rồi!",
   "rounds": [
    {
     "say": "Bạn tờ đâu nào?",
     "opts": [
      "t",
      "m",
      "đ"
     ],
     "ok": 0
    },
    {
     "say": "Bạn nờ đâu nào?",
     "opts": [
      "n",
      "l",
      "g"
     ],
     "ok": 0
    },
    {
     "say": "Bạn lờ đâu nào?",
     "opts": [
      "l",
      "n",
      "d"
     ],
     "ok": 0
    },
    {
     "say": "Bạn mờ đâu nào?",
     "opts": [
      "m",
      "t",
      "h"
     ],
     "ok": 0
    }
   ]
  },
  {"k":"sum","t":"Em nhớ nhé!","pts":["Bốn bạn mới là m, n, t, l","m có hai cổng cong, n có một cổng cong","Nhớ hình bạn cầm để nhớ chữ"]}
 ],
 "tryit": [
  {"q":"Bạn nào cầm con mèo?","art":"🐱","opts":["m","n","l"],"ok":0,"hint":"Mèo bắt đầu bằng mờ. Bạn m có hai cổng cong.","yes":"Đúng rồi! Mèo bắt đầu bằng m."},
  {"q":"Bạn nào cầm chiếc lá?","art":"🍃","opts":["l","t","m"],"ok":0,"hint":"Lá bắt đầu bằng lờ. Bạn l là cây gậy thẳng.","yes":"Giỏi quá! Lá bắt đầu bằng l."},
  {"q":"Bạn nào cầm cái nơ?","art":"🎀","opts":["n","m","t"],"ok":0,"hint":"Nơ bắt đầu bằng nờ. Bạn n có một cổng cong.","yes":"Hay quá! Nơ bắt đầu bằng n."}
 ]
});
