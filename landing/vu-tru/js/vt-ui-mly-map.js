// Bản đồ nhỏ tròn góc dưới (cảnh Mapillary): "Phố" = vị trí các ảnh quanh bạn (±150 m, hướng Bắc lên); "Đất nước" = đường biên nước từ geo có sẵn. Hình quạt = hướng nhìn.
import { loadDetail, topoGeoms, geomPolys } from './vt-countries-data.js';

const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
export function createMlyMap(canvas) {
  const st = { mode: 'local', photo: null, nbs: [], trail: [], bearing: 0, polys: null, iso: null }, ctx = canvas.getContext('2d'); let W = 96;
  const fit = () => { const w = canvas.clientWidth || 96, d = Math.min(2, devicePixelRatio || 1); if (canvas.width !== Math.round(w * d)) { canvas.width = canvas.height = Math.round(w * d); } W = w; ctx.setTransform(canvas.width / w, 0, 0, canvas.width / w, 0, 0); };
  const cone = (x, y, r) => { const a = (st.bearing - 90) * Math.PI / 180, s = 0.55; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a - s, a + s); ctx.closePath(); ctx.fillStyle = css('--tint-ink'); ctx.globalAlpha = 0.38; ctx.fill(); ctx.globalAlpha = 1; };
  const dot = (x, y, r, c, ring) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill(); if (ring) { ctx.lineWidth = 2; ctx.strokeStyle = ring; ctx.stroke(); } };
  function draw() {
    fit(); const p = st.photo; ctx.clearRect(0, 0, W, W); if (!p) return; const c = W / 2, ink = css('--label'), tint = css('--tint-ink'), cell = css('--cell');
    ctx.fillStyle = cell; ctx.globalAlpha = 0.9; ctx.fillRect(0, 0, W, W); ctx.globalAlpha = 1;
    if (st.mode === 'local') {
      const R = 150, k = (W / 2 - 6) / R, kx = 111320 * Math.cos(p.ll[1] * Math.PI / 180), P = (ll) => [c + (ll[0] - p.ll[0]) * kx * k, c - (ll[1] - p.ll[1]) * 110574 * k];
      ctx.strokeStyle = css('--label-3'); ctx.lineWidth = 1; [R / 3, 2 * R / 3].forEach((r) => { ctx.beginPath(); ctx.arc(c, c, r * k, 0, 7); ctx.stroke(); });
      if (st.trail.length > 1) { ctx.beginPath(); st.trail.forEach((q, i) => { const [x, y] = P(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.strokeStyle = tint; ctx.lineWidth = 2.4; ctx.stroke(); }
      st.nbs.forEach((n) => { const [x, y] = P(n.ll); dot(x, y, 3.4, ink, cell); }); cone(c, c, W * 0.34); dot(c, c, 5, tint, cell);
    } else if (st.polys) {
      let x0 = 999, x1 = -999, y0 = 999, y1 = -999; st.polys.forEach((poly) => poly[0].forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
      const kx = Math.cos(((y0 + y1) / 2) * Math.PI / 180), s = (W - 16) / Math.max((x1 - x0) * kx, y1 - y0, 0.01), P = ([x, y]) => [W / 2 + (x - (x0 + x1) / 2) * kx * s, W / 2 - (y - (y0 + y1) / 2) * s];
      ctx.beginPath(); st.polys.forEach((poly) => poly.forEach((r) => r.forEach((q, i) => { const [x, y] = P(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); })));
      ctx.fillStyle = css('--tint-bg'); ctx.fill('evenodd'); ctx.strokeStyle = tint; ctx.lineWidth = 1.2; ctx.stroke(); const [x, y] = P(p.ll); cone(x, y, 14); dot(x, y, 4.2, ink, cell);
    }
    ctx.fillStyle = ink; ctx.font = '700 9px -apple-system, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('N', c, 11); // chấm Bắc
  }
  async function loadCountry(iso) {
    if (!iso || st.iso === iso) return; st.iso = iso; st.polys = null; const d = await loadDetail(iso); if (!d || st.iso !== iso) return;
    const g = topoGeoms(d.topo, 'c').find((x) => x.id === iso); st.polys = g ? geomPolys(d.topo, g) : null; if (st.mode === 'country') draw();
  }
  return { st, draw, loadCountry, toggle() { st.mode = st.mode === 'local' ? 'country' : 'local'; draw(); return st.mode; } };
}
