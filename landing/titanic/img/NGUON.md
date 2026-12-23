# Nguồn tài sản — /titanic (T0)

Quy tắc: ghi nguồn vào đây và trang `nguon/` TRƯỚC khi dùng bất kỳ tài sản nào. Dữ liệu mã nguồn ở `data/sources.json`.

## Nguyên tắc
- KHÔNG dùng mô hình/ảnh/âm nhạc/cảnh từ phim "Titanic" (1997) hay tài sản có bản quyền khác.
- KHÔNG lấy nội dung từ titanichg.com (Titanic: Honor and Glory, © Vintage Digital Revival, LLC, không công bố giấy phép tái sử dụng); chỉ đọc tham khảo.
- Sketchfab: chỉ dùng mô hình CC0 hoặc CC-BY và phải ghi tác giả + liên kết.
- Encyclopedia Titanica và Wikipedia: chỉ đối chiếu số liệu, không chép nguyên văn.
- Mốc nào tranh cãi (gãy thân tàu, bài ban nhạc chơi, tình trạng cửa rào) ghi `disputed`, không khẳng định.

## Nguồn dùng được
| Mã | Nguồn | Giấy phép | Xác minh URL |
|---|---|---|---|
| US-INQ | Điều tra Thượng viện Mỹ 1912 — https://www.titanicinquiry.org/USInq/USReport/AmInqRep01.php | Phạm vi công cộng | qua tìm kiếm (máy chủ chặn bot) |
| UK-INQ | Điều tra Anh 1912 — https://www.titanicinquiry.org/BOTInq/BOTReport/botRepRec.php | Phạm vi công cộng | qua tìm kiếm (máy chủ chặn bot) |
| COMMONS | Wikimedia Commons — https://commons.wikimedia.org/wiki/Category:RMS_Titanic | Từng tệp (nhiều ảnh/bản vẽ 1911-1912 là PD) | đã xác minh |
| LOC | Library of Congress — https://www.loc.gov/ | Tuỳ bộ sưu tập | trang chủ đã xác minh |
| NOAA | NOAA Ocean Exploration — https://oceanexplorer.noaa.gov/ | PD (chính phủ Mỹ) | đã xác minh |
| SMITH | Smithsonian Open Access — https://www.si.edu/openaccess | CC0 | chưa xác minh (chặn bot) |
| POLYHAVEN | Poly Haven — https://polyhaven.com/ | CC0 | đã xác minh |
| AMBIENTCG | ambientCG — https://ambientcg.com/ | CC0 | đã xác minh |
| ET | Encyclopedia Titanica — https://www.encyclopedia-titanica.org/ | Có bản quyền, chỉ đối chiếu | chưa xác minh (chặn bot) |
| WIKI | Wikipedia — https://en.wikipedia.org/wiki/Titanic | CC BY-SA, chỉ đối chiếu | qua tìm kiếm |
| UNESCO | UNESCO, Công ước 2001 về di sản văn hoá dưới nước — https://www.unesco.org/en/underwater-heritage | Văn bản công khai, chỉ đối chiếu | chưa xác minh |
| IJSEM2010 | Sánchez-Porro, Kaur, Mann, Ventosa (2010), Halomonas titanicae sp. nov., Int. J. Syst. Evol. Microbiol. 60 — https://www.microbiologyresearch.org/content/journal/ijsem | Bài báo khoa học, chỉ trích dẫn dữ kiện | chưa xác minh trực tiếp |

