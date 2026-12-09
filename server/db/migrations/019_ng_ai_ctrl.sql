-- Kiểm soát AI Ngoại Ngữ theo TÀI KHOẢN (admin): sổ lượt dùng theo ngày + cờ chặn / nới hạn mức từng tài khoản.
-- Chỉ ghi cho người đã có tài khoản (gói trả phí hoặc email+OTP); người chưa đăng nhập không có user_id nên không nằm ở đây.
-- Rollout: chạy TRƯỚC khi deploy mã mới. Chưa chạy: roleplay vẫn chạy bình thường (mọi lệnh ghi/đọc bảng này đều bắt lỗi thiếu bảng).

CREATE TABLE IF NOT EXISTS ng_ai_usage (
  user_id uuid    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     date    NOT NULL,                       -- ngày theo giờ Việt Nam
  turns   integer NOT NULL DEFAULT 0,             -- lượt hội thoại AI đã qua cổng hạn mức
  stt     integer NOT NULL DEFAULT 0,             -- lượt nhận dạng giọng nói
  blocked integer NOT NULL DEFAULT 0,             -- lượt bị chặn do admin
  PRIMARY KEY (user_id, day)
);
CREATE INDEX IF NOT EXISTS ng_ai_usage_day ON ng_ai_usage (day);

CREATE TABLE IF NOT EXISTS ng_ai_ctrl (
  user_id    uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  blocked    boolean     NOT NULL DEFAULT false,            -- true = không dùng AI (nói chuyện + nghe giọng)
  minutes    integer     CHECK (minutes IS NULL OR minutes BETWEEN 1 AND 480),   -- đè số phút/ngày của gói (NULL = theo gói)
  note       text        NOT NULL DEFAULT '' CHECK (char_length(note) <= 200),
  updated_at timestamptz NOT NULL DEFAULT now()
);
