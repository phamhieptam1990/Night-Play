// Sự kiện phát âm chung với Vũ Trụ/Titanic: ai bắt đầu phát thì báo vt:media-play {src}; nguồn khác nghe thấy thì tự dừng.
export function announcePlay(src) { window.dispatchEvent(new CustomEvent('vt:media-play', { detail: { src } })); }
export function onOtherPlay(src, stop) { window.addEventListener('vt:media-play', (e) => { if (((e.detail || {}).src) !== src) stop(); }); }
