# Rừng Xanh điện ảnh: mốc (pha R1 = look + env) — xong 2026-12-24, chờ Opus duyệt, CHƯA commit
- [x] 1. Tài nguyên CC0: `scripts/rungxanh/{build-env,env-atlas}.js` → `landing/rung-xanh/env/` (1,5 MB); docs/RUNGXANH-ENV-NGUON.md + trang /nguon/
- [x] 2. `js/look/` (sương, bóng lá, tia nắng, trời, hậu kỳ)
- [x] 3. `js/env/` (cổ thụ, cành, dây leo, nền lá mục, bụi + dương xỉ thân gỗ, tán, biển tán, lá tiền cảnh); bỏ rx-trunk/haze/plants
- [x] 4. rx-scene/rx-crowd/rx-shadow: một chủ thể, đóng khung, bóng tiếp xúc, leo mượt, mở thẻ thì nâng chủ thể
- [x] 5. Ảnh: scratchpad ba-khu/rx-{mobile,desk}.jpg; q=low, degrade, contrast, mobile-layout đạt
- [ ] R2: phim 45 loài (voọc/gấu ngựa dùng ảnh thật nếu mô hình không đạt); loài chưa có .glb vẫn là khối mềm
- [ ] Đo fps trên iPhone thật; xem reduceMotion bằng mắt

## API cho R2
- `createLook({THREE,R,scene,camera,quality})` → `{patch(mat), setHeight(pos01, camY), setNight(b), setStill(b), update(dt), render(), params, uniforms, lights:{hemi,key,fill}}`
- `await createEnv({THREE,scene,camera,quality,patch})` → `{setHeight(camY), setNight(b), setX(tx), update(dt,still), heightAt(x,z)|null, groundAt, degrade(d), tris()}`
- `createScene()` trả thêm `look`, `env`; `crowd.hero()` → `{x,y,z,L,fly}`; cành: `js/env/perch.js` (PERCHES, mặt trên đúng y)
- userData vật liệu: `leaf` (đung đưa, xuyên sáng), `cell` (ô atlas theo bản sao, attribute aCell), `moss` (texture rêu), `noAir` (không vá)
