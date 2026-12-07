"use strict";
/* Khoá hạn mức của AI nhập vai: theo MÃ PHIÊN do server cấp (roleplay-session.js: ngẫu nhiên, có chữ ký, hết hạn sau 45 phút), KHÔNG theo IP và KHÔNG theo mã thiết bị.
   Nhiều máy chung wifi/4G (CGNAT, lớp học, văn phòng) chung một IP nên trước đây chặn oan nhau; mã thiết bị thì là định danh lâu dài gắn với máy nên không dùng.
   Không có token hợp lệ (tắt phiên khi thử / chạy dev) thì mới lùi về băm IP.
   HỆ QUẢ: hạn mức "mỗi giờ" chỉ còn tính trong một phiên; phút miễn phí mỗi NGÀY do trình duyệt tự đếm (rp-limit.js). Lớp chặn lạm dụng ở server: xin token cần thử thách
   tính toán + trần theo IP rất rộng (ROLEPLAY_SESSIONS_PER_HOUR), mỗi token ≤ ROLEPLAY_SESSION_CALLS lượt, và NGÂN SÁCH CHUNG toàn site (ROLEPLAY_DAILY_CAP). */
module.exports = function makeWho(sess, hash) {
  return (headers, ip) => {
    try {
      const v = sess && sess.on() ? sess.verify(headers && headers["x-rp-session"]) : null;
      if (v && v.ok) return "s" + v.id;
    } catch (e) { /* lùi về IP */ }
    return hash(ip);
  };
};
