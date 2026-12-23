/* Hai trang SEO thêm cho Khám Phá Titanic v2 (vi/en): tour theo vai và phòng thí nghiệm "Tại sao tàu chìm?". Số liệu lấy từ facts.json (qua build-seo.js);
   câu chữ chỉ nói điều có nguồn (biên bản điều tra 1912 của Anh và Mỹ, Encyclopedia Titanica). Mô phỏng là minh hoạ, không phải tính toán kỹ thuật. */
"use strict";
module.exports = {
  slugs: ["tour-theo-vai", "tai-sao-tau-chim"],
  pages: {
    "tour-theo-vai": {
      ic: "tag", facts: ["people-aboard", "lifeboats", "lifeboat-capacity"], places: ["phong-marconi", "dai-chi-huy"],
      vi: { name: "Tour theo vai", title: "Đi tour Titanic theo vai: hành khách ba hạng, thợ đốt than và nhân viên vô tuyến", kind: "Tham quan có người dẫn",
        desc: "Khám Phá Titanic có 5 vai để đi theo: hành khách hạng nhất, hạng nhì, hạng ba, thợ đốt than và nhân viên vô tuyến. Mỗi vai đi 8 đến 9 điểm trong cảnh 3D, có lời kể và nguồn.",
        lead: "Cùng một con tàu nhưng đêm 14 rạng 15/4/1912 trôi qua rất khác nhau tuỳ bạn ở đâu và làm gì: chọn một vai và đi theo.",
        paras: ["Trong tab Tham quan có mục Chọn một vai. Có 5 vai: hành khách hạng nhất, hạng nhì, hạng ba, thợ đốt than và nhân viên vô tuyến. Mỗi vai là một lộ trình 8 đến 9 điểm trong cảnh 3D; bạn đi từng điểm, nghe lời kể và đọc một thẻ ngắn có ghi độ chắc chắn và nguồn.",
          "Đây là các nhân vật đại diện cho từng nhóm người trên tàu, dựng theo tư liệu về đời sống và công việc trên tàu, chủ yếu từ biên bản điều tra 1912 của Anh và Mỹ và Encyclopedia Titanica. Chúng tôi không đặt tên hay bịa lời thoại cho người thật. Vai mở tuần tự: xong vai này thì mở vai kế, và sau mỗi vai có vài câu đố ngắn.",
          "Cảnh 3D là tái hiện minh hoạ, không phải bản quét hay ảnh gốc. Chế độ Đêm định mệnh cũng có một khối nhìn qua mắt hành khách. Cảnh không dựng hình ảnh đau thương; đây là nơi tưởng niệm hơn 1.500 người đã mất."] },
      en: { name: "Tour by role", title: "A Titanic tour by role: three classes of passenger, a stoker and the wireless operator", kind: "Guided tour",
        desc: "Explore Titanic has five roles to follow: first-, second- and third-class passenger, stoker and wireless operator. Each role visits 8 to 9 stops in the 3D scene with narration and sources.",
        lead: "The same ship, but the night of 14-15 April 1912 looked very different depending on where you were and what you did: pick a role and follow it.",
        paras: ["The Tour tab has a Choose a role entry. There are five roles: first-class passenger, second-class passenger, third-class passenger, stoker and wireless operator. Each role is a route of 8 to 9 stops in the 3D scene; you visit each stop, hear the narration and read a short card with a certainty label and sources.",
          "These are representative characters for each group aboard, built from records of life and work on the ship, mainly the 1912 British and American inquiries and Encyclopedia Titanica. We do not name real people or invent lines for them. Roles unlock in order: finish one to open the next, and each role ends with a few short quiz questions.",
          "The 3D scene is an illustrative reconstruction, not a scan or an original photograph. The Night of the sinking mode also has a passenger's-eye view. The scene shows no distressing imagery; it is a place of remembrance for the more than 1,500 people who died."] },
    },
    "tai-sao-tau-chim": {
      ic: "clock", facts: ["compartments", "speed-collision", "lifeboats", "lifeboat-capacity", "people-aboard"], places: ["boong-thuyen"],
      vi: { name: "Tại sao tàu chìm?", title: "Tại sao Titanic chìm? Phòng thí nghiệm: số khoang thủng, tốc độ, cách va và số xuồng", kind: "Phòng thí nghiệm",
        desc: "Thử thay số khoang bị thủng, tốc độ, cách va chạm và số xuồng trong mô phỏng của Khám Phá Titanic. Mô phỏng minh hoạ khớp các mốc lịch sử: 5 khoang thủng thì tàu chìm sau khoảng 2 giờ 40 phút.",
        lead: "Một con tàu thiết kế để nổi khi vài khoang ngập, nhưng đêm đó có tới 5 khoang bị thủng. Tự thử các biến số để thấy điều gì quyết định.",
        paras: ["Titanic có 16 khoang kín nước, chia bởi 15 vách ngăn; theo thiết kế, tàu vẫn nổi khi bốn khoang đầu ngập. Theo biên bản điều tra 1912, đêm đó va sượt vào tảng băng làm thủng một loạt khoang phía mũi, tàu ngập quá giới hạn đó và chìm lúc khoảng 02:20, khoảng 2 giờ 40 phút sau va chạm lúc khoảng 23:40.",
          "Trong mục Máy móc và thí nghiệm, phòng thí nghiệm cho bạn đổi số khoang thủng, tốc độ, cách va (sượt hay thẳng) và số xuồng, rồi chạy mô phỏng. Mô hình rất đơn giản và chỉ minh hoạ xu hướng: nó khớp các mốc lịch sử đã biết (5 khoang thủng thì chìm sau khoảng 2 giờ 40 phút; 4 khoang thì nổi; va thẳng thì chỉ làm hỏng ít khoang nên nổi), không phải tính toán kỹ thuật.",
          "Phần xuồng thì số liệu rõ hơn: có 20 xuồng với sức chứa danh nghĩa 1.178 người, trong khi trên tàu có khoảng 2.224 người. Thử chọn đủ xuồng cho mọi người để thấy khác biệt, và nhớ rằng đêm thật còn nhiều yếu tố mà mô phỏng không có."] },
      en: { name: "Why did she sink?", title: "Why did the Titanic sink? A lab: flooded compartments, speed, impact and lifeboats", kind: "Lab",
        desc: "Change the number of flooded compartments, speed, type of impact and lifeboats in the Explore Titanic simulation. The illustrative model matches the historical marks: five flooded compartments sink her in about 2 hours 40 minutes.",
        lead: "A ship designed to float with a few compartments flooded, yet five were opened that night. Try the variables yourself to see what mattered.",
        paras: ["Titanic had 16 watertight compartments divided by 15 bulkheads; by design she stayed afloat with the first four flooded. According to the 1912 inquiries, a glancing blow on the iceberg opened a run of compartments forward, she flooded beyond that limit and sank at about 02:20, roughly 2 hours 40 minutes after the collision at about 23:40.",
          "In Machines and experiments, the lab lets you change the number of flooded compartments, the speed, the kind of impact (glancing or head-on) and the number of lifeboats, then run the simulation. The model is deliberately simple and only illustrates trends: it matches the known historical marks (five compartments sink her after about 2 hours 40 minutes; four stay afloat; a head-on hit damages fewer compartments so she floats), and it is not engineering analysis.",
          "The lifeboat figures are clearer: 20 boats with a nominal capacity of 1,178 people, while about 2,224 people were aboard. Try giving everyone a seat to see the difference, and remember the real night had many factors the simulation leaves out."] },
    },
  },
};
