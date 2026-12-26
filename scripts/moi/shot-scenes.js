/* Cảnh chụp ngang cho từng mục của trang /moi/ (dùng bởi shots-wide.js).
   url: đường dẫn thay cho mặc định · vp: khung nhìn · wait: ms chờ · js: lệnh chạy trong trang (await được) · crop: [x,y,rộng] theo px CSS (cao = rộng*9/16)
   tap: các nút bấm lần lượt (chỉ khi đang hiện) để vào ván · keepUi: giữ nguyên giao diện (trang học là chính giao diện) · skip: lý do không chụp (lùi về ảnh cũ) */
const APP = { width: 1280, height: 720, deviceScaleFactor: 2 };
const GAME = { width: 800, height: 450, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const SCENES = {
  "rubik-3d": { vp: APP, crop: [0, 50, 1120] },
  "kham-pha-titanic": { vp: APP, wait: 9000, crop: [120, 90, 1040] },
  "kham-pha-vu-tru": { url: "/vu-tru/?nointro&lang=vi#earth", vp: APP, wait: 12000 },
  "ngoai-ngu-trung-tam": { vp: { width: 1440, height: 810, deviceScaleFactor: 2 }, keepUi: true, wait: 6000, js: "scrollTo({ top: 300, behavior: 'instant' })" },
  "ngoai-ngu": { vp: { width: 1280, height: 720, deviceScaleFactor: 2 }, keepUi: true },
  "ten-lua-cua-be": { tap: ["#h3Play", "#hwGo"] },
  "qua-song": { tap: ["#h3Play", "#hwGo"] },
  "thap-vong-mau": { tap: ["#h3Play", "#hwGo"] }
};
module.exports = { APP, GAME, SCENES };
