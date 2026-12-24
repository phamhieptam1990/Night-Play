// Phần cảnh CÒN THẤY (không bị bảng số, chip, thanh độ sâu, thẻ loài, tab bar che) để máy quay đóng khung chủ thể trong đó. Trả toạ độ tỉ lệ màn (0..1, gốc trên trái).
const box = (sel) => {
  const el = document.querySelector(sel);
  if (!el || el.hidden) return null;
  const s = getComputedStyle(el);
  if (s.visibility === 'hidden' || s.display === 'none' || s.opacity === '0') return null;
  const r = el.getBoundingClientRect();
  return r.width && r.height ? r : null;
};
export function freeRect() {
  const W = innerWidth, H = innerHeight;
  let top = 0, bottom = H, left = 0, right = W;
  const above = (r) => r && (top = Math.max(top, r.bottom + 6));
  above(box('.ld-top'));
  above(box('.ld-era[data-on="1"]'));
  const hud = box('.ld-hud');
  // bảng số nằm ngang (điện thoại dọc) thì chắn phía trên; nằm cột thì chắn bên trái
  if (hud) {
    if (hud.width > W * 0.6) above(hud);
    else if (W < 1100 || H < 500) left = Math.max(left, hud.right + 6);
  }
  const dock = box('.kp-dock');
  if (dock && dock.width > W * 0.45) bottom = Math.min(bottom, dock.top - 6);
  const bar = box('.ld-dtrack');
  if (bar && W < 700) right = Math.min(right, bar.left - 8);
  const card = box('.kp-card');
  if (card) {
    if (card.width > W * 0.75) bottom = Math.min(bottom, card.top - 6);
    else right = Math.min(right, card.left - 6);
  }
  // không để khung quá bé khi chữ rất lớn
  if (bottom - top < H * 0.3) bottom = Math.min(H, top + H * 0.3);
  if (right - left < W * 0.45) left = Math.max(0, right - W * 0.45);
  return { cx: (left + right) / 2 / W, cy: (top + bottom) / 2 / H, w: (right - left) / W, h: (bottom - top) / H, top, bottom };
}
