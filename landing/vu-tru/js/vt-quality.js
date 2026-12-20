// Bậc chất lượng: 0 Thấp, 1 Vừa, 2 Cao, 3 Cực. Đoán theo GPU + đo fps; tự hạ khi fps<45. Phát `vt:quality` {tier, level}.
// Ghi đè: ?q=low|mid|high|ultra (khoá, không tự hạ) hoặc vt:settings.quality ('auto'|'low'|'mid'|'high'|'ultra'|0..3).
const NAMES = ['low', 'mid', 'high', 'ultra'];
const TABLE = [
  { dpr: 1, bloom: false, stars: 0.35, seg: 32, ca: 0, grain: 0.35, msaa: 0, flare: false },
  { dpr: 1.25, bloom: false, stars: 0.7, seg: 48, ca: 0.3, grain: 0.7, msaa: 4, flare: true },
  { dpr: 1.5, bloom: true, stars: 1, seg: 64, ca: 0.5, grain: 1, msaa: 4, flare: true },
  { dpr: 2, bloom: true, stars: 1, seg: 96, ca: 0.5, grain: 1, msaa: 4, flare: true },
];
const subs = []; let level = 1, locked = false, auto = true, startT = 0, acc = 0, n = 0, max = 3;
export const isPhone = () => Math.min(innerWidth, innerHeight) <= 600;

function guess(gl) {
  let s = '';
  try { const e = gl.getExtension('WEBGL_debug_renderer_info'); s = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; } catch (x) { /* bỏ qua */ }
  s = String(s).toLowerCase(); let g;
  if (/swiftshader|llvmpipe|software|basic render/.test(s)) g = 0;
  else if (/apple m\d|apple gpu/.test(s) && !isPhone()) g = 3;
  else if (/rtx|radeon rx|geforce gtx 1[0-9]{3}|arc|apple m/.test(s)) g = 3;
  else if (/adreno \(?[3-5]|mali-[gt][3-6]|powervr/.test(s)) g = 0;
  else g = 2;
  if (isPhone()) g = Math.min(g, 1); // điện thoại: tối đa Vừa mặc định (người dùng có thể chọn cao hơn)
  return g;
}
function emit() { dispatchEvent(new CustomEvent('vt:quality', { detail: { tier: NAMES[level], level } })); subs.forEach(f => f(level)); }
export function setLevel(l, lock) { l = Math.max(0, Math.min(3, l | 0)); if (lock) { locked = true; auto = false; } if (l !== level) { level = l; emit(); } }
export const getLevel = () => level;
export const cfg = () => TABLE[level];
export const onQuality = f => { subs.push(f); };
export function parseTier(v) { const i = NAMES.indexOf(String(v)); return i >= 0 ? i : (/^[0-3]$/.test(String(v)) ? +v : -1); }

export function initQuality(gl) {
  const q = new URLSearchParams(location.search).get('q'), forced = parseTier(q);
  max = guess(gl); level = forced >= 0 ? forced : max;
  if (forced >= 0) { locked = true; auto = false; }
  startT = performance.now();
  addEventListener('vt:settings', e => {
    const v = e.detail && e.detail.quality; if (v == null || forced >= 0) return; // ?q= trên URL thắng cài đặt
    if (v === 'auto') { locked = false; auto = true; max = guess(gl); setLevel(max); return; }
    const t = parseTier(v); if (t >= 0) setLevel(t, true);
  });
  try { const s = JSON.parse(localStorage.getItem('vt-set') || '{}'); const t = parseTier(s.quality); if (t >= 0 && forced < 0) { level = t; locked = true; auto = false; } } catch (x) { /* bỏ qua */ }
  setTimeout(emit, 0); return level;
}
// gọi mỗi khung: tự hạ bậc nếu trung bình 1.5 giây < 45 fps (bỏ 1.5 giây đầu để shader biên dịch xong)
export function tickQuality(dt) {
  if (!auto || locked || performance.now() - startT < 2500) return;
  acc += dt; n++;
  if (acc >= 1.5) { const fps = n / acc; acc = 0; n = 0; if (fps < 45 && level > 0) { level--; emit(); } }
}
