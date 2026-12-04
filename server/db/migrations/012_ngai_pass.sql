-- Gói AI Ngoại Ngữ (luyện nói với AI theo số phút mỗi ngày): sản phẩm riêng, tách khỏi Night Pass game và Học Vui Plus. Xem docs/PLAN-NGOAINGU-AI-GOI-THOI-GIAN.md.
-- Rollout: chạy migration này TRƯỚC khi bật NGAI=on. Mã cũ không đọc bảng/cột mới nên deploy trước hay sau đều không hỏng gói khác.
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_plan_check;
ALTER TABLE orders ADD CONSTRAINT orders_plan_check CHECK (plan IN ('day','week','month','year','learn_month','learn_quarter','learn_year','learn_test',
  'ngai30_month','ngai30_year','ngai60_month','ngai60_year','ngai120_month','ngai120_year'));
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_product_check;
ALTER TABLE orders ADD CONSTRAINT orders_product_check CHECK (product IN ('game','learn','ngai'));

-- quyền AI đang có (nguồn sự thật; thu hồi bằng cách đặt exp = now()); số phút/ngày suy ra từ plan (server/ngai.js)
CREATE TABLE IF NOT EXISTS ng_passes (
  user_id    uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  exp        timestamptz NOT NULL,
  plan       text NOT NULL,                 -- 'ngai30_month' | ... | 'ngai120_year' | 'admin'
  updated_at timestamptz NOT NULL DEFAULT now()
);
