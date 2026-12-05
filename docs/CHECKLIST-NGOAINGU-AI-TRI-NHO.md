# Checklist: AI nhớ người học + chủ động + cảm xúc — kế hoạch: docs/PLAN-NGOAINGU-AI-TRI-NHO-CAM-XUC.md
Ký hiệu: `[x]` xong · `[ ]` chưa · `[~]` đang làm · Cập nhật 2026-12-05

## Đã chốt với chủ site
- [x] Bộ nhớ lưu trên server theo tài khoản (xuyên thiết bị)
- [x] Vẽ thêm biểu cảm khuôn mặt (cần duyệt hình)

## A. Nền
- [ ] Migration 013 `ng_memory` + server/ng-memory.js + route GET/DELETE /api/ngai/memory
- [ ] Gộp bộ nhớ khi /report thành công; khối "learner memory" (không cache) trong prompt, cả trẻ em và 13+
- [ ] Trường `mood` ở lượt (server + stream + validator) + bộ thử
- [ ] Mở đầu chủ động từ bộ nhớ (fallback menu cũ)

## B. Cảm giác "liền"
- [ ] Gật đầu tức thì + phản ứng ngắn có sẵn (+ cờ `reacted`)
- [ ] Cảm xúc → hoạt ảnh/quầng (CSS) + nhịp im lặng > 8 s

## C. Hình
- [ ] 8 biểu cảm × 9 linh vật (gen-rp-mascot.js) + trang review, chờ duyệt

## D. Hoàn thiện
- [ ] "Quên tất cả" + xuất bản sao + trang Quyền riêng tư; đồng bộ localStorage → server
- [ ] Đo firstMs / quay lại phiên 2 / chi phí; kiểm Safari iOS

## Việc dở ngoài phạm vi này (từ phiên 2026-12-05, chưa commit)
- [ ] Commit + push gói: popup tuổi → màn chào (vòng tiến độ, cổng bắt đầu), 13+ bỏ lọc + prompt riêng, sửa lỗi `switch`, bỏ chữ trạng thái/micro, tông màu nền (phụ đề/sóng/micro), sw v857
- [ ] Đo tương phản 9 cảnh; kiểm EN/giao diện tối
- [ ] Nối giọng thật (Kokoro/VieNeu) — chờ chủ site nghe mẫu (scratchpad/vieneu/*.wav) và chọn VPS
