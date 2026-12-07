/* Bài tập chọn dạng đúng của động từ theo từng thì (khoá = id trong grammar-en.js): [câu có ___, [đáp án đúng, sai, sai], nghĩa Việt]. Đáp án đúng luôn ở đầu mảng, giao diện tự xáo. */
export const QUIZ = {
  "present-simple": [
    ["She ___ to work by bus every day.", ["goes", "go", "is going"], "Cô ấy đi làm bằng xe buýt mỗi ngày."],
    ["They ___ coffee in the morning.", ["drink", "drinks", "drank"], "Họ uống cà phê vào buổi sáng."],
    ["Water ___ at 100 degrees.", ["boils", "boil", "is boiling"], "Nước sôi ở 100 độ."],
    ["He ___ like spicy food.", ["doesn't", "don't", "isn't"], "Anh ấy không thích đồ cay."],
    ["___ you speak English?", ["Do", "Does", "Are"], "Bạn có nói tiếng Anh không?"],
  ],
  "present-continuous": [
    ["Look! The baby ___.", ["is sleeping", "sleeps", "slept"], "Nhìn kìa! Em bé đang ngủ."],
    ["We ___ dinner right now.", ["are having", "have", "had"], "Bây giờ chúng tôi đang ăn tối."],
    ["I ___ my homework at the moment.", ["am doing", "do", "did"], "Lúc này tôi đang làm bài tập."],
    ["She ___ TV; she is reading a book.", ["isn't watching", "doesn't watch", "didn't watch"], "Cô ấy không xem TV; cô ấy đang đọc sách."],
    ["What ___ you doing?", ["are", "do", "did"], "Bạn đang làm gì thế?"],
  ],
  "past-simple": [
    ["I ___ to the market yesterday.", ["went", "go", "have gone"], "Hôm qua tôi đã đi chợ."],
    ["She ___ a movie last night.", ["watched", "watches", "has watched"], "Tối qua cô ấy đã xem phim."],
    ["Did you ___ the answer?", ["know", "knew", "known"], "Bạn có biết đáp án không?"],
    ["We ___ pizza for dinner last Friday.", ["ate", "eat", "eaten"], "Thứ Sáu tuần trước chúng tôi đã ăn pizza."],
    ["He ___ come to the party last week.", ["didn't", "doesn't", "hasn't"], "Tuần trước anh ấy đã không đến bữa tiệc."],
  ],
  "present-perfect": [
    ["I have never ___ sushi.", ["eaten", "ate", "eat"], "Tôi chưa bao giờ ăn sushi."],
    ["She ___ lived here since 2019.", ["has", "have", "had"], "Cô ấy sống ở đây từ năm 2019."],
    ["___ you finished your homework yet?", ["Have", "Has", "Were"], "Bạn làm xong bài tập chưa?"],
    ["We have ___ this film twice.", ["seen", "saw", "see"], "Chúng tôi đã xem phim này hai lần."],
    ["They ___ just arrived.", ["have", "has", "are"], "Họ vừa mới đến."],
  ],
  "past-continuous": [
    ["I ___ when the phone rang.", ["was cooking", "cooked", "am cooking"], "Tôi đang nấu ăn thì điện thoại reo."],
    ["They ___ football at 5 pm yesterday.", ["were playing", "played", "are playing"], "Hôm qua lúc 5 giờ chiều họ đang chơi bóng đá."],
    ["She ___ the kitchen when I arrived.", ["was cleaning", "cleaned", "cleans"], "Cô ấy đang dọn bếp thì tôi đến."],
    ["It ___ heavily at 8 o'clock last night.", ["was raining", "is raining", "rains"], "Tối qua lúc 8 giờ trời đang mưa to."],
    ["What ___ you doing at 9 last night?", ["were", "did", "are"], "Tối qua lúc 9 giờ bạn đang làm gì?"],
  ],
  "future-will": [
    ["I think it ___ rain tomorrow.", ["will", "is", "did"], "Tôi nghĩ ngày mai trời sẽ mưa."],
    ["Don't worry. I ___ help you.", ["will", "am", "have"], "Đừng lo. Tôi sẽ giúp bạn."],
    ["She ___ probably be late.", ["will", "wills", "is"], "Có lẽ cô ấy sẽ đến muộn."],
    ["I ___ call you tonight, I promise.", ["will", "did", "have"], "Tối nay tôi sẽ gọi bạn, tôi hứa."],
    ["They ___ not come to the party.", ["will", "wills", "are"], "Họ sẽ không đến bữa tiệc."],
  ],
  "be-going-to": [
    ["I ___ visit my grandma this weekend.", ["am going to", "will going to", "going to"], "Cuối tuần này tôi định thăm bà."],
    ["Look at those clouds! It ___ rain.", ["is going to", "will going", "goes to"], "Nhìn mây kìa! Trời sắp mưa."],
    ["We ___ buy a new car next month.", ["are going to", "is going to", "go to"], "Tháng sau chúng tôi định mua xe mới."],
    ["She ___ study abroad next year.", ["is going to", "are going to", "going to"], "Năm sau cô ấy sẽ đi du học."],
    ["___ you going to watch the match?", ["Are", "Is", "Do"], "Bạn có định xem trận đấu không?"],
  ],
};
