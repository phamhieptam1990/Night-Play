// Địa chỉ mp3 lời kể: đọc data/cdn.json {audio: "<URL R2>/"} (ghi bởi scripts/daiduong/audio-r2.js sau khi đẩy lên R2); rỗng/không có = phát từ audio/ cùng máy chủ.
// audioPrep() gọi sớm (khi khởi động) để audioList() chạy đồng bộ trong cử chỉ bấm (iOS cần play() ngay trong cử chỉ).
// audioList(file): [{giong, url}] theo thứ tự thử: giọng đang chọn → giọng kia; trong mỗi giọng R2 → cùng máy chủ (xem landing/giong-ke/).
import { nguon } from '../../giong-ke/giong-ke.js';
let base = '', ready = null;
export const audioPrep = () => (ready ||= fetch('data/cdn.json').then((r) => (r.ok ? r.json() : {})).then((d) => { base = d.audio || ''; }).catch(() => {}));
// ?v= : lời và mp3 đổi ngày 24/12 mà giữ tên tệp, R2 đặt bộ nhớ đệm "immutable" 1 năm → đổi địa chỉ để trình duyệt không phát bản cũ
const V = '?v=20261224';
export const audioList = (file, opt) => nguon(file, { bases: base ? [base, ''] : [''], ...opt }).map((n) => (n.url.startsWith('http') ? { ...n, url: n.url + V } : n));
