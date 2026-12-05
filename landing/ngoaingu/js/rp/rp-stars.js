/* Sao lấp lánh rơi phía sau linh vật ở màn gọi (nền đỡ đơn điệu): 22 ngôi sao 4 cánh + vài chấm sáng nhỏ, rơi chậm, nhấp nháy, màu lấy từ tông nền cảnh (--t, rp-call-skin.css).
   Chỉ transform + opacity, nằm dưới mọi nội dung (z-index -1), không bắt chạm. Giảm chuyển động: đứng yên, nhấp nháy rất nhẹ. Tham số ngẫu nhiên cố định theo lần dựng. */
const SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l2.6 8.4L23 12l-8.4 3.6L12 24l-2.6-8.4L1 12l8.4-3.6z"/></svg>';
const rnd = (a, b) => a + Math.random() * (b - a);
export function stars(n = 22) {
  const wrap = document.createElement("div");
  wrap.className = "rp-stars";
  wrap.setAttribute("aria-hidden", "true");
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i"),
      dot = i % 4 === 3;   // cứ 4 ngôi có 1 chấm sáng nhỏ
    s.className = "rp-star" + (dot ? " dot" : "");
    s.style.cssText = `--x:${rnd(2, 96).toFixed(1)}%;--s:${dot ? rnd(4, 8).toFixed(1) : rnd(12, 28).toFixed(1)}px;--d:${rnd(9, 17).toFixed(1)}s;--dl:${(-rnd(0, 17)).toFixed(1)}s;--tw:${rnd(1.4, 3.2).toFixed(1)}s;--dr:${rnd(-26, 26).toFixed(0)}px;--o:${rnd(0.7, 1).toFixed(2)}`;
    if (!dot) s.innerHTML = SPARK;
    wrap.appendChild(s);
  }
  return wrap;
}
