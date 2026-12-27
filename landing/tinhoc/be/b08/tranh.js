/* Tranh em vẽ: chỉ lưu trên máy này (ảnh nhỏ nén JPEG), treo vào khung ở cảnh cuối và trong căn nhà. Không tải đi đâu. */
import { shape, group, panel } from "../core/world.js";
import { drawing } from "../core/draw2d.js";

const KEY = "th-tinhoc1-tranh";
export function saveArt(canvas) {
  try {
    const small = document.createElement("canvas");
    small.width = 320;
    small.height = Math.round((320 * canvas.height) / canvas.width);
    small.getContext("2d").drawImage(canvas, 0, 0, small.width, small.height);
    localStorage.setItem(KEY, small.toDataURL("image/jpeg", 0.7));
    return true;
  } catch (e) {
    return false;
  }
}
export function loadArt(done) {
  try {
    const url = localStorage.getItem(KEY);
    if (!url) return;
    const img = new Image();
    img.onload = () => done(img);
    img.src = url;
  } catch (e) {}
}
/* khung tranh w x h, tâm ở độ cao y; chưa lưu tranh thì có hình ngôi nhà mẫu; pic = canvas đang vẽ (khỏi đọc bộ nhớ) */
export function framed(w, h, y = 0, pic) {
  const g = group(shape((b) => {
    b.box(0, y, -0.04, w + 0.16, h + 0.16, 0.08, "#c88a52", { r: 0.04 });
    b.box(0, y, -0.005, w + 0.02, h + 0.02, 0.02, "#fff6dc", { r: 0.008 });
  }));
  const paint = (img) => (c, W, H) => (img ? c.drawImage(img, 0, 0, W, H) : drawing(c, W, H, 1));
  const p = panel(w - 0.04, h - 0.04, paint(pic), { px: Math.max(120, 300 / w), alpha: false });
  p.position.set(0, y, 0.012);
  g.add(p);
  if (!pic) loadArt((img) => p.redraw(paint(img)));
  return g;
}
