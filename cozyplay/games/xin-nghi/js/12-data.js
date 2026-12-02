/* ===== NỘI DUNG: loại lý do, câu lý do (vi/en), mod, tâm trạng, ngày ===== */
/* mỗi loại: base = độ thuyết phục gốc; proof = 1 nếu giấy tờ hợp loại này; d = các câu [vi, en] */
const CATS = [
  { id: "sick", e: "🤒", vi: "Ốm đau", en: "Sick", base: 50, proof: 1, d: [
    ["Em sốt 39 độ, đứng không vững ạ.", "I have a 39°C fever and can barely stand."],
    ["Em bị ngộ độc thực phẩm sau bữa trưa qua.", "I got food poisoning from yesterday's lunch."],
    ["Lưng em đau, nằm xuống là không dậy nổi ạ.", "My back is out — once I lie down I can't get up."],
    ["Em bị đau họng, nói không ra tiếng ạ.", "My throat is so sore I can't even talk."],
    ["Em đau đầu dữ dội từ sáng, mắt cũng mờ ạ.", "I have a splitting headache and blurry vision."],
    ["Em dị ứng tôm, mặt sưng như cái bánh bao ạ.", "I'm allergic to shrimp and my face looks like a bun."],
    ["Em trật chân cầu thang, bác sĩ bảo nghỉ ạ.", "I twisted my ankle on the stairs, the doctor says rest."]] },
  { id: "family", e: "👨‍👩‍👧", vi: "Gia đình", en: "Family", base: 55, proof: 1, d: [
    ["Nhà em có việc gia đình gấp ạ.", "There's a family emergency at home."],
    ["Con em ốm, em phải đưa đi khám ạ.", "My kid is sick, I have to take them to the doctor."],
    ["Bà ngoại em lên thăm, em phải ra bến xe đón ạ.", "My grandma is visiting, I have to pick her up."],
    ["Mẹ em mới mổ, em phải trông mẹ ạ.", "My mom just had surgery and I have to look after her."],
    ["Em phải đi họp phụ huynh cho em gái ạ.", "I have to attend my little sister's parent meeting."],
    ["Nhà em đổ ống nước, thợ chỉ đến được hôm nay ạ.", "A pipe burst at home and the plumber only comes today."],
    ["Ba em lên viện kiểm tra sức khoẻ định kỳ ạ.", "My dad has a routine check-up at the hospital."]] },
  { id: "trip", e: "✈️", vi: "Đi chơi", en: "Trip", base: 25, proof: 0, d: [
    ["Em đã đặt vé đi biển từ 3 tháng trước rồi ạ.", "I booked a beach trip three months ago."],
    ["Đám cưới bạn thân em, em vắng là hết bạn ạ.", "It's my best friend's wedding — skip it and I lose a friend."],
    ["Em cần ra khỏi thành phố đúng 1 ngày thôi ạ.", "I just need to leave the city for exactly one day."],
    ["Em có vé xem concert mua từ hồi còn rẻ ạ.", "I have concert tickets I bought back when they were cheap."],
    ["Em hẹn đi leo núi ngắm bình minh với cả nhóm ạ.", "I promised the group a sunrise hike on the mountain."],
    ["Em trúng giải đi Đà Lạt, hết hạn hôm nay ạ.", "I won a trip to Da Lat and the voucher expires today."],
    ["Em muốn về quê ăn giỗ, lâu rồi chưa về ạ.", "I want to go home for the family feast, it's been ages."]] },
  { id: "absurd", e: "🛸", vi: "Siêu nhiên", en: "Wild", base: 20, proof: 0, d: [
    ["Em bị người ngoài hành tinh bắt cóc, chưa về kịp ạ.", "I was abducted by aliens and haven't made it back."],
    ["Con mèo ngồi lên laptop, em không nỡ gọi nó dậy.", "My cat is sleeping on my laptop and I can't wake her."],
    ["Sao Thủy nghịch hành, em không dám ra khỏi nhà.", "Mercury is in retrograde and I'm not leaving the house."],
    ["Nhà em có ma, nó giấu mất chìa khoá xe ạ.", "My house is haunted and the ghost hid my keys."],
    ["Thầy bói bảo hôm nay em mà ra đường là gặp hạn ạ.", "A fortune teller says leaving home today means bad luck."],
    ["Em bị lạc vào mê cung ngô, GPS hết pin ạ.", "I got lost in a corn maze and my GPS died."],
    ["Một con ngỗng đứng chặn cửa nhà em từ sáng ạ.", "A goose has been blocking my front door since dawn."]] },
  { id: "personal", e: "💼", vi: "Việc riêng", en: "Errands", base: 35, proof: 1, d: [
    ["Em phải đi gia hạn giấy tờ ở phường ạ.", "I have to renew my paperwork at the ward office."],
    ["Em có lịch khám răng hẹn từ tháng trước ạ.", "I have a dentist appointment from last month."],
    ["Xe em chết giữa đường, em phải đi sửa ạ.", "My bike died on the road and I have to fix it."],
    ["Em phải ra ngân hàng xử lý thẻ bị khoá ạ.", "I have to go to the bank about my blocked card."],
    ["Em có lịch thi lấy bằng lái hôm nay ạ.", "I have my driving test scheduled today."],
    ["Em đi nhận bưu kiện, bưu điện chỉ giao giờ hành chính ạ.", "I have to pick up a parcel — the post office is open office hours only."],
    ["Em phải ký hợp đồng thuê nhà mới, chủ nhà chỉ rảnh hôm nay ạ.", "I must sign a new rental contract, the landlord is only free today."]] },
  { id: "honest", e: "🙏", vi: "Thật thà", en: "Honest", base: 45, proof: 0, d: [
    ["Em kiệt sức, xin nghỉ 1 ngày để nạp lại năng lượng ạ.", "I'm exhausted and need one day to recharge."],
    ["Em xin nghỉ vì thật sự hôm nay chưa muốn đi làm ạ.", "I really don't feel like working today."],
    ["Em cần nghỉ ngơi cho tinh thần ạ, mai em làm bù.", "I need a mental-health day — I'll make it up tomorrow."],
    ["Em thức khuya xem bóng đá nên không dậy nổi ạ.", "I stayed up for the football match and can't function."],
    ["Em làm liên tục 3 tuần rồi, em xin một ngày thở ạ.", "I've worked three weeks straight, please let me breathe a day."],
    ["Em không có lý do gì cao siêu, chỉ muốn ngủ nướng ạ.", "No fancy reason — I just want to sleep in."],
    ["Em buồn vì chuyện riêng, hôm nay em làm không tốt đâu ạ.", "I'm down about personal stuff and I'd work badly today."]] }
];
const MODS = [
  { id: "cry", e: "🥹", vi: "Giọng mếu", en: "Teary", b: 5 },
  { id: "proof", e: "📎", vi: "Kèm giấy tờ", en: "With proof", b: 0 },
  { id: "tea", e: "🧋", vi: "Mời trà sữa", en: "Bubble tea", b: 8 },
  { id: "promise", e: "💪", vi: "Hứa làm bù", en: "Make it up", b: 6 }
];
const MOODS = [
  { e: "😡", vi: "Sếp đang gắt", en: "Boss is grumpy", b: -15 },
  { e: "😐", vi: "Sếp bình thường", en: "Boss is neutral", b: 0 },
  { e: "😄", vi: "Sếp đang vui", en: "Boss is happy", b: 15 }
];
const DAYS = [
  { id: "normal", e: "📅", vi: "Ngày thường", en: "Regular day", b: 0 },
  { id: "deadline", e: "🔥", vi: "Deadline gấp", en: "Urgent deadline", b: -20 },
  { id: "monday", e: "😵", vi: "Thứ Hai uể oải", en: "Monday blues", b: -8 }
];
const HOLI = [[1, 1, "Tết Dương lịch", "New Year"], [30, 4, "30/4", "Reunification Day"], [1, 5, "1/5", "Labour Day"],
  [2, 9, "Quốc khánh", "National Day"], [20, 11, "Ngày Nhà giáo", "Teachers' Day"]];
const TET = { 2026: [2, 17], 2027: [2, 6], 2028: [1, 26] };
const BAD = /(?:^|[^a-zà-ỹ])(đm|dm|vcl|vkl|cc|clgt|đmm|lồn|cặc|địt|đụ|đéo|cmm|fuck|shit)(?:[^a-zà-ỹ]|$)/i;
