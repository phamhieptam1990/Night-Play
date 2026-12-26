// Địa chỉ mp3 lời kể: đọc data/cdn.json {audio: "<URL R2>/"} (ghi bởi scripts/titanic/audio-r2.js sau khi đẩy lên R2); rỗng = phát từ audio/ cùng máy chủ.
// R2 lỗi/404 thì tự rơi về bản trong audio/ (mp3 vẫn được deploy kèm). Chọn giọng + thứ tự lùi: ../../giong-ke/giong-ke.js.
// API: audioFetch('audio/vi/x.mp3', {init, giong, chiGiong}) -> Promise<{res, giong, url} | null>.
import { taiGiong } from '../../giong-ke/giong-ke.js';

let base = null;
const getBase = () => (base ||= fetch('data/cdn.json').then((r) => (r.ok ? r.json() : {})).then((d) => d.audio || '').catch(() => ''));
export async function audioFetch(file, opt = {}) {
  const b = await getBase();
  return taiGiong(file, { ...opt, bases: b ? [b, ''] : [''] });
}
