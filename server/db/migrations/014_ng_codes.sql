-- Mã sự kiện cho AI Ngoại Ngữ (luyện nói với AI): admin tạo mã, người học nhập mã trong khung chat để nhận phút AI mỗi ngày trong N ngày.
-- Khác event_codes (008, mở giao diện game): mã này CẤP QUYỀN ng_passes (012) cho một tài khoản ẩn danh gắn với thiết bị.
-- Rollout: chạy TRƯỚC khi deploy mã mới. Chưa chạy: API trả "migration_required", phần còn lại của web không ảnh hưởng.

CREATE TABLE IF NOT EXISTS ng_codes (
  id         bigserial   PRIMARY KEY,
  code       text        NOT NULL UNIQUE CHECK (code ~ '^[A-Z0-9]{4,12}$'),
  name       text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  minutes    integer     NOT NULL CHECK (minutes IN (30, 60, 120)),          -- phút AI mỗi ngày (cùng 3 bậc với gói trả phí)
  pass_days  integer     NOT NULL CHECK (pass_days BETWEEN 1 AND 365),       -- dùng được bao nhiêu ngày kể từ lúc nhập mã
  starts_at  timestamptz NOT NULL,                                           -- khoảng thời gian ĐƯỢC NHẬP mã
  ends_at    timestamptz NOT NULL,
  max_uses   integer     NOT NULL DEFAULT 100 CHECK (max_uses BETWEEN 1 AND 1000000),
  uses       integer     NOT NULL DEFAULT 0,
  revoked    boolean     NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);

-- Mỗi thiết bị (did = vân tay khoá thiết bị) hoặc tài khoản chỉ tính một lượt cho mỗi mã; nhập lại chỉ cấp lại token, không cộng lượt.
CREATE TABLE IF NOT EXISTS ng_code_redemptions (
  code_id bigint      NOT NULL REFERENCES ng_codes(id) ON DELETE CASCADE,
  did     text        NOT NULL,
  user_id uuid        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (code_id, did)
);
CREATE INDEX IF NOT EXISTS ng_code_redemptions_user ON ng_code_redemptions (code_id, user_id);
