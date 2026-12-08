/* Kết thúc bài học AI: chấm rubric (ƯỚC LƯỢNG), ghi tiến độ vào localStorage "ng-course-v1" và thêm vào màn kết quả: rubric + nút "Quay lại bài học".
   Hợp đồng: { [lessonId]: { done:1, score:0-100, at } }; chỉ ghi khi người học nói >= MIN_TURNS lượt. */
import { el } from "../learn/ui-parts.js";
const KEY = "ng-course-v1",
  MIN_TURNS = 3;
const clamp = (n) => Math.max(0, Math.min(100, Math.round(n)));
const words = (s) => (String(s).match(/[\p{L}\p{N}']+/gu) || []).length;
/* điểm từng tiêu chí: phrases = tỉ lệ cụm đã dùng (đo thật); sentences/fluency lấy điểm ngữ pháp/trôi chảy của báo cáo AI,
   không có báo cáo thì dùng phép ước lượng đơn giản: số từ trung bình mỗi lượt (câu đủ ≥ 6 từ = 100) / số lượt nói (5 lượt = 100) */
export function score(trk, rep, lines) {
  const n = lines.length,
    avg = n ? lines.reduce((a, l) => a + words(l), 0) / n : 0,
    sc = rep && rep.scores;
  return { phrases: clamp((trk.used.size / trk.total) * 100), sentences: sc ? clamp(sc.grammar) : clamp((avg / 6) * 100), fluency: sc ? clamp(sc.fluency) : clamp((n / 5) * 100), ai: !!sc };
}
/* điểm tổng của bài (trung bình các tiêu chí của rubric) */
export function summarize(trk, rep, lesson) {
  const s = score(trk, rep, trk.lines),
    keys = lesson.rubric.map((r) => r.k).filter((k) => k in s);
  return keys.length ? clamp(keys.reduce((a, k) => a + s[k], 0) / keys.length) : s.phrases;
}
export function save(id, total, turns, store) {
  if (turns < MIN_TURNS) return false;
  try {
    const st = store || localStorage,
      all = JSON.parse(st.getItem(KEY) || "{}"),
      prev = all[id] && all[id].score;
    all[id] = { done: 1, score: Math.max(total, typeof prev === "number" ? prev : 0), at: Date.now() };   // giữ điểm cao nhất của các lần học
    st.setItem(KEY, JSON.stringify(all));
    return true;
  } catch (e) {
    return false;
  }
}
const L = (ui) => (ui === "vi"
  ? { h: "Chấm theo tiêu chí của bài", est: "Điểm ước lượng, chỉ để bạn tham khảo.", back: "Quay lại bài học", few: "Nói ít nhất 3 lượt thì bài mới được tính hoàn thành.", saved: "Đã lưu tiến độ bài học.", ph: "Mẫu câu đã dùng" }
  : { h: "Scored on the lesson rubric", est: "Estimated scores, for your reference only.", back: "Back to lesson", few: "Speak at least 3 turns to complete the lesson.", saved: "Lesson progress saved.", ph: "Phrases you used" });
/* root đang chứa màn kết quả (rp-report.js); d = { lesson, unitId, trk, rep, turns, ui, again } */
export function addResult(root, d) {
  const { lesson, trk, rep, ui } = d,
    s = score(trk, rep, trk.lines),
    total = summarize(trk, rep, lesson),
    ok = save(lesson.id, total, d.turns),
    tx = L(ui),
    w = root.querySelector(".rp-report");
  if (!w) return;
  const sec = el("section", "rp-rub");
  sec.append(el("h4", "", tx.h));
  for (const r of lesson.rubric) {
    if (!(r.k in s)) continue;
    const b = el("div", "ng-bar"),
      i = el("i");
    i.style.setProperty("--v", s[r.k] + "%");
    b.append(el("span", "", r[ui] || r.en), i, el("b", "", String(s[r.k])));
    sec.append(b);
  }
  const ph = el("div", "rp-rub-ph");
  ph.setAttribute("aria-label", tx.ph);
  lesson.mustUse.forEach((p) => ph.append(el("span", trk.used.has(p) ? "on" : "", p)));
  sec.append(ph, el("p", "rp-rub-n", ok ? tx.saved + " " + tx.est : tx.few + " " + tx.est));
  if (!rep) w.querySelector(".ng-hint")?.remove();   // dòng "điểm trung bình" của báo cáo cơ bản: đã có vòng tổng + rubric
  w.querySelectorAll('a[href*="tinh-huong"], a[href*="situations"]').forEach((a) => a.remove());   // gọn: đã có Quay lại bài học + Chơi tiếp
  const acts = w.querySelector(".ng-actions"),
    back = el("a", "ng-btn go", tx.back);
  back.href = (ui === "vi" ? "/ngoaingu/hoc/?u=" : "/en/ngoaingu/learn/?u=") + encodeURIComponent(d.unitId);
  acts ? w.insertBefore(sec, acts) : w.append(sec);
  acts ? acts.prepend(back) : w.append(back);
  acts && acts.querySelectorAll(".ng-btn:not(:first-child)").forEach((b) => b.classList.remove("go"));
}
