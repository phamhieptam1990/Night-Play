-- Bộ nhớ học tập của AI nhập vai Ngoại Ngữ (docs/PLAN-NGOAINGU-AI-TRI-NHO-CAM-XUC.md): CHỈ tóm tắt (trình độ, từ mới, lỗi hay gặp, chủ đề), KHÔNG nguyên văn hội thoại.
-- Gắn tài khoản có gói AI (cùng user_id với ng_passes). Rollout: chạy migration TRƯỚC khi bật; mã cũ không đọc bảng này nên deploy trước/sau đều không hỏng.
CREATE TABLE IF NOT EXISTS ng_memory (
  user_id    uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  profile    jsonb NOT NULL DEFAULT '{}'::jsonb,   -- ≤ ~4 KB, do server/ng-memory.js gộp + lọc
  updated_at timestamptz NOT NULL DEFAULT now()
);
