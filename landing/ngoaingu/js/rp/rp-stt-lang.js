/* Ngôn ngữ NHẬN DẠNG giọng nói (STT) theo ngữ cảnh, cho chế độ song ngữ (giao diện tiếng Việt, server/roleplay-prompts.js langBlock).
   Bộ nhận dạng của trình duyệt chỉ nhận MỘT ngôn ngữ mỗi lần mở micro, nên đoán người học sắp nói gì:
   - Câu CUỐI của AI là câu tiếng Anh (để bắt chước / trả lời) → "en".
   - Người MỚI (A1-A2) và câu cuối là tiếng Việt (AI đang hỏi bằng tiếng Việt) → "vi".
   - Còn lại (người khá, giao diện EN, chưa có câu nào) → "en". Người học có thể ép bằng nút EN/VI (override), giữ trong phiên.
   expectLang là hàm thuần (test: scripts/ngoaingu/test-rp-stt.js). */
const VI = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
/* không dùng lookbehind (?<=): Safari iOS < 16.4 báo lỗi cú pháp và làm cả trang kẹt ở "Đang tải" */
const lastSentence = (t) => {
  const parts = String(t || "").replace(/\s+/g, " ").trim().replace(/([.!?…]["')\]”’]*)\s+/g, "$1\u0001").split(/\u0001|\s*:\s+(?=["“])/).filter((x) => x.trim().length > 1);
  return parts.length ? parts[parts.length - 1] : "";
};
export function expectLang({ ui, level, last, override, target }) {
  const r = expectLang0({ ui, level, last, override });
  return r === "en" && target ? target : r;   // tiếng đang luyện là Nhật/Hàn: "en" nghĩa là tiếng đang luyện
}
function expectLang0({ ui, level, last, override }) {
  if (override === "en" || override === "vi") return override;
  if (ui !== "vi") return "en";
  const s = lastSentence(last);
  if (!s) return "en";
  if (!VI.test(s)) return "en";                                   // câu Anh cuối → người học nói tiếng Anh
  return level === "A1" || level === "A2" ? "vi" : "en";          // AI hỏi bằng tiếng Việt: người mới trả lời tiếng Việt, người khá vẫn luyện nói tiếng Anh
}
/* nút nhỏ "EN"/"VI" trên thẻ micro: bấm để ép ngôn ngữ nhận dạng. get(): ngôn ngữ đang dùng; set(l): ép. Chỉ hiện khi giao diện tiếng Việt.
   cloud(): đang nghe bằng Groq (tự nhận ngôn ngữ) → ẨN nút (nút chỉ có nghĩa với Web Speech). onFallback(lý do): Groq vừa chuyển hẳn sang Web Speech. */
export function sttChip({ label, get, set, cloud, onFallback }) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "rp-stt";
  b.setAttribute("aria-label", label);
  b.title = label;
  b.paint = () => ((b.textContent = get().toUpperCase()), (b.hidden = !!(cloud && cloud())));
  if (typeof window !== "undefined") window.addEventListener("ng-stt-fallback", (e) => (b.paint(), onFallback && onFallback(e.detail)));
  b.onclick = (e) => {
    e.stopPropagation();   // thẻ micro cũng có onclick (bật/tắt micro)
    set(get() === "vi" ? "en" : "vi");
    b.paint();
  };
  b.paint();
  return b;
}
