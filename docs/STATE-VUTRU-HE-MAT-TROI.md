# Hệ Mặt Trời điện ảnh (nhánh vu-tru-dien-anh, KHÔNG commit)

## LÀM TIẾP TỪ ĐÂY (25/12: XONG, chờ duyệt; chưa commit/push/deploy)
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
