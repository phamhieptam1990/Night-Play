-- Hộp phản hồi (nút "Góp ý" trên mọi trang công khai): lưu góp ý của người dùng để admin đọc; đồng thời gửi email báo (nếu cấu hình FEEDBACK_TO).
-- Rollout: chạy TRƯỚC khi deploy mã mới. Chưa chạy: gửi góp ý vẫn thành công nếu có email, chỉ không lưu DB.
CREATE TABLE IF NOT EXISTS feedback (
  id         bigserial   PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  kind       text        NOT NULL DEFAULT 'idea',   -- idea | bug | praise | other
  message    text        NOT NULL,                  -- ≤ 2000 ký tự
  contact    text,                                  -- email/Zalo người dùng tự nhập (tuỳ chọn)
  page       text,                                  -- đường dẫn trang đang xem
  lang       text,
  ua         text,                                  -- User-Agent rút gọn
  ip_hash    text,                                  -- băm theo ngày, không lưu IP thật
  status     text        NOT NULL DEFAULT 'new',    -- new | read | done
  mailed     boolean     NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS feedback_created_idx ON feedback (created_at DESC);
