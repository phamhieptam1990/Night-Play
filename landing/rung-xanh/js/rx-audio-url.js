// Địa chỉ mp3 lời kể: đọc data/cdn.json {audio: "<URL R2>/"} (ghi bởi scripts/rungxanh/audio-r2.js sau khi đẩy lên R2); rỗng/không có = phát từ audio/ cùng máy chủ.
// audioPrep() gọi sớm (khi khởi động) để audioUrl() chạy đồng bộ trong cử chỉ bấm (iOS cần play() ngay trong cử chỉ).
let base = '', ready = null;
export const audioPrep = () => (ready ||= fetch('data/cdn.json').then((r) => (r.ok ? r.json() : {})).then((d) => { base = d.audio || ''; }).catch(() => {}));
export const audioUrl = (file) => (base ? base + file.replace(/^audio\//, '') : file);
export const audioFallback = (file) => file;
