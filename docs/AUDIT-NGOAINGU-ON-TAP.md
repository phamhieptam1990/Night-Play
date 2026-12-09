# Kiểm kê Ôn tập (SRS) Ngoại Ngữ — 2026-12-09 (làn B)

## Đã có trước đó
- Sổ từ trong localStorage `ng-notebook` (mảng {id=lang|w, lang, w, r, pos, gloss, vi, ex, tr, box, ivl, due, t, last}); bia mộ xoá `ng-notebook-del` (60 ngày).
- Lịch SRS 1-3-7-14-30 ngày (vocab/srs.js), nút "Ôn hôm nay" (due-btn.js), phiên thẻ lật (flash.js), đếm đến hạn (retention/due.js).
- Lưu từ bằng nút tim ở thẻ tra từ (card.js) và "Lưu N cụm" sau tình huống (sit/save-words.js).
- Đồng bộ tài khoản: retention/sync.js + sync-merge.js (hợp theo id, giữ bản ôn mới hơn) + server/ng-sync.js (danh sách khoá trắng, tổng ≤200KB, 409 khi lệch phiên bản).
- Trang review/ chỉ là trang nghe giọng đọc, không liên quan SRS.

## Thiếu (đã làm trong đợt này)
- Bộ thẻ tự tạo (tạo/đổi tên/xoá, thẻ trước/sau/ví dụ/ghi chú, ngôn ngữ) · dán bảng tính TSV/CSV có xem trước + dòng lỗi + loại trùng · nhập/xuất CSV (BOM UTF-8) · "+ Ôn tập" dùng chung (add-review.js) · khoá `ng-decks` vào đồng bộ · kiểm soát 200KB (chặn sổ từ ở 150KB, cảnh báo từ 120KB).

## Mô hình dữ liệu (tương thích ngược)
Thẻ tự tạo nằm CHUNG trong `ng-notebook` (cùng SRS/đồng bộ/Ôn hôm nay), chỉ thêm trường tuỳ chọn: deck, note, from, exl; bản ghi cũ không đổi. Danh sách bộ ở `ng-decks` [{id,name,lang,t}]; xoá bộ = xoá thẻ + bia mộ "deck:<id>".

## Còn thiếu / để sau
- Thẻ tra từ (card.js) vẫn chỉ có nút tim lưu vào sổ chung, chưa chọn bộ khi lưu; chưa có "+ Ôn tập" ở kết quả AI nhập vai (mustUse là cụm không kèm nghĩa) hay ví dụ ngoài bài từ vựng/ngữ pháp.
- Lọc sổ từ theo bộ trong tab Sổ từ; xuất toàn bộ sổ; mặt trước/sau đảo; ảnh trên thẻ.
- Đổi tên bộ giữa hai máy: gộp giữ tên bản trên máy này (chuỗi).
