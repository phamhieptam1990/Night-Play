# Nguồn cảnh nền Khám Phá Bầu Trời (T1 + T1b, 2026-12-24)

Trời, khí quyển, hậu kỳ (`landing/bau-troi/js/look/`), cỏ, hoa, cây, nhà, sông, biển, mây và tiền cảnh (`js/env/`) do dự án tự dựng bằng mã.

## Tài nguyên trong `landing/bau-troi/img/env/`
| Tệp | Nguồn | Giấy phép |
|---|---|---|
| dem-h.png, dem-v.png | [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, AWS Open Data), ô z11: x1517-1519 y857-859 (Everest), x1613-1615 y893-895 (Hoàng Liên Sơn); gốc SRTM, GMTED2010 (NASA/USGS) | phạm vi công cộng, ghi nguồn |
| rock.jpg, rock-n.jpg | [Rock Face 03](https://polyhaven.com/a/rock_face_03), Poly Haven, thu nhỏ 512 px | CC0 |
| moss.jpg | [Aerial Rocks 02](https://polyhaven.com/a/aerial_rocks_02), Poly Haven, 512 px | CC0 |
| snow.jpg | [Snow Field Aerial](https://polyhaven.com/a/snow_field_aerial), Poly Haven, 512 px | CC0 |
| sea.png, puffs.png | dự án tự nướng (`scripts/bautroi/build-terrain.js`) | của dự án |

Toạ độ sao (`js/env/stargaze.js`): J2000, giá trị phổ biến theo danh mục Hipparcos, gõ tay vào mã (không tải danh mục).

Mô hình con vật: xem `docs/BAUTROI-MODEL-NGUON.md`. Thư viện: three.js (MIT) trong `landing/kham-pha/engine/lib/`.
