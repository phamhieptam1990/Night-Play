// Gốc tài nguyên nặng (mp3 giọng đọc, ảnh 360° pano) trên R2. Đọc từ data/config.json (voiceBase, panoBase); localhost dùng tệp local.
// Nạp bằng import ở vt-voice.js và vt-countries-data.js (top-level await: chạy xong trước khi các tệp đó dùng).
const local = /^(localhost|127\.0\.0\.1|\[::1\]|(192\.168|10)\.[\d.]+)$/.test(location.hostname) || new URLSearchParams(location.search).has("local");
if (!local) {
  try {
    const c = await fetch('data/config.json').then((r) => r.json());
    if (c.voiceBase && !window.__vtVoiceBase) window.__vtVoiceBase = c.voiceBase;
    if (c.panoBase && !window.__vtPanoBase) window.__vtPanoBase = c.panoBase;
  } catch (e) { /* không có cấu hình: dùng tệp cùng nguồn */ }
}
// Đường dẫn pano từ panos.json ('img/pano/X.webp') -> URL thật
export const panoUrl = (p) => (window.__vtPanoBase && /^img\/pano\//.test(p)) ? window.__vtPanoBase + p.slice(9) : p;
