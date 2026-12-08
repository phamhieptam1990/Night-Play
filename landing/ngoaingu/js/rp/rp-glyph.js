/* Biểu tượng SVG cho NÚT (thay ký tự chữ "←" "⋯" "×" "⚡" "🗣" vốn lệch tâm theo phông chữ). glyph(tên, cỡ): <svg class="rp-glyph"> dùng màu chữ (currentColor), cạnh tâm đúng (12,12) trong khung 24. */
const NS = "http://www.w3.org/2000/svg";
const D = {
  back: ["M20 12H5M11 5.5L4.5 12l6.5 6.5", 2.6],
  more: ["M5 12h.01M12 12h.01M19 12h.01", 3.6],   // ba chấm = nét rất ngắn đầu tròn
  close: ["M6 6l12 12M18 6L6 18", 2.6],
  bolt: ["M13 2.5L5 13.5h6l-1 8 8-11h-6z", 1.8],
  play: ["M8 5.5v13l11-6.5z", 2.2],   // tam giác phát
  voice: ["M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4", 2.4],   // sóng âm = giọng nói
};
export function glyph(name, size) {
  const s = document.createElementNS(NS, "svg"),
    p = document.createElementNS(NS, "path"),
    [d, w] = D[name];
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("width", String(size || 24));
  s.setAttribute("height", String(size || 24));
  s.setAttribute("aria-hidden", "true");
  s.setAttribute("focusable", "false");
  s.setAttribute("class", "rp-glyph");
  p.setAttribute("d", d);
  p.setAttribute("fill", name === "bolt" || name === "play" ? "currentColor" : "none");
  p.setAttribute("stroke", "currentColor");
  p.setAttribute("stroke-width", String(w));
  p.setAttribute("stroke-linecap", "round");
  p.setAttribute("stroke-linejoin", "round");
  s.appendChild(p);
  return s;
}
