/* ===== HỆ SẾP NHIỀU TÍNH CÁCH + BẢNG LEVEL ===== */
/* cat: điểm cộng/trừ theo loại lý do [sick,family,trip,absurd,personal,honest]; mod: chỉnh theo mod; reuse: nhân hình phạt lặp lý do;
   cue: gợi ý bằng lời; kw: từ khoá trong lý do tự viết được sếp thích (+10); never: sếp không bao giờ duyệt */
const BOSSES = {
  easy: { e: "😊", vi: "Sếp Dễ Tính", en: "Easygoing Boss", cat: [8, 10, 8, 6, 8, 14], mod: { tea: 3 }, reuse: .6,
    cue: ["Sếp hay nói “ai cũng có lúc mệt mà”.", "The boss often says “everyone gets tired sometimes”."],
    reply: { ok: [["Ừ ừ, nghỉ đi em, khoẻ rồi quay lại nhé!", "Sure, rest up and come back strong!"], ["Duyệt luôn, sếp thương nhân viên mà.", "Approved — I look after my people."]],
      no: [["Hôm nay thiếu người quá, em ráng giúp sếp nhé.", "We're really short today, help me out, okay?"], ["Tiếc quá, lần này sếp chưa duyệt được.", "Sorry, I can't approve this one."]],
      half: [["Nghỉ nửa ngày nhé, chiều ghé qua chút.", "Half a day — pop in this afternoon."]] } },
  family: { e: "👨‍👦", vi: "Sếp Mê Gia Đình", en: "Family-first Boss", cat: [8, 26, -14, -12, 0, 2], mod: { cry: 8 }, reuse: 1,
    cue: ["Sếp hay khoe ảnh con và nhắc “gia đình là số một”.", "The boss shows off kid photos: “family comes first”."],
    kw: /(con|mẹ|bố|ba|bà|ông|gia đình|họp phụ huynh|kid|mom|dad|family|grand)/i,
    reply: { ok: [["Gia đình là trên hết! Em đi lo đi.", "Family first! Go take care of it."], ["Việc nhà quan trọng, duyệt nhé.", "Home matters most. Approved."]],
      no: [["Chuyện này có phải gia đình đâu em?", "That's not even about family, is it?"], ["Sếp thương gia đình, nhưng lý do này chưa đủ.", "I love family, but this isn't enough."]],
      half: [["Nghỉ buổi sáng lo việc nhà, chiều quay lại nhé.", "Morning for family stuff, back this afternoon."]] } },
  ghost: { e: "👻", vi: "Sếp Tin Chuyện Ma", en: "Superstitious Boss", cat: [-6, 0, -4, 32, -4, -12], mod: { cry: 2 }, reuse: .9,
    cue: ["Sếp treo bùa ở bàn và liếc ra cửa sổ rất lâu.", "The boss hangs a charm on the desk and keeps staring out the window."],
    kw: /(ma|quỷ|hồn|bùa|thầy bói|ngoài hành tinh|alien|ghost|spirit|haunt|fortune|retrograde|sao thủy)/i,
    reply: { ok: [["Trời ơi nhà có ma à?! Về ngay đi em!", "A haunted house?! Go home right now!"], ["Thầy bói nói đúng đó, hôm nay xấu ngày. Duyệt.", "The fortune teller is right, bad day. Approved."]],
      no: [["Ma gì mà ma, em nói chuyện nghiêm túc đi.", "Ghosts? Be serious."], ["Chuyện đó không linh. Sếp từ chối.", "That doesn't spook me. Denied."]],
      half: [["Nửa ngày thôi, chiều sếp xem ngày tốt xấu đã.", "Half a day, I'll check the lucky hours."]] } },
  teahater: { e: "🧋", vi: "Sếp Ghét Trà Sữa", en: "Anti-Bubble-Tea Boss", cat: [8, 4, 0, -4, 6, 10], mod: { tea: -26, cry: -6 }, reuse: 1,
    cue: ["Sếp nhăn mặt mỗi khi ai cầm ly trà sữa đi ngang.", "The boss winces whenever someone walks past with bubble tea."],
    reply: { ok: [["Duyệt, mà đừng đem trà sữa vào phòng sếp!", "Approved — but no bubble tea in my office!"], ["Được. Lý do đàng hoàng, không cần đồ ngọt.", "Fine. Honest reason, no sweet bribes needed."]],
      no: [["Trà sữa không mua được sếp đâu!", "You can't bribe me with bubble tea!"], ["Mùi trà sữa làm sếp mất tập trung. Từ chối.", "The boba smell distracts me. Denied."]],
      half: [["Nửa ngày thôi, và nhớ rửa tay sau ly trà sữa.", "Half a day, and wash your hands after that boba."]] } },
  stingy: { e: "🤑", vi: "Sếp Keo Kiệt", en: "Stingy Boss", cat: [0, 0, -14, -10, 8, -6], mod: { tea: 18, proof: 4 }, reuse: 1,
    cue: ["Sếp tắt đèn hành lang và mê đồ ăn miễn phí.", "The boss turns off hallway lights and loves anything free."],
    reply: { ok: [["Có trà sữa miễn phí hả? Duyệt, duyệt!", "Free bubble tea? Approved, approved!"], ["Nghỉ không lương cũng được, em đi đi.", "Unpaid leave is fine, go ahead."]],
      no: [["Nghỉ là mất tiền công ty đó em biết không?", "Time off costs the company money, you know?"], ["Không. Sếp tiếc từng đồng.", "No. I mourn every penny."]],
      half: [["Nửa ngày, trừ nửa ngày lương nhé.", "Half a day, minus half a day's pay."]] } },
  picky: { e: "🧐", vi: "Sếp Soi", en: "Nitpicky Boss", cat: [10, 6, -16, -24, 10, -10], mod: { proof: 10 }, reuse: 1.4,
    cue: ["Sếp cầm kính lúp lật từng tờ giấy và hỏi “bằng chứng đâu?”.", "The boss flips every page with a magnifier: “where's the proof?”"],
    kw: /(giấy|khám|bệnh viện|phiếu|hợp đồng|lịch hẹn|bác sĩ|doctor|proof|appointment|contract|hospital)/i,
    reply: { ok: [["Giấy tờ đầy đủ, sếp soi không ra lỗi. Duyệt.", "Papers in order, I can't find a flaw. Approved."], ["Hợp lý và có bằng chứng. Duyệt.", "Reasonable and documented. Approved."]],
      no: [["Bằng chứng đâu? Sếp không tin lời nói suông.", "Where's the proof? Words alone don't cut it."], ["Câu này sếp thấy sai sai. Từ chối.", "Something's off with this. Denied."]],
      half: [["Nửa ngày, chiều nộp giấy xác nhận cho sếp.", "Half a day — bring me the confirmation this afternoon."]] } },
  workaholic: { e: "💼", vi: "Sếp Cuồng Việc", en: "Workaholic Boss", cat: [14, -6, -20, -22, -8, -24], mod: { promise: 4 }, reuse: 1.2,
    cue: ["Sếp ngủ ở công ty và hỏi “deadline tuần này xong chưa?”.", "The boss sleeps at the office: “is this week's deadline done yet?”"],
    kw: /(làm bù|bù|overtime|deadline|catch up|make up)/i,
    reply: { ok: [["Ốm thật thì sếp mới cho nghỉ. Duyệt. Mai làm bù.", "Only if truly sick. Approved — make it up tomorrow."], ["Nhớ gửi báo cáo từ giường bệnh nhé. Duyệt.", "Send the report from your sickbed. Approved."]],
      no: [["Nghỉ á? Dự án chưa xong mà nghỉ?", "A day off? The project isn't even done!"], ["Không. Sếp còn chưa ngủ mà em đã đòi nghỉ.", "No. I haven't slept yet and you want a day off?"]],
      half: [["Nửa ngày, laptop mang theo nhé.", "Half a day — take your laptop."]] } },
  never: { e: "🗿", vi: "Sếp Không Bao Giờ", en: "The Never Boss", cat: [0, 0, 0, 0, 0, 0], mod: {}, reuse: 1, never: true,
    cue: ["Sếp nhìn thẳng vào mắt bạn, không chớp lấy một lần.", "The boss stares into your eyes without blinking once."],
    reply: { ok: [], half: [],
      no: [["…Không.", "…No."], ["Sếp chưa duyệt đơn nào trong 30 năm. Hôm nay cũng không.", "I have never approved a request in 30 years. Not today."],
        ["Lý do hay lắm. Không.", "Great excuse. No."], ["Ngay cả khi em ốm thật, sếp vẫn nói không.", "Even if you were truly sick, I'd say no."]] } }
};
const BOSS_POOL = ["easy", "family", "ghost", "teahater", "stingy", "picky", "workaholic"];
/* 10 level hữu hạn: b = sếp (nhiều sếp thì luân phiên theo lượt), turns = số lượt xin, need = số lần duyệt cần,
   quota = số lần nghỉ được phép (phép năm), trust = độ tin cậy ban đầu, diff = chỉnh khó (âm = khó hơn), cue = có hiện biểu cảm sếp khi chọn loại */
