-- Nhắc học qua email của Ngoại Ngữ (server/ng-remind.js; docs/CHECKLIST-NGOAINGU-GIU-CHAN.md mục D).
-- Chỉ người đã đăng nhập (user_id) và tự bật. Email lấy từ identities lúc gửi, không lưu lại ở đây.
-- Rollout: chạy migration TRƯỚC khi bật; mã cũ không đọc bảng này nên deploy trước/sau đều không hỏng.
CREATE TABLE IF NOT EXISTS ng_remind (
  user_id       uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  enabled       boolean NOT NULL DEFAULT false,
  adult         boolean NOT NULL DEFAULT false,      -- tự khai từ 13 tuổi; false thì KHÔNG bao giờ nhắc
  hour          smallint NOT NULL DEFAULT 19,        -- giờ nhắc (0-23) theo múi giờ tz
  tz            text NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  lang          text NOT NULL DEFAULT 'vi',
  last_study    timestamptz,                         -- lần học cuối do client báo
  due           integer NOT NULL DEFAULT 0,          -- số từ đến hạn ôn (client báo)
  streak        integer NOT NULL DEFAULT 0,          -- chuỗi ngày (client báo)
  last_sent_day text,                                -- 'YYYY-MM-DD' (theo tz) của mail nhắc gần nhất: tối đa 1 mail/ngày
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ng_remind_enabled_idx ON ng_remind (enabled) WHERE enabled;
