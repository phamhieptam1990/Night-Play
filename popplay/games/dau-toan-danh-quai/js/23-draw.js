"use strict";
/* Đấu Toán Đánh Quái — hình SVG cho đề toán: đếm vật, bài toán lời văn, đồng hồ. Nét viền dày kiểu Pop. */
const IT = {
star: (x, y, s) => '<path transform="translate(' + x + " " + y + ") scale(" + s / 24 +
    ')" d="M12 1.5l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.3 5.6 20.8l1.6-7.1L1.8 8.9l7.2-.8z" fill="#ffd23d" stroke="#8a5a00" stroke-width="2" stroke-linejoin="round"/>',
apple: (x, y, s) => '<g transform="translate(' + x + " " + y + ") scale(" + s / 24 +
    ')"><circle cx="12" cy="14" r="9" fill="#ff5a5a" stroke="#8c1f1f" stroke-width="2"/><path d="M12 5Q12 1 16 1Q16 5 12 5Z" fill="#4cc15f" stroke="#1f6a2b" stroke-width="1.6"/></g>',
acorn: (x, y, s) => '<g transform="translate(' + x + " " + y + ") scale(" + s / 24 +
    ')"><ellipse cx="12" cy="15" rx="7.5" ry="8.5" fill="#d99a4a" stroke="#6b3d12" stroke-width="2"/><path d="M3.5 10Q12 0 20.5 10Z" fill="#8a5a2b" stroke="#4a2a08" stroke-width="2" stroke-linejoin="round"/></g>',
candy: (x, y, s) => '<g transform="translate(' + x + " " + y + ") scale(" + s / 24 +
    ')"><path d="M2 6L8 12L2 18ZM22 6L16 12L22 18Z" fill="#ff8ac4" stroke="#8c1f5a" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="12" cy="12" rx="7" ry="6" fill="#ff5da8" stroke="#8c1f5a" stroke-width="2"/></g>'
};
const ITEMS = [["hạt dẻ", "acorns", "acorn"], ["quả táo", "apples", "apple"], ["ngôi sao", "stars", "star"], ["viên kẹo", "candies", "candy"]];
function drawItems(rows, kind, mark) {      /* rows = [số vật mỗi hàng]; mark = số vật cuối bị gạch (bài trừ) */
  const s = 22, g = 25, W = Math.max(...rows) * g + 4, H = rows.length * g + 4; let x = "", k = 0, tot = rows.reduce((a, b) => a + b, 0);
rows.forEach((n, r) => { for (let i = 0; i < n; i++, k++) { x += IT[kind](2 + i * g, 2 + r * g, s); if (mark && k >= tot - mark) x += '<path d="M' + (2 + i * g) + " " + (2 + r * g + 2) +
    "l" + s + " " + s + "M" + (2 + i * g + s) + " " + (2 + r * g + 2) + "l-" + s + " " + s + '" stroke="#e5484d" stroke-width="3.4" stroke-linecap="round"/>'; } });
  return '<svg class="qsv" viewBox="0 0 ' + W + " " + H + '" style="--ar:' + (W / H).toFixed(3) + '" aria-hidden="true">' + x + "</svg>";
}
function drawClock(h, m) {
let t = ""; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
t += '<path d="M' + (50 + Math.sin(a) * 38) + " " + (50 - Math.cos(a) * 38) + "L" + (50 + Math.sin(a) * 43) + " " + (50 - Math.cos(a) * 43) + '" stroke="#34224d" stroke-width="' +
      (i % 3 ? 2.4 : 4) + '" stroke-linecap="round"/>';
    }
  const ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
return '<svg class="qsv clk" style="--ar:1" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#34224d" stroke-width="5"/>' + t +
    '<path d="M50 50L' + (50 + Math.sin(ha) * 24) + " " + (50 - Math.cos(ha) * 24) + '" stroke="#e5484d" stroke-width="6" stroke-linecap="round"/><path d="M50 50L' + (50 + Math.sin(ma) * 35) +
    " " + (50 - Math.cos(ma) * 35) + '" stroke="#34224d" stroke-width="4.4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#34224d"/></svg>';
}
