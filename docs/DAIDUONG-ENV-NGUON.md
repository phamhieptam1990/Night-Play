# Nguồn tài nguyên môi trường (đáy biển) Khám Phá Đại Dương

Tệp: `landing/dai-duong/env/` (glb meshopt + webp <= 1024), ghi công máy đọc ở `env/credits.json`. Tạo lại:
`TT_TOOLS=<thư mục có @gltf-transform/*, meshoptimizer, sharp> ENV_WORK=<thư mục tạm ngoài landing> node scripts/daiduong/build-env.js [id…]`
(Node >= 20; token ở ~/.config/sketchfab/token; giấy phép được đọc lại từ API trước khi tải). Danh sách chọn: scripts/daiduong/env-picks.js.

Chỉ CC0 / CC BY / CC BY-SA, không NC, không ND. Mục CC BY BẮT BUỘC hiện ghi công trên trang (trường `attribution` trong credits.json).

Đã chỉnh sửa so với bản gốc: giảm tam giác 2 mức, gộp ảnh, nén; cắt đế/nền vuông (ban, porites); đổi màu nhuộm lúc vẽ;
Vị trí, cỡ và cách ghép rạn là dàn cảnh minh hoạ, không phải một địa điểm thật.

| id | Tên gốc | Tác giả | Giấy phép | Link |
|---|---|---|---|---|
| ban | Madrepora hyacinthus | The Smithsonian Institution | CC0 | https://sketchfab.com/3d-models/madrepora-hyacinthus-5e8f3939400d4753bcb8e4a43819473c |
| canh-hai-ly | Staghorn Coral | PixForge | CC BY 4.0 | https://sketchfab.com/3d-models/staghorn-coral-ede640745c16457a9345ef1fa9e8d4d4 |
| cat | coast_sand_01 | Poly Haven | CC0 | https://polyhaven.com/a/coast_sand_01 |
| da-ran | coral_ground_02 | Poly Haven | CC0 | https://polyhaven.com/a/coral_ground_02 |
| da-vach | rock_face | Poly Haven | CC0 | https://polyhaven.com/a/rock_face |
| khoi-nao | Brain Coral | RISD Nature Lab | CC BY 4.0 | https://sketchfab.com/3d-models/brain-coral-43e3045b0b1b4b7f9a35a1584676ee0c |
| khoi-sao | Lobed Star Coral / Orbicella annularis | Patric Lengacher | CC BY 4.0 | https://sketchfab.com/3d-models/lobed-star-coral-orbicella-annularis-c0cd7232d2d94ffe994fdc2850625fc2 |
| la | Thin Leaf Lettuce Coral / Agaricia tenufolia | Patric Lengacher | CC BY 4.0 | https://sketchfab.com/3d-models/thin-leaf-lettuce-coral-agaricia-tenufolia-bb8f65f9b13d4070b173f813b7dbe6bc |
| porites | Porites Coral Reef fast scan | QQman | CC BY 4.0 | https://sketchfab.com/3d-models/porites-coral-reef-fast-scan-37d6b19672ee4c1680bb6f373783a1f3 |
| quat | Fan Coral Cluster Low | Valery.Li | CC BY 4.0 | https://sketchfab.com/3d-models/fan-coral-cluster-low-ee315b6063f8472ea4788a75098a2cb5 |
| sung-huou | Elkhorn Coral / Acropora palmata | Patric Lengacher | CC BY 4.0 | https://sketchfab.com/3d-models/elkhorn-coral-acropora-palmata-ce0fdf05ab8c4a0e94015cf3798cbc45 |

Phần còn lại dựng bằng mã (js/env): địa hình, ống khói thuỷ nhiệt, giun ống, đá, cỏ biển, hải quỳ, bụi san hô, san hô bàn, củ mangan, vết bò, khói.