## Tài sản đã dùng
| Tệp | Nguồn gốc | Giấy phép | Ghi nguồn bắt buộc |
|---|---|---|---|
| ../../vu-tru/img/milkyway.webp (dùng lại của Vũ Trụ, không sao chép) | Solar System Scope, "Stars/Milky Way" 2k_stars_milky_way.jpg, dựa trên dữ liệu ESA/Gaia | CC BY 4.0 | "Texture: Solar System Scope (CC BY 4.0)" |
| models/hull-far.glb, hull-near.glb, boats-near.glb, rig-near.glb, bridge.glb (+ ship-meta.json) | "RMS Titanic [remastered]" của Horizon (https://sketchfab.com/horizon5com), https://sketchfab.com/3d-models/rms-titanic-remastered-aeca2e6622a54da5a90f14d51a0065e1 | CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) | This work is based on "RMS Titanic [remastered]" (https://sketchfab.com/3d-models/rms-titanic-remastered-aeca2e6622a54da5a90f14d51a0065e1) by Horizon (https://sketchfab.com/horizon5com) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/). Đã chỉnh sửa: giảm 6,98 triệu còn ~0,1–0,4 triệu tam giác (simplify), gộp mesh theo vật liệu, đổi hướng/đơn vị, bỏ các texture không dùng và texture gỗ Poliigon (trả phí, không phát hành) — thay bằng ván boong của chính mô hình; cờ tín hiệu/ensign đổi thành màu phẳng; nén meshopt + webp. Dựng lại bằng scripts/titanic/build-models.js |
| models/cabin-b52.glb | "Titanic Titanicpart 22 1st Class Cabin" của mega1912 (https://sketchfab.com/mega1912), https://sketchfab.com/3d-models/titanic-titanicpart-22-1st-class-cabin-bbef58f63c524a93999ab800e9cb6ec4 (bản gốc ở models/_candidates/cabin1/) | CC BY 4.0 | This work is based on "Titanic Titanicpart 22 1st Class Cabin" (https://sketchfab.com/3d-models/titanic-titanicpart-22-1st-class-cabin-bbef58f63c524a93999ab800e9cb6ec4) by mega1912 (https://sketchfab.com/mega1912) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) Đã chỉnh sửa: bỏ thảm vẽ bằng màu đỉnh (thay bằng thảm texture thủ tục), giảm 420k còn ~110k tam giác, nén meshopt. Dựng bằng scripts/titanic/build-cabin.js |
| models/bridge-helm.glb | Cắt từ bridge.glb (cụm bánh lái/điện báo máy/la bàn ở buồng lái, x>75), cùng nguồn "RMS Titanic [remastered]" của Horizon ở dòng trên | CC BY 4.0 | Như dòng "RMS Titanic [remastered]". Dựng bằng scripts/titanic/build-bridge-helm.js |
| (không tệp) nội thất thủ tục: js/tt-int-kit.js, tt-int-grand-staircase/dining-saloon/reception/smoking-room/cabin-b52/boat-deck-bridge.js | Tự dựng bằng mã, texture vẽ canvas (gỗ, thảm, thạch cao, đá) theo mô tả lịch sử trong data/places.json; không dùng tài sản phim 1997 hay Honor and Glory | Tự làm | Không cần |
| (không tệp) nội thất thủ tục T3b: js/tt-int-kit3.js, tt-int-tex3.js và tt-int-{dining-2,library-2,smoking-2,stair-2,cabin-2,general-3,dining-3,cabin-3,gates-3,marconi,captain,crows-nest,forecastle,boiler,engine,galley,cargo,mail,watertight}.js | Tự dựng bằng mã; texture vẽ canvas (thép đinh tán, sàn nhám, ốp gỗ thông sơn trắng, lót sàn, gạch men, than, thùng gỗ, bao tải, gạch chịu lửa) theo mô tả trong data/places.json và số liệu data/facts.json; không dùng tài sản ngoài, phim 1997 hay Honor and Glory | Tự làm | Không cần |
| lib/loaders/GLTFLoader.js, lib/utils/BufferGeometryUtils.js | three.js r170 (examples/jsm) | MIT | Không bắt buộc (giữ ghi chú bản quyền trong tệp) |
| lib/libs/meshopt_decoder.module.js | meshoptimizer (Arseny Kapoulkine) | MIT | Không bắt buộc (giữ ghi chú trong tệp) |
| (không tệp) tàu thủ tục dự phòng (khi mô hình không nạp được): vỏ tàu, boong, cửa sổ, ván gỗ, lan can, quầng sáng | Tự vẽ bằng canvas trong `js/tt-tex.js`, số đo từ `data/facts.json` | Tự làm (không dùng tài sản ngoài) | Không cần |

Ghi chú mô hình: khoảng cách tâm-tâm giữa các ống khói trong mô hình Horizon đo được ~37 m, trong khi bản vẽ thực tế khoảng 20-21 m (chưa tự kiểm lại với nguồn gốc); giữ nguyên mô hình, không chỉnh sửa. Tàu thủ tục dự phòng dùng 19 m.

## Đợt T3a (nội thất thủ tục hạng nhất)
Không dùng tài sản ngoài: mọi texture (gạch Moorish, gạch men, ván tếch, trellis, lá cọ, mây đan, sọc vải) vẽ bằng canvas trong `js/tt-int-tex2.js`; hình khối dựng thủ tục (`tt-int-kit2.js`). Không dùng tài sản phim 1997.

## Đợt T6 (Xác tàu 2026)
Không dùng tài sản ngoài mới: xác tàu dựng từ chính `models/hull-far.glb` (cùng mô hình Horizon, CC BY 4.0, ghi nguồn như dòng trên; đã chỉnh sửa thêm: tách triangle thành nửa mũi/nửa đuôi, gỉ + xoắn bằng shader, bỏ ống khói/cờ/cửa sổ) và `models/bridge-helm.glb`. Bãi vật dụng (giày, tách, đĩa, chai, bồn tắm, than, nồi hơi, mảnh thép), chân vịt, bánh lái, neo, rusticle, bùn đáy, tuyết biển, chùm đèn ROV: tự dựng bằng mã (js/tt-wreck-*.js, js/tt-rov*.js), kích thước theo số đo công bố (ước tính), mô tả theo NOAA/Ballard; không dùng ảnh NOAA làm texture. Thông tin xác tàu: `data/wreck.json` (mỗi mục có mức chắc chắn + nguồn). Không dùng tài sản phim 1997.

## Phim "Chuyến đi đầu tiên" (T4)
- Âm thanh (còi tàu, sóng): tạo bằng WebAudio trong `js/tt-voyage-audio.js`, không có tệp, không dùng âm thanh phim 1997.
- Bến cảng, giàn cẩu Arrol, tender, đồi, tảng băng: dựng thủ tục (`tt-ports.js`, `tt-iceberg.js`), minh hoạ giản lược; nội dung từng cảnh ở `data/voyage.json`, mức chắc chắn theo `data/*.json`.

## Âm thanh và tường thuật (T7)
- Âm thanh môi trường và hiệu ứng (gió, sóng, máy tàu, xúc than, bếp, hầm, bước chân gỗ/thảm/thép, chuông ba tiếng, Morse CQD, pháo hiệu): tổng hợp bằng WebAudio trong `js/tt-audio*.js`, không có tệp, không dùng âm thanh phim 1997.
- Nhạc thính phòng: valse 3/4 do chúng tôi tự sáng tác (`js/tt-audio-music.js`); không dùng nhạc phim hay bản có bản quyền; không khẳng định ban nhạc Titanic chơi bài nào (còn tranh cãi).
- Giọng tường thuật: mp3 mono 32 kbps sinh sẵn bằng tts-server của repo (Kokoro-82M Apache-2.0 giọng af_sarah cho tiếng Anh; VieNeu v3 Turbo Apache-2.0 giọng Trúc Ly cho tiếng Việt; espeak-ng GPL-3 chỉ dùng lúc sinh). Kịch bản `data/narration-{vi,en}.json` sinh từ `scripts/titanic/narration-src.js`; script `scripts/titanic/gen-voice.js`.
| img/archive/belfast-launch.webp | Thân tàu trước giờ hạ thuỷ: Robert Welch (Harland & Wolff), 5/1911, National Museums NI / Commons — https://commons.wikimedia.org/wiki/File:RMS_Titanic_ready_for_launch,_1911.jpg (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: Robert Welch (Harland & Wolff), 5/1911, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/belfast-gantry.webp | Hai thân tàu trong giàn Arrol: Robert Welch (Harland & Wolff), 10/1910, National Museums NI / Commons — https://commons.wikimedia.org/wiki/File:Olympic_Titanic_Belfast.jpg (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: Robert Welch (Harland & Wolff), 10/1910, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/belfast-stern.webp | Đuôi, bánh lái và chân vịt (tàu Olympic): Robert Welch (Harland & Wolff), 4/1911, National Museums NI / Commons — https://commons.wikimedia.org/wiki/File:Olympic_stern_and_rudder.jpg (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: Robert Welch (Harland & Wolff), 4/1911, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/belfast-fitout.webp | Hoàn thiện ở bến: Robert J. Welch (PRONI) / Commons, cuối 1911, Commons — https://commons.wikimedia.org/wiki/File:RMS_Titanic_being_fitted_out_at_Harland_and_Wolff_in_Belfast,_Ireland,_with_three_funnels.jpg (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: Robert J. Welch (PRONI) / Commons, cuối 1911, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/belfast-dock.webp | Titanic (trái) cạnh Olympic: John Westbeech Kempster, 6/3/1912, Commons — https://commons.wikimedia.org/wiki/File:Titanic_(left),_Olympic_(right).jpg (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: John Westbeech Kempster, 6/3/1912, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/belfast-yard.webp | Sơ đồ xưởng Đảo Queen's: tạp chí The Shipbuilder (hình vẽ), 1911, Commons — https://commons.wikimedia.org/wiki/File:Harland_and_Wolff,_Queens_Island,_Belfast.jpg (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: tạp chí The Shipbuilder (hình vẽ), 1911, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/southampton.webp | Tại bến Southampton: không rõ, 10/4/1912, Commons — https://commons.wikimedia.org/wiki/File:Titanic_in_Southampton.jpg (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: không rõ, 10/4/1912, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/cherbourg.webp | Neo ngoài khơi Cherbourg: không rõ, tối 10/4/1912, Commons — https://commons.wikimedia.org/wiki/File:Titanic_at_Cherbourg.jpg (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: không rõ, tối 10/4/1912, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/carpathia.webp | Người sống sót trên tàu Carpathia: Bain News Service / Library of Congress, 4/1912, Library of Congress (LCCN 2002721379) — https://commons.wikimedia.org/wiki/File:Groups_of_TITANIC_survivors_aboard_rescue_ship_CARPATHIA-_unidentified_group_on_deck_LCCN2002721379.tif (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: Bain News Service / Library of Congress, 4/1912, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/gstair.webp | Cầu thang lớn (tàu Olympic): William H. Rau, 6/1911, Library of Congress / Commons — https://commons.wikimedia.org/wiki/File:Grand_Staircase_aboard_the_RMS_Olympic_(William_H._Rau_1911).jpg (bản ≤1600 px, đã chuyển đen trắng + webp) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 22/12/2026) | "Ảnh: William H. Rau, 6/1911, phạm vi công cộng" (hiển thị trong ứng dụng) |
| img/archive/grain.svg | Tự tạo (SVG nhiễu fractal) cho hạt phim | Tự làm | Không cần |
| (không tệp) vật liệu thép thân tàu: js/tt-hull-detail.js | Shader thủ tục (đường tôn chồng lớp, đinh tán, gỉ), không dùng texture ngoài | Tự làm | Không cần |
| (không tệp) phông bến Belfast/Southampton: js/tt-yard*.js | Dựng bằng mã theo ảnh tư liệu PD ở trên (giàn Arrol, giàn giáo, thợ, xe ngựa, tàu kéo); không dùng tài sản phim 1997 | Tự làm | Không cần |

## Ghi chú ảnh tư liệu
- Ảnh người dùng đưa (mã H1568 R.W., Harland & Wolff 1911) trùng với tệp Commons "RMS Titanic ready for launch, 1911.jpg" (Robert Welch, 5/1911, National Museums NI) và được dùng từ bản Commons (PD), không sao chép tệp của người dùng.
- Ảnh tàu Olympic/Grand Staircase là tàu chị em, đã ghi rõ trong chú thích; không có ảnh Titanic hoàn thiện nội thất còn lại.
- Không tìm được ảnh Queenstown thuộc phạm vi công cộng đã xác minh, nên cảnh Queenstown không có ảnh mở đầu.
- Dữ liệu từng ảnh (tác giả, ngày, chú thích song ngữ): data/archive.json.

## E2: RMS Carpathia (mô hình 3D thủ tục `js/tt-carpathia.js`)
Mô hình tự dựng bằng mã theo số đo công bố (dài ~165 m, rộng ~19,7 m) và ảnh lịch sử ở `docs/titanic-ref/` (bản tham khảo, không đưa vào ứng dụng). Không dùng mô hình bên thứ ba. Tỉ lệ cột/ống khói/nhà boong là ước tính từ ảnh.

| Tệp | Nguồn gốc | Giấy phép | Ghi nguồn bắt buộc |
|---|---|---|---|
| docs/titanic-ref/carpathia-port.jpg | Carpathia cặp bến New York (ảnh ngang mạn mũi tàu, tham khảo dựng mô hình): tháng 4-5/1912, Commons — https://commons.wikimedia.org/wiki/File:Carpathia_port.jpg (bản ≤1920 px, chỉ tham khảo) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 23/12/2026) | Không bắt buộc (không hiển thị trong ứng dụng) |
| docs/titanic-ref/carpathia-malta.jpg | Carpathia ở cảng Valletta, Malta (nhìn chếch từ đuôi, tham khảo tỉ lệ cột/ống khói): ảnh 1912 hoặc trước, Commons — https://commons.wikimedia.org/wiki/File:Carpathia_Malta.jpg (bản ≤1920 px, chỉ tham khảo) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 23/12/2026) | Không bắt buộc (không hiển thị trong ứng dụng) |
| docs/titanic-ref/carpathia-newyork.jpg | Carpathia ở New York 18/4/1912: 18/4/1912, Commons — https://commons.wikimedia.org/wiki/File:Carpathia_New_York.jpg (bản ≤1920 px, chỉ tham khảo) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 23/12/2026) | Không bắt buộc (không hiển thị trong ứng dụng) |
| docs/titanic-ref/carpathia-lifeboats.jpg | Carpathia với xuồng cứu sinh Titanic, 18/4/1912: 18/4/1912, Commons — https://commons.wikimedia.org/wiki/File:Carpathia_-_Titanic_lifeboats.jpg (bản ≤1920 px, chỉ tham khảo) | Phạm vi công cộng (Public domain; Commons: Copyrighted=False, kiểm 23/12/2026) | Không bắt buộc (không hiển thị trong ứng dụng) |

## Nhiệm vụ ROV, dòng thời gian xác tàu, thống kê (W5/W7, 2026-12-23)
- `data/rov-items.json`: 8 hiện vật (giày, chén đĩa, chai, bồn tắm, nồi hơi, neo mũi, chân vịt, đài chỉ huy). Mô tả theo ghi chú công khai của NOAA Ocean Exploration (https://oceanexplorer.noaa.gov/); hình trong cảnh là dựng minh hoạ, CHƯA dùng ảnh NOAA thật (cần tải ảnh phạm vi công cộng và ghi tệp + URL ở đây trước khi thêm).
- `data/wreck-timeline.json`: mốc 1985–2023 (NOAA, WIKI đối chiếu, IJSEM2010, UNESCO); mốc 1987, 1996, 2012, 2019 ghi `estimate` kèm ghi chú vì cần đối chiếu ngày/số.
- `data/act.json`: lời khai điều tra 1912 (US-INQ, UK-INQ): khoảng cách tàu 58/49/19/500 hải lý, 29 nồi hơi/159 lò/215 psi, 16 khoang, 20 xuồng/1.178 chỗ, 2.224 người; thống kê theo hạng xấp xỉ (Board of Trade, đối chiếu WIKI). Không có danh sách tên.

