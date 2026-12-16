// Ảnh minh hoạ cho từ tiếng Anh: ảnh thật (Wikimedia Commons: CC0/Public domain/CC BY) hoặc, nếu chưa có, hình dự phòng Twemoji (CC BY 4.0).
// wordImage('dog') -> {src, by, lic, url} (ảnh thật) | {emoji:{src, srcs, abs}} (dự phòng) | null
const P = (url) => {
  let t = null;
  return () => (t ||= fetch(url).then(r => (r.ok ? r.json() : {})).catch(() => ({})));
};
const loadImg = P('/ngoaingu/data/images.json'), loadEmo = P('/ngoaingu/data/emoji/words.json');
const forms = (w) => {   // dạng gốc -> thử số nhiều / quá khứ / -ing đơn giản
  const f = [w];
  if (w.endsWith('ies')) f.push(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) f.push(w.slice(0, -2));
  if (w.endsWith('s')) f.push(w.slice(0, -1));
  if (w.endsWith('ed')) f.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith('ing') && w.length > 5) f.push(w.slice(0, -3), w.slice(0, -3) + 'e');
  return f;
};
export async function wordImage(word) {
  const w = String(word || '').trim().toLowerCase();
  if (!w) return null;
  const e = (await loadImg())[w];
  if (e && e.f) return { src: '/ngoaingu/assets/words/' + e.f, by: e.by, lic: e.lic, url: e.src };
  const tbl = await loadEmo();
  const k = forms(w).find(x => tbl[x]);
  if (!k) return null;
  const srcs = tbl[k].e.split(',').map(c => '/ngoaingu/assets/emoji/' + c + '.svg');
  return { emoji: { src: srcs[0], srcs, abs: !!tbl[k].abs } };
}
