# Hệ Mặt Trời điện ảnh (nhánh vu-tru-dien-anh, KHÔNG commit)

## LÀM TIẾP TỪ ĐÂY
### Đợt hover Home + phụ đề (25/12, agent; chưa commit)
- [x] 1a. sửa gốc hover: vt-ui-tokens.css (.vt-circ:hover chỉ phủ background-image), bỏ background trong vt-ui-home.css
- [x] 2a. bỏ hộp .vt-vsub-low (sheet kéo cao: ẩn phụ đề) trong vt-ui-voice.css
- [x] 1b đo điểm ảnh đạt (>=3.9) · [x] 2b mọi cảnh 375x553 không hộp; sửa chồng nút máy ảnh cảnh hiện tượng (vt-ui-voice), viền chữ .55->.68 (giong-ke/tran-man.css), chạm gọi nút không dừng cú máy (vt-director)
- [x] 3 (07:11 25/12) su-kien layout 144/144; smoke 10 cảnh chỉ 501 /api/t + 404 audio manifest; 375x553 + 1600x900 (+844x390 một phần), sáng/tối/kính không hộp; bỏ bóng hộp glass của phụ đề (vt-ui-glass), tránh đè bảng hiện tượng (vt-ui-voice). Ảnh anh/vt-hover-phude.jpg
- CHƯA KIỂM: 390x844 đầy đủ, 768x1024, fs4 ở 1600x900/Titanic, check-su-kien time/flow, sizes.js, scripts/tran-man/beh+rov, check-contrast, máy thật
- Deploy: bump sw.js; chưa commit/push · script tạm: scratchpad/vh/
Sau khi gộp thẻ sự kiện (25/12), 4 việc:
- [x] 1. thẻ -> bong bóng lần lượt (vt-mascot, vt-ui-today 'data-wait' + vt:today)
- [x] 2. toàn cảnh không đè Mặt Trời (vt-compose sunCover, vt-director); ánh nền phía đêm (vt-rim NIGHT)
- [x] 3. ghi công ESO trong Cài đặt (vt-ui-settings, extRow, i18n)
- [x] 4. audio/en/manifest.json 404: có sẵn từ e95e3657, chỉ ở localhost (bản thật trỏ R2) -> không sửa
- [x] Kiểm cuối xong (25/12): su-kien 231/231, contrast, 6 ngày x 2 cỡ không đè, sizes 9/9 khi đóng thẻ (thẻ mở che 1-2 hành tinh ở 375/844/1024), smoke chỉ còn lỗi server tĩnh + ho-chieu cũ; ảnh anh/vt-gop.jpg. CHỜ DUYỆT, chưa commit
- Lỗi đã gặp: tên uniform uCine trùng earthMaterial làm Trái Đất hỏng shader -> đổi uHome

### Đợt trước (25/12: XONG, chờ duyệt; chưa commit/push/deploy)
- [x] 8 điểm chê + 3 góp ý Opus. Ảnh anh/hmt-{mobile,desk,ipad,chuoi,truoc-sau}.jpg
- [x] Kiểm: 7 cỡ chạm 9/9; giảm chuyển động; mức thấp; CPU chậm 4x khung đầu 2,34s (gốc 2,82), fps 55-57 (gốc 57);
  smoke giống bản gốc (chỉ ho-chieu lỗi ở cả hai, 501/404 do server tĩnh); contrast đạt (2 báo ở #mat-troi là lớp tải opacity 0)
- [ ] Chưa chạy: chế độ không WebGL (không sửa vt-fallback-ui); máy thật
- KHI GỘP: bong bóng linh vật ở đáy trùng chỗ thẻ sự kiện (nhánh vu-tru-su-kien) -> cho hiện lần lượt (không sửa ở nhánh này)
- Tệp mới js/: vt-director vt-compose vt-orbits vt-belt vt-rim vt-dust; img/sky/; scripts/vutru/make-sky.js
- Tệp sửa: vt-main vt-system vt-sun shaders/vt-sun-glsl shaders/vt-atmos-glsl vt-planet vt-sky vt-post vt-cine-intro
- Bố cục (vt-director LAYOUT theo tỉ lệ w/h): tall<0.85 fov56 p(-.44,-.46) s(.2,.36) mag2 pitch.75-1.15 roll 0/±.35/±.65;
  square<1.5 fov46 p(-.56,-.5) s(.26,.26) mag1.45; wide fov40 p(-.64,-.5) s(.3,.2) mag1.35. Vùng an toàn trên 80/dưới 100 (thấp: 58/92)
- Chạy lại kiểm khi cần: S=<scratchpad>/hmt (/private/tmp/claude-501/s/986773068737/scratchpad/hmt)
  server: python3 $S/tools/server.py $PWD/landing $PWD  (cổng 8127; bản gốc: $S/tools/server.py $S/orig $PWD)
  export NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules
  node $S/tools/{sizes.js $S/shots s844 | more.js $S/shots | takes.js $S/shots d 1600x900 1 0 high | sheet.js out.jpg cols w nhãn:ảnh}