const LEVELS = [
  { b: ["easy"], turns: 3, need: 1, quota: 2, trust: 100, diff: 4, cue: 1 },
  { b: ["family"], turns: 3, need: 2, quota: 3, trust: 100, diff: 0, cue: 1 },
  { b: ["ghost"], turns: 4, need: 2, quota: 3, trust: 100, diff: -2, cue: 1 },
  { b: ["teahater"], turns: 4, need: 2, quota: 3, trust: 90, diff: -6, cue: 1 },
  { b: ["stingy"], turns: 4, need: 3, quota: 4, trust: 90, diff: -8, cue: 1 },
  { b: ["picky"], turns: 5, need: 3, quota: 4, trust: 80, diff: -14, cue: 1 },
  { b: ["workaholic"], turns: 5, need: 3, quota: 4, trust: 80, diff: -16, cue: 0 },
  { b: ["picky", "family"], turns: 5, need: 3, quota: 4, trust: 70, diff: -24, cue: 0 },
  { b: ["workaholic", "ghost", "picky"], turns: 6, need: 4, quota: 5, trust: 60, diff: -26, cue: 0 },
  { b: ["never"], turns: 5, need: 5, quota: 5, trust: 100, diff: 0, cue: 0, last: 1 }
];
const LV_MAX = LEVELS.length;
const STICKERS = { ok: ["🎉", "🏖️", "🥳", "😎"], no: ["🙅", "💢", "🧱", "😤"], half: ["🌓", "🤏", "😏"] };
const BASIC_REPLY = {
  ok: [["Thôi được, sếp duyệt. Nhớ bàn giao việc trước khi nghỉ nhé!", "Fine, approved. Hand over your work first!"],
    ["Lý do nghe cũng hợp lý. Duyệt! Về nhớ mua quà cho sếp.", "Sounds reasonable. Approved! Bring me a gift."],
    ["Ừ nghỉ đi, mai nhớ đi làm sớm.", "Go ahead. Be in early tomorrow."]],
  no: [["Không được. Hôm nay đang thiếu người.", "No. We're short-staffed today."],
    ["Lý do này sếp nghe 3 lần rồi.", "I've heard that excuse three times already."],
    ["Từ chối. Deadline không đợi ai cả.", "Denied. Deadlines wait for no one."]],
  half: [["Duyệt NỬA ngày thôi. Chiều quay lại làm.", "Half a day only. Be back this afternoon."],
    ["Sếp cho nghỉ buổi sáng, chiều online nhé.", "Morning off, online this afternoon."]]
};
