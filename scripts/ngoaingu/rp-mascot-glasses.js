// Kính tròn gọng mảnh (có tròng trong suốt, thấy rõ mắt) cho các bạn Tin học 10 có kính (Lưới, Hoạ Sĩ, Pi). Dùng bởi gen-rp-mascot.js qua a.glasses = màu gọng.
// Gọng 2 lớp: viền đậm cùng tông viền thân + lõi màu tương phản với mặt. Thanh gọng chạy tới x 56/200 để nằm dưới cốc tai nghe. k = { line, ... }.
module.exports = function glasses(frame, k) {
  const ell = (x) => `<ellipse cx="${x}" cy="116" rx="22" ry="23"/>`;
  const both = ell(102) + ell(154);
  return `<g class="rpm-glasses" fill="none" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M80 114L56 106M176 114L200 106" stroke="${k.line}" stroke-width="5"/>` +
    `<path d="M124 112q4-5 8 0" stroke="${k.line}" stroke-width="5"/>` +
    `<g fill="#fff" fill-opacity=".14" stroke="${k.line}" stroke-width="7">${both}</g>` +
    `<g stroke="${frame}" stroke-width="3.4">${both}<path d="M124 112q4-5 8 0M80 114L58 107M176 114L198 107"/></g>` +
    `<g stroke="#fff" stroke-width="3.2" opacity=".85"><path d="M88 104q4-7 11-8M140 104q4-7 11-8"/></g></g>`;
};
