// Giọng kể dùng chung (Titanic + 4 thế giới động vật): lựa chọn 'ke' (Kể chuyện, mặc định) / 'nhe' (Trò chuyện), khoá localStorage np-giong-ke (chọn một nơi áp mọi trang).
// Giọng cũ: audio/<vi|en>/<id>.mp3; giọng ke: audio/ke/<vi|en>/<id>.mp3 + manifest.json {id:{d, m:[[đầu,cuối] mỗi câu]}}. Không phụ thuộc DOM của trang nào, không ném lỗi.
// Thứ tự lùi: giọng đang chọn → giọng kia → không có gì (chỉ phụ đề); trong mỗi giọng: R2 → cùng máy chủ.
export const KHOA = 'np-giong-ke';
export const GIONG = ['ke', 'nhe'];
export const MAC_DINH = 'ke';
let mem = null;
const subs = new Set();

export function dangChon() {
  if (mem) return mem;
  try { const v = localStorage.getItem(KHOA); if (GIONG.includes(v)) return v; } catch { /* riêng tư */ }
  return MAC_DINH;
}
const bao = (g) => subs.forEach((fn) => fn(g));
export function chon(g) {
  if (!GIONG.includes(g) || g === dangChon()) return;
  mem = g;
  try { localStorage.setItem(KHOA, g); } catch { /* riêng tư: chỉ nhớ trong phiên */ }
  bao(g);
}
export const onDoi = (fn) => { subs.add(fn); return () => subs.delete(fn); };
globalThis.addEventListener?.('storage', (e) => { if (e.key === KHOA) { mem = null; bao(dangChon()); } });   // đổi ở tab khác

export const giongUrl = (file, giong = dangChon()) => (giong === 'ke' ? file.replace(/(^|\/)audio\/(?=(vi|en)\/)/, '$1audio/ke/') : file);

// Danh sách địa chỉ để thử, theo thứ tự. bases: tiền tố thay cho "audio/" (URL R2), '' = cùng máy chủ. chiGiong: không lùi sang giọng kia (nút nghe thử).
export function nguon(file, { bases = [''], giong = dangChon(), chiGiong = false } = {}) {
  const list = chiGiong ? [giong] : [giong, ...GIONG.filter((g) => g !== giong)];
  return list.flatMap((g) => bases.map((b) => ({ giong: g, url: b ? b + giongUrl(file, g).replace(/^audio\//, '') : giongUrl(file, g) })));
}
// Máy chủ có thể trả HTML 200 thay cho tệp thiếu: chỉ nhận phản hồi là âm thanh.
export const laAmThanh = (r) => r.ok && /audio|octet/.test(r.headers.get('content-type') || 'audio');
// fetch bản đầu tiên dùng được → { res, giong, url } | null. R2 trả 404 không có CORS thì fetch ném lỗi: bắt và thử địa chỉ kế.
export async function taiGiong(file, { init, ...opt } = {}) {
  for (const n of nguon(file, opt)) {
    try { const res = await fetch(n.url, init); if (laAmThanh(res)) return { res, ...n }; } catch { /* thử tiếp */ }
  }
  return null;
}

const manifests = {};
// Mốc câu {d, m, p?} của đúng giọng đang phát: audio/ke/<lang>/manifest.json hoặc audio/<lang>/manifest.json (null nếu chưa có).
export async function mocCau(file, giong) {
  const x = /(?:^|\/)audio\/(vi|en)\/([^/]+)\.mp3$/.exec(file); if (!x) return null;
  const url = giongUrl(file, giong).replace(/[^/]+$/, 'manifest.json');
  manifests[url] ||= fetch(url).then((r) => { if (!r.ok) throw new Error(); return r.json(); }).catch(() => { delete manifests[url]; return {}; });
  return (await manifests[url])?.[x[2]] || null;
}

const VIET_TAT = /(?:^|\s)(?:[A-ZĐ]|Mr|Mrs|Ms|Dr|St|Mt|Capt|No)\.$/;
// Tách câu đúng như scripts/shared/giong_text.py (mốc trong manifest tính theo các câu này).
export function cau(text) {
  const out = [];
  for (const s of String(text).trim().split(/(?<=[.!?…])\s+/)) {
    const d = s.replace(/^["'“‘]+/, '').charAt(0), moi = /\d/.test(d) || d !== d.toLowerCase();
    if (out.length && (VIET_TAT.test(out[out.length - 1]) || !moi)) out[out.length - 1] += ' ' + s; else if (s) out.push(s);
  }
  return out;
}
// chia [tu, den] theo số chữ; nghi: các chỗ nghỉ đo được trong câu (ms) → ranh mẩu bám vào chỗ nghỉ gần nhất (≤1 s)
const chiaDeu = (parts, tu, den, nghi = []) => {
  const tot = parts.reduce((n, p) => n + p.length + 1, 0); let acc = 0, truoc = tu - 1;
  return parts.map((p, i) => {
    let at = tu + (acc / tot) * (den - tu); acc += p.length + 1;
    const gan = i && nghi.filter((x) => x > truoc && Math.abs(x - at) <= 1000).sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0];
    if (gan) at = gan; truoc = at; return [at, p];
  });
};
// Lịch phụ đề [[ms, chữ]]. Có mốc khớp (đủ số câu, đúng thời lượng) thì theo mốc câu; không thì chia theo số chữ. chia(t): cắt chữ thành các mẩu hiển thị.
export function phuDe(text, ms, moc, chia) {
  const c = moc?.m ? cau(text) : [];
  if (c.length && c.length === moc.m.length && Math.abs(moc.d * 1000 - ms) < 600) return c.flatMap((s, i) => chiaDeu(chia(s), moc.m[i][0] * 1000, moc.m[i][1] * 1000,
    moc.p?.[i]?.map((x) => x * 1000)));
  return chiaDeu(chia(text), 0, ms);
}

export const SOM = 0.1;   // hiện phụ đề sớm hơn giọng 0,1 s
// Chạy lịch [[ms, chữ]] theo đồng hồ giay() (giây kể từ lúc bắt đầu tiếng, vd ctx.currentTime - lúc start): đồng hồ đứng thì phụ đề đứng. Trả hàm dừng.
export function chayPhuDe(lich, giay, hien) {
  let i = 0, id = 0;
  const tick = () => {
    const t = giay() + SOM; let j = i; while (j < lich.length && lich[j][0] / 1000 <= t) j++;
    if (j > i) { i = j; hien(lich[j - 1][1], j - 1); }
    if (i >= lich.length) clearInterval(id);
  };
  id = setInterval(tick, 20); tick();
  return () => clearInterval(id);
}
