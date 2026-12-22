// Tách câu cho phụ đề: một câu mỗi lần, câu dài (>max) cắt ở dấu phẩy/chấm phẩy/"và". first(): chỉ câu đầu (chip mốc Đêm, chú thích phim, thẻ tiêu đề).
export function split(t, max = 90) {
  const out = [];
  for (const s of String(t).split(/(?<=[.;:!?])\s+/)) {
    if (s.length <= max) { out.push(s); continue; }
    let cur = ''; for (const p of s.split(/(?<=,)\s+/)) { if (cur && (cur + ' ' + p).length > max) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p; } if (cur) out.push(cur);
  }
  return out.reduce((r, s) => { if (r.length && s.length < 24) r[r.length - 1] += ' ' + s; else r.push(s); return r; }, []);
}
export const first = (t) => split(t)[0] || '';
