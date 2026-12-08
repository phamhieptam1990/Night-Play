-- Khoá học + thi cuối cấp + chứng chỉ nội bộ của Học Vui Ngoại Ngữ (server/ng-course.js; docs/PLAN-NGOAINGU-TRUNG-TAM.md GĐ3).
-- Rollout: chạy migration TRƯỚC khi bật; mã cũ không đọc các bảng này nên deploy trước/sau đều không hỏng.
-- Tiến độ: mỗi bài một dòng (lesson 1..5), bài kiểm tra chương là lesson = 0. Gộp theo điểm cao nhất (greatest).
CREATE TABLE IF NOT EXISTS ng_course_progress (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lang    text NOT NULL,
  level   text NOT NULL,
  unit    smallint NOT NULL,
  lesson  smallint NOT NULL,
  score   real NOT NULL DEFAULT 0,
  at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lang, level, unit, lesson)
);

-- Một lượt thi. seed để dựng lại đúng bộ đề đã lấy mẫu (đề + đáp án nằm ở máy chủ, không lưu bản chép vào DB).
CREATE TABLE IF NOT EXISTS ng_exam_attempt (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lang        text NOT NULL,
  level       text NOT NULL,
  seed        text NOT NULL,
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  scores      jsonb,                                 -- {listening, reading, writing, speaking} 0..100
  total       real,
  passed      boolean,
  status      text NOT NULL DEFAULT 'open',          -- open | pending_grade (AI chấm lỗi, chờ /exam/regrade, KHÔNG tính vào giới hạn lượt) | done
  answers     jsonb                                  -- chỉ giữ khi pending_grade (để chấm lại), xoá khi xong
);
CREATE INDEX IF NOT EXISTS ng_exam_attempt_user_idx ON ng_exam_attempt (user_id, lang, level, started_at DESC);

-- Chứng chỉ nội bộ (KHÔNG phải chứng chỉ quốc tế). Tên chỉ hiện khi show_name và người học không phải trẻ em (kid): trẻ em không lưu tên.
CREATE TABLE IF NOT EXISTS ng_cert (
  code         text PRIMARY KEY,                     -- NG-EN-A1-XXXXXX
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  display_name text,
  show_name    boolean NOT NULL DEFAULT false,
  kid          boolean NOT NULL DEFAULT false,
  lang         text NOT NULL,
  level        text NOT NULL,
  scores       jsonb NOT NULL,
  issued_at    timestamptz NOT NULL DEFAULT now(),
  revoked      boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS ng_cert_user_idx ON ng_cert (user_id, lang, level);
