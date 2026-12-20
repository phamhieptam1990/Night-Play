// Chụp khung hình hiện tại ở độ phân giải cao: nâng DPR một lần (vt-renderer đọc window.__vtShotDpr), đợi vài khung, sao chép canvas WebGL
// NGAY sau khi vẽ (vòng vẽ gọi window.__vtAfterFrame) nên không cần preserveDrawingBuffer. Xong trả DPR về như cũ.
export const RATIO = { film: 2.39, square: 1, story: 9 / 16 };
// vùng cắt (căn giữa) có tỉ lệ r nằm trong w x h
export function cropRect(w, h, r) { const cw = w / h > r ? h * r : w, ch = w / h > r ? h : w / r; return { x: (w - cw) / 2, y: (h - ch) / 2, w: cw, h: ch }; }
export function grab() {
  const canvas = document.getElementById('vt-canvas');
  return new Promise((ok) => {
    const prev = window.__vtShotDpr, cw = canvas.clientWidth || innerWidth, chh = canvas.clientHeight || innerHeight;
    const k = Math.max(1, Math.min(3, 4096 / Math.max(cw, chh)));
    let n = 0, done = false;
    const finish = (c) => { if (done) return; done = true; window.__vtAfterFrame = null; window.__vtShotDpr = prev; dispatchEvent(new Event('resize')); ok(c); };
    window.__vtShotDpr = k; dispatchEvent(new Event('resize'));
    window.__vtAfterFrame = () => {
      if (++n < 4) return;
      try { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); finish(c); } catch (e) { finish(null); }
    };
    setTimeout(() => finish(null), 9000);
  });
}
// tiếng màn trập tổng hợp (Web Audio, không tệp); chỉ khi Âm thanh bật
export function shutterSound() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = new A(), n = c.createBuffer(1, c.sampleRate * 0.12, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.018));
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.8; g.gain.value = 0.5;
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(); setTimeout(() => c.close(), 400);
  } catch (e) { /* không có âm thanh */ }
}
