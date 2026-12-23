/* rb-scan-cam.js - camera cho quét khối: mở luồng (camera sau điện thoại, lùi về camera bất kỳ như webcam máy tính), đổi camera,
 * lấy mẫu N×N ô trong khung ngắm (trung vị vùng giữa ô), đo vạch đen giữa các ô (để biết đang có khối thật), dò ổn định.
 * Mọi thứ xử lý trong máy, không gửi ảnh đi đâu. API: openCamera(video, deviceId?) · stopStream(s) · listCameras() · sampleFrame(video, rect, canvas) · Stable. */
const med = (a) => { a.sort((x, y) => x - y); return a[a.length >> 1]; };
const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

export async function openCamera(video, deviceId) {
  const md = navigator.mediaDevices;
  if (!md || !md.getUserMedia) throw Object.assign(new Error('unsupported'), { code: 'unsupported' });
  const size = { width: { ideal: 1280 }, height: { ideal: 720 } };
  const tries = deviceId ? [{ deviceId: { exact: deviceId }, ...size }, { ...size }]
    : [{ facingMode: { ideal: 'environment' }, ...size }, { ...size }, true];
  let stream = null, err = null;
  for (const v of tries) {
    try { stream = await md.getUserMedia({ video: v, audio: false }); break; } catch (e) { err = e; if (e && e.name === 'NotAllowedError') break; }
  }
  if (!stream) throw err || new Error('no camera');
  video.muted = true; video.setAttribute('playsinline', ''); video.setAttribute('muted', ''); video.srcObject = stream;
  await video.play().catch(() => {});
  const tr = stream.getVideoTracks()[0], st = (tr.getSettings && tr.getSettings()) || {}, label = (tr.label || '').toLowerCase();
  const fm = st.facingMode;
  // hình hiển thị lật gương cho webcam trước (chỉ phần hiển thị; dữ liệu ảnh gốc luôn đúng hướng nhìn từ ngoài vào mặt khối)
  const mirror = fm ? fm === 'user' : !/back|rear|environment|sau/.test(label) && !MOBILE;
  return { stream, mirror, deviceId: st.deviceId || null };
}
export function stopStream(s) { if (s) s.getTracks().forEach((t) => t.stop()); }
export async function listCameras() {
  try { return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput'); } catch (e) { return []; }
}

/* rect = vuông khung ngắm trong toạ độ điểm ảnh của video; n = số ô mỗi cạnh (3 mặc định, 2/4/5 cho khối N×N).
 * Trả { cells:[n*n][r,g,b], gap: tỉ lệ độ sáng vạch/ô }. Mỗi ô đọc vùng giữa bằng 1/3 cạnh ô (bỏ viền). */
export function sampleFrame(video, rect, cv, n = 3) {
  const C = n === 3 ? 30 : 24, N = n * C, r = Math.round(C / 3), o0 = Math.floor((C - r) / 2);
  cv.width = N; cv.height = N;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(video, rect.x, rect.y, rect.s, rect.s, 0, 0, N, N);
  const d = g.getImageData(0, 0, N, N).data, cells = [];
  let lumCell = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const ch = [[], [], []];
    for (let y = i * C + o0; y < i * C + o0 + r; y++) for (let x = j * C + o0; x < j * C + o0 + r; x++) { const o = (y * N + x) * 4; ch[0].push(d[o]); ch[1].push(d[o + 1]); ch[2].push(d[o + 2]); }
    const p = [med(ch[0]), med(ch[1]), med(ch[2])]; cells.push(p); lumCell += 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2];
  }
  lumCell /= n * n;
  let lg = 0, m = 0;   // vạch giữa ô: hai cột quanh mỗi ranh giới (chỉ dọc theo các ô) và hàng tương ứng
  for (let b = 1; b < n; b++) for (const a of [b * C - 1, b * C]) for (let t = 4; t < N - 4; t++) {
    if (t % C < 4 || t % C > C - 4) continue;
    for (const o of [(t * N + a) * 4, (a * N + t) * 4]) { lg += 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2]; m++; }
  }
  const gap = lumCell > 1 ? (lg / m) / lumCell : 1;
  return { cells, gap, lum: lumCell };
}

/* Dò ổn định: các ô gần như không đổi trong ms mili giây và có vạch đen giữa ô */
export class Stable {
  constructor(ms = 500, tol = 18) { this.ms = ms; this.tol = tol; this.h = []; }
  reset() { this.h = []; }
  push(s, t) {
    this.h.push({ t, s }); while (this.h.length && t - this.h[0].t > this.ms + 150) this.h.shift();
    const first = this.h[0];
    if (this.h.length < 4 || t - first.t < this.ms) return 0;
    const solid = s.gap < 0.8 || s.lum < 70 ? 1 : 0;   // có khối thật: vạch nhựa đen tối hơn ô
    for (const f of this.h) for (let k = 0; k < s.cells.length; k++) for (let c = 0; c < 3; c++) if (Math.abs(f.s.cells[k][c] - s.cells[k][c]) > this.tol) return 0;
    return solid ? 2 : 1;   // 2 = chụp được · 1 = ổn định nhưng chưa thấy khối
  }
}
export const diff = (a, b) => { let m = 0; for (let k = 0; k < a.length; k++) for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(a[k][c] - b[k][c])); return m; };
