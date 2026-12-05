/* Nhịp im lặng: người học im > ms thì linh vật nhẹ nhàng hỏi một câu có sẵn (không tốn LLM), tối đa `max` lần mỗi cuộc gọi, không làm phiền khi đang bận / gõ / gọi liên tục.
   say(line) do nơi dùng cung cấp; active() trả true nếu đang là lúc yên lặng thật sự. Hàm thuần theo bộ hẹn giờ, có thể test bằng bộ hẹn giờ giả. */
export const NUDGES = ["Take your time, I'm here.", "Still with me? No rush.", "Want a hint? Open the menu."];
export function createIdle({ say, active, ms = 9000, max = 2, timers = { set: (f, m) => setTimeout(f, m), clear: (h) => clearTimeout(h) }   /* bọc lại: gọi clearTimeout như phương thức của đối tượng khác window làm trình duyệt báo "Illegal invocation" */ }) {
  let h = 0,
    n = 0;
  const cancel = () => (timers.clear(h), (h = 0));
  return {
    arm() {
      cancel();
      if (n >= max) return;
      h = timers.set(() => {
        h = 0;
        if (active()) say(NUDGES[n % NUDGES.length], n++);
        else this.arm();   // đang bận: hẹn lại, không mất lượt
      }, ms);
    },
    cancel,
    get count() {
      return n;
    },
  };
}
