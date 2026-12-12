/* Hằng số bố cục 1080×1920 + vùng an toàn TikTok/Reels + màu nền theo mảng. Dùng chung cho cards, compose, frames. */
const W = 1080, H = 1920, FPS = 30;
/* vùng an toàn: không đặt chữ ở 8% đỉnh, 20% đáy, dải 140px bên phải */
const SAFE = { top: Math.round(H * 0.08), bottom: Math.round(H * 0.8), right: W - 140 };
/* khung clip quay thật: viewport CSS 390×730 (tỉ lệ 0,534) → 614×1150, đặt giữa ngang; phụ đề nằm phía trên */
const VIEW_INSET = { vw: 390, vh: 730, ow: 780, oh: 1460, dsf: 2 };
const CLIP_INSET = { w: 614, h: 1150, x: (W - 614) / 2, y: 382, r: 44 };
/* kiểu khung: "full" = game PHỦ KÍN 1080×1920 (viewport 414×736 ≈ 9:16), phụ đề đè lên game; "inset" = clip nhỏ giữa khung có nền + bo góc */
const FRAMES = { full: { view: { vw: 414, vh: 736, ow: W, oh: H, dsf: 2.609 }, clip: { w: W, h: H, x: 0, y: 0, r: 0 } }, inset: { view: VIEW_INSET, clip: CLIP_INSET } };
const CAP = { x: 150, y: SAFE.top + 14, w: 780, h: 210 };
/* frame = kiểu khung mặc định của mảng; clip khai báo `frame` riêng thì ưu tiên */
const THEMES = {
  game: { c1: "#3b1d6e", c2: "#12132e", ac: "#FFC83D", ac2: "#FF6B8A", key: "game", frame: "full" },
  hocvui: { c1: "#0F8A66", c2: "#0E1020", ac: "#7CF0C0", ac2: "#FFB020", key: "hub", frame: "inset" },
  ngoaingu: { c1: "#2b3ea8", c2: "#0c1030", ac: "#7FD6FF", ac2: "#C58CFF", key: "ngoaingu", frame: "inset" }
};
module.exports = { W, H, FPS, SAFE, FRAMES, CAP, THEMES };
