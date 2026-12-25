# STATE: bộ hình kết xuất cho trang con (PLAN §13)
## Xong đợt 1 (25/12), CHỜ DUYỆT, chưa commit
Hình ở `landing/tomgionghuyhoang/img/kit/` (bản lớn `<tên>.webp` ≤ 160 KB, bản nhỏ `<tên>-s.webp` ≤ 60 KB, nền ≤ 120 KB).
`kit.json`: mỗi tên có `moTa`, `lon`/`nho` {tep,w,h,kb}, `diem` {tên điểm: [x%, y%] theo khung hình}.

- Tôm lớn: tom-duc, tom-duc-34, me-trung.
- Tôm con: pl-lon, pl-ruot-rong (cùng khung, cùng điểm, để so sánh), pl-nho-1..3.
- Ấu trùng au-1..5 = giai đoạn I, IV, VI, VIII, XI. `tiLe` = cỡ nên hiển thị so với au-5 (trang phải tự nhân).
- Bao: bao (gộp) + bao-nuoc, bao-tom, bao-vo, bao-da cùng khung: chồng theo đúng thứ tự đó.
- Nền: nen-ngang, nen-doc, bản -toi.
- Đàn: dan-nguoc-dong (trong suốt, đầu quay trái), dan-bam-thanh (cảnh đầy khung, không trong suốt).
- Tính: voi-cuc, voi-bao, da-lanh.

## Theo bộ màu (PLAN §14, 25/12)
- `img/kit/<id>/` (duong ngoc la dem): nen-ngang, nen-doc (+ -toi), dan-bam-thanh, kèm bản -s. kit.json ghi `theoMau` ở các mục đó; khung, điểm giống bản gốc.
- Bản ở gốc img/kit/ (nền xanh lá) còn giữ tới khi trang chuyển đường dẫn.
- bao, bao-vo đã có chữ in của trại.

## Kết xuất lại
    node scripts/tomgiong/3d/server.js 8794 "$PWD/scripts/tomgiong/3d/kit"   # tham số 2 phải là đường dẫn tuyệt đối
    NODE_PATH=<puppeteer-core> node scripts/tomgiong/3d/kit/kit.js all|<mục...> [--list] [--ghep <thư mục>]
    node scripts/tomgiong/3d/kit/kit.js nen-ngang nen-doc dan-bam-thanh --mau=duong,ngoc,la,dem
Mục: tom-duc tom-duc-34 me-trung pl-lon pl-ruot-rong pl-nho au-trung bao voi da-lanh nen-ngang nen-doc dan-nguoc-dong dan-bam-thanh.
Thêm hình (ao cắt lớp): viết `kit/r-ao.js` xuất `items`, thêm vào `MODULES` trong `kit/core.js`.
Bộ kit import `js/tom3d/` (mô hình, bag.js, water.js...): module đó đổi thì hình bao/nền có thể đổi, chụp lại và xem.

## Căn cứ và điều cần biết
- Ấu trùng: FAO 428 Phụ lục 1 Bảng 1 (mắt có cuống từ II, chân đuôi III–IV, chân bơi nhú VI, có lông VIII, chuỳ nhiều răng XI).
  Cỡ: FAO chỉ ghi mới nở < 2 mm, XI và PL ≈ 7,7 mm; `tiLe` của IV/VI/VIII là nội suy để vẽ, KHÔNG in thành số đo.
  Số đốt râu, hình dạng chi tiết là vẽ giản lược: trang phải ghi "hình minh hoạ".
- Tôm con, ấu trùng, trứng, bao, đá, vôi: dựng bằng mã, là hình minh hoạ. Tôm lớn: mô hình BlueMesh CC BY 4.0 (ghi công trên trang).
- Mô hình không có khác biệt đực/cái thật: tôm mẹ là cùng mô hình thu nhỏ càng.
