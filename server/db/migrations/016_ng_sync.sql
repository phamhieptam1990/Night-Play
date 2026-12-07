-- Đồng bộ tiến độ Ngoại Ngữ theo tài khoản email (server/ng-sync.js): JSON các khoá localStorage "ng-*" (sổ từ, tiến độ, tình huống, lộ trình, hoạt động).
-- Chỉ dữ liệu học của chính người dùng, ≤ ~200 KB/người; v tăng mỗi lần ghi để phát hiện hai máy ghi chồng nhau. Mã cũ không đọc bảng này nên deploy trước/sau migration đều không hỏng.
CREATE TABLE IF NOT EXISTS ng_sync (
  user_id    uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data       jsonb NOT NULL DEFAULT '{}'::jsonb,
  v          integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
