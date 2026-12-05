/* Nhịp im lặng: người học im > ms thì linh vật nhẹ nhàng hỏi một câu có sẵn (không tốn LLM), tối đa `max` lần mỗi cuộc gọi, không làm phiền khi đang bận / gõ / gọi liên tục.
   say(line) do nơi dùng cung cấp; active() trả true nếu đang là lúc yên lặng thật sự. Hàm thuần theo bộ hẹn giờ, có thể test bằng bộ hẹn giờ giả. */
export const NUDGES = ["Take your time, I'm here.", "Still with me? No rush.", "Want a hint? Open the menu.", "No pressure, I'm listening.", "Whenever you're ready!", "Need a little help?", "Take a breath, then try.", "I'm not going anywhere."];
/* người mới (A1-A2, giao diện Việt): thêm câu nhắc tiếng Việt cho dễ hiểu */
export const NUDGES_VI = ["Cứ từ từ, mình ở đây.", "Bạn cần gợi ý không?", "Không vội đâu nhé.", "Mình đang nghe bạn đây.", "Thử nói một câu ngắn nhé.", "Mở menu xem gợi ý nha."];
export function createIdle({ say, active, lines = NUDGES, rnd = Math.random, ms = 9000, max = 2, timers = { set: (f, m) => setTimeout(f, m), clear: (h) => clearTimeout(h) }   /* bọc lại: gọi clearTimeout như phương thức của đối tượng khác window làm trình duyệt báo "Illegal invocation" */ }) {
  let h = 0,
    n = 0;
  /* thứ tự câu nhắc xáo ngẫu nhiên MỘT lần cho mỗi cuộc gọi (không lặp trong cuộc gọi, mỗi lần gọi một thứ tự khác) */
  const order = lines.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const cancel = () => (timers.clear(h), (h = 0));
  return {
    arm() {
      cancel();
      if (n >= max) return;
      h = timers.set(() => {
        h = 0;
        if (active()) say(lines[order[n % order.length]], n++);
        else this.arm();   // đang bận: hẹn lại, không mất lượt
      }, ms);
    },
    cancel,
    get count() {
      return n;
    },
  };
}
