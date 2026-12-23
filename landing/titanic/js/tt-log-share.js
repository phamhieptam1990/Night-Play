// Thẻ chia sẻ "Tôi đã đi Titanic": vẽ bằng canvas ngay trên máy (1080x1350), Web Share nếu có, không thì tải về. Không gửi dữ liệu đi đâu.
import { ta } from './tt-act-i18n.js';
import { count } from './tt-log-store.js';

export function makeCard(info) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#0a1626'); g.addColorStop(1, '#02060a'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = 'rgba(100,210,255,.5)'; x.lineWidth = 6; x.beginPath(); x.arc(540, 360, 190, 0, Math.PI * 2); x.stroke(); x.lineWidth = 3; x.beginPath();
    x.arc(540, 360, 160, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#e8f4ff'; x.textAlign = 'center'; x.font = '700 120px -apple-system, system-ui, sans-serif'; x.fillText('RMS', 540, 340);
    x.font = '700 64px -apple-system, system-ui, sans-serif'; x.fillText('TITANIC', 540, 420);
  x.font = '700 74px -apple-system, system-ui, sans-serif'; wrap(x, info.title, 540, 700, 900, 88);
  x.font = '600 52px -apple-system, system-ui, sans-serif'; x.fillStyle = '#64d2ff';
  [[info.zones, ta('log.zonesN')], [info.acts, ta('log.actsN')], [info.items, ta('log.itemsN')]].forEach(([n, l], i) => { const cx = 210 + i * 330; x.font = '700 120px -apple-system, system-ui, sans-serif'; x.fillText(String(n), cx, 960); x.font = '500 42px -apple-system, system-ui, sans-serif'; x.fillStyle = '#b9c7d6'; x.fillText(l, cx, 1020); x.fillStyle = '#64d2ff'; });
  x.fillStyle = '#7d8c9c'; x.font = '500 38px -apple-system, system-ui, sans-serif'; x.fillText('nightplay.vn/titanic', 540, 1250); return c;
}
function wrap(x, text, cx, y, max, lh) { const words = text.split(' '); let line = '', yy = y; for (const w of words) { const t = line ? line + ' ' + w : w;
  if (x.measureText(t).width > max && line) { x.fillText(line, cx, yy); line = w; yy += lh; } else line = t; } x.fillText(line, cx, yy); }
export function cardInfo(roleName) { return { title: roleName ? ta('log.card') + ' · ' + roleName : ta('log.card'), zones: count('zone'), acts: count('act'), items: count('item') }; }
export async function shareCard(info) {
  const c = makeCard(info), blob = await new Promise((ok) => c.toBlob(ok, 'image/png')); if (!blob) return null; const f = new File([blob], 'titanic-nightplay.png', { type: 'image/png' });
  try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: info.title }); return 'shared'; } } catch (e) { if (e?.name === 'AbortError') return 'cancel'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'saved';
}
