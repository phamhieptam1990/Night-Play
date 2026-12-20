// Chuẩn hoá chữ cho máy đọc (số, đơn vị) + tách câu. Chỉ dùng cho bản ĐỌC; phụ đề giữ chữ gốc.
const D = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
function tri(n, full) { // 0-999 tiếng Việt
  const a = Math.floor(n / 100), b = Math.floor((n % 100) / 10), c = n % 10; const o = [];
  if (a || full) o.push(D[a] + ' trăm');
  if (b > 1) o.push(D[b] + ' mươi'); else if (b === 1) o.push('mười'); else if ((a || full) && c) o.push('linh');
  if (c) o.push(b > 1 && c === 1 ? 'mốt' : b >= 1 && c === 5 ? 'lăm' : b === 1 && c === 5 ? 'lăm' : D[c]);
  return o.join(' ');
}
function viInt(n) {
  if (n === 0) return 'không'; const U = ['', ' nghìn', ' triệu', ' tỷ']; const g = []; let x = n;
  while (x > 0) { g.push(x % 1000); x = Math.floor(x / 1000); }
  const out = []; for (let i = g.length - 1; i >= 0; i--) { if (!g[i]) continue; out.push(tri(g[i], i < g.length - 1) + U[i]); }
  return out.join(' ');
}
const viDec = (s) => s.split('').map((d) => D[+d]).join(' ');
const UNITS_VI = [[/km²/g, ' ki-lô-mét vuông'], [/km\/giờ/g, ' ki-lô-mét trên giờ'], [/km\/h/g, ' ki-lô-mét trên giờ'], [/\bkm\b/g, ' ki-lô-mét'], [/\bm\/s²/g, ' mét trên giây bình phương'], [/\bkg\b/g, ' ki-lô-gam'], [/°C/g, ' độ C'], [/%/g, ' phần trăm']];
const UNITS_EN = [[/km²/g, ' square kilometres'], [/km\/h/g, ' kilometres per hour'], [/\bkm\b/g, ' kilometres'], [/°C/g, ' degrees Celsius'], [/%/g, ' percent']];
function viNums(s) { // 107.000 -> nghìn; 99,86 -> thập phân
  return s.replace(/\d+(?:\.\d{3})*(?:,\d+)?/g, (m) => {
    const [i, d] = m.split(','); const n = Number(i.replace(/\./g, '')); if (!Number.isSafeInteger(n)) return m;
    if (/^(19|20)\d\d$/.test(i) && !d) return viInt(n);
    return viInt(n) + (d ? ' phẩy ' + viDec(d) : '');
  });
}
function clean(s) {
  return s.replace(/\([^)]*\)/g, ' ').replace(/（[^）]*）/g, ' ').replace(/\[[^\]]*\]/g, '').replace(/\s+([,.;:])/g, '$1').replace(/\s{2,}/g, ' ').trim();
}
function forSpeech(s, lang) {
  let r = s; for (const [re, v] of lang === 'vi' ? UNITS_VI : UNITS_EN) r = r.replace(re, v);
  if (lang === 'vi') r = viNums(r); return r.replace(/\s{2,}/g, ' ').replace(/\s+([,.])/g, '$1').trim();
}
function sentences(text) { return clean(text).split(/(?<=[.!?…])\s+(?=[A-ZĐÀ-Ỹ“"'0-9])/u).map((x) => x.trim()).filter(Boolean); }
module.exports = { clean, forSpeech, sentences, viInt };
