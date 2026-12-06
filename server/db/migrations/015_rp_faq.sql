-- Kho câu hỏi hay gặp DÙNG CHUNG của AI nhập vai (server/rp-faq.js): câu hỏi độc lập đã được AI trả lời + qua bộ lọc đầu ra thì lưu lại,
-- lần sau người khác hỏi y hệt thì trả luôn, khỏi gọi AI. KHÔNG lưu người hỏi / IP / lịch sử; chỉ câu hỏi chuẩn hoá (không thông tin riêng) + tối đa 3 câu trả lời.
-- Rollout: chạy migration TRƯỚC khi bật; thiếu bảng thì rp-faq.js tự bỏ qua (không hỏng hội thoại).
CREATE TABLE IF NOT EXISTS rp_faq (
  k          text PRIMARY KEY,               -- sha256(cảnh|ngôn ngữ|trình độ|giao diện|13+?|câu hỏi chuẩn hoá)
  replies    jsonb       NOT NULL,           -- [{ "r": "...", "m": "happy" }] tối đa 3
  hits       integer     NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rp_faq_updated ON rp_faq (updated_at);
