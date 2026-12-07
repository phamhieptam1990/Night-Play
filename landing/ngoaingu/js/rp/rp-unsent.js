/* Lời nói đã nghe nhưng GỬI KHÔNG THÀNH (nghe chưa chắc, AI còn bận, mic không ra chữ, hoặc quá 5 s không có chữ nào gửi đi):
   hiện lại thẻ mic (đã bị ẩn lúc bấm gửi) + chữ nghe được + dòng báo rõ cách làm tiếp; chữ cũng được đưa vào ô gõ trong "Hội thoại".
   Bấm micro trên thẻ lúc này = gửi lại đúng chữ đó (take()). deps: { card, me, say(key), setInput(text), release(), settle() }. */
export function createUnsent(d) {
  let text = "", timer = 0;
  const api = {
    get text() { return text; },
    /* hẹn giờ an toàn sau khi bấm/tự gửi: quá ms mà vẫn còn "đang gửi" (active()) thì coi là hỏng */
    arm(active, heard, ms) {
      clearTimeout(timer);
      timer = setTimeout(() => active() && api.fail(heard()), ms || 5000);
    },
    fail(x) {
      clearTimeout(timer);
      text = String(x || "").trim();
      d.release();
      d.card.classList.remove("sent");
      d.me(text, text.length, false);
      d.setInput(text);
      d.say(text ? "rp.unsent" : "nospeech");
      d.settle();
    },
    take() { const x = text; text = ""; return x; },
    clear() { clearTimeout(timer); text = ""; },
  };
  return api;
}
