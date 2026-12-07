"use strict";
/* Lời nhắn giọng Bubi cho mail nhắc học: MẪU CÂU điền chỗ trống, KHÔNG gọi LLM. Thông tin lấy từ hồ sơ ng-memory (đã lọc bởi sanitize).
   compose({kind, lang, streak, due, profile, seed, url, unsub}) → { subject, text }. Chọn mẫu theo seed (ngày) để mỗi ngày một câu khác. */
const T = {
  vi: {
    hi: ["Bubi đây! ", "Chào bạn, Bubi nè. ", "Bubi nhớ bạn rồi đó. "],
    streak: ["Chuỗi {streak} ngày của bạn sắp mất nếu hôm nay chưa học.", "Đã {streak} ngày liền rồi, đừng để đứt hôm nay nhé."],
    due: ["Có {due} từ đang chờ ôn, mất vài phút thôi.", "{due} từ đến hạn ôn rồi, ôn nhanh cho khỏi quên nhé."],
    topic: ["Lần trước mình luyện chủ đề “{topic}”, hôm nay nói tiếp nhé?", "Mình đang dở chủ đề “{topic}” đó, quay lại luyện tiếp nha."],
    mistake: ["Bubi để ý bạn hay nói “{said}”, thử nói “{better}” xem.", "Nhớ nhé: “{better}” (thay vì “{said}”). Luyện lại một chút nha."],
    plain: ["Hôm nay luyện một chút nhé, 5 phút là đủ.", "Mỗi ngày một ít, bạn sẽ nói giỏi lên thấy rõ."],
    sub: ["Bubi nhắc bạn học tiếng nhé", "Hôm nay bạn chưa học, Bubi chờ nè"],
    subStreak: "Chuỗi {streak} ngày sắp mất!",
    subDue: "{due} từ đang chờ bạn ôn",
    go: "Mở trang học: ", off: "Không muốn nhận nữa? Huỷ nhắc một chạm: ",
  },
  en: {
    hi: ["Bubi here! ", "Hi, it's Bubi. ", "Bubi misses you. "],
    streak: ["Your {streak}-day streak will break if you skip today.", "{streak} days in a row, don't let it slip today."],
    due: ["{due} words are waiting for review, it only takes a few minutes.", "{due} words are due, a quick review keeps them fresh."],
    topic: ["Last time we practised \"{topic}\", want to continue today?", "We left \"{topic}\" half done, let's pick it up."],
    mistake: ["Bubi noticed you often say \"{said}\", try \"{better}\".", "Remember: \"{better}\" (not \"{said}\"). A little practice helps."],
    plain: ["Practise a little today, 5 minutes is enough.", "A bit each day and you will speak better."],
    sub: ["A friendly nudge from Bubi", "You haven't studied today, Bubi is waiting"],
    subStreak: "Your {streak}-day streak is about to end!",
    subDue: "{due} words are waiting for you",
    go: "Open the lesson: ", off: "Don't want these? Turn off reminders in one tap: ",
  },
};
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? "" : String(v[k])));
const at = (arr, seed) => arr[Math.abs(seed | 0) % arr.length];
const seedOf = (day) => String(day || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0);

function compose(o) {
  const L = T[o.lang === "en" ? "en" : "vi"], p = o.profile || {}, seed = o.seed | 0;
  const v = { streak: o.streak || 0, due: o.due || 0 };
  const mis = (p.mistakes || []).slice().sort((a, b) => b.count - a.count)[0], top = (p.topics || [])[0];
  const lines = [];
  if (o.kind === "streak") lines.push(fill(at(L.streak, seed), v));
  if (o.kind === "due" || (o.kind === "streak" && v.due > 0)) lines.push(fill(at(L.due, seed), v));
  if (o.kind === "memory" || (o.kind !== "plain" && lines.length < 2)) {   // ưu tiên lỗi lặp, rồi chủ đề gần nhất; luân phiên theo ngày
    const useMis = mis && (!top || seed % 2 === 0);
    if (useMis) lines.push(fill(at(L.mistake, seed), { said: mis.said, better: mis.better }));
    else if (top) lines.push(fill(at(L.topic, seed), { topic: top.title }));
  }
  if (!lines.length) lines.push(at(L.plain, seed));
  const subject = o.kind === "streak" ? fill(L.subStreak, v) : o.kind === "due" ? fill(L.subDue, v) : at(L.sub, seed);
  const text = at(L.hi, seed) + lines.slice(0, 2).join(" ") + "\n\n" + L.go + o.url + "\n\n" + L.off + o.unsub + "\n";
  return { subject, text };
}
module.exports = { compose, seedOf };
