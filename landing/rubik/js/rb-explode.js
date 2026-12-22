/* Chế độ "Bóc": 26 mảnh tách ra khỏi nhau (cạnh/góc/tâm) rồi gom lại. Giữ yên 2 ngón ~0.5 s trên khối (thả = gom lại) hoặc nút "Bóc" (bật/tắt).
 * Mảnh tách theo hướng từ tâm, góc xa hơn cạnh, cạnh xa hơn tâm. Giảm chuyển động: nhảy thẳng, không tween.
 * API: RB.explode = { toggle(), set(bool), isOn() }. Nút: #rb-peel (aria-pressed). */
const HOLD_MS = 500, MOVE_PX = 8, SPREAD = 0.5, ZOOM_OUT = 0.45;

export function createExplode(scene, canvas, btn) {
  let target = 0, e = 0, off = null, z0 = 1;
  let pos = [];
  const load = () => { const sc = 3 / scene.cube.N; pos = scene.cube.cubies.map((c) => ({ g: c.group, p: c.pos.map((v) => v * sc), k: 1 + c.stickers.length * 0.12 })); };   // sau khi đổi cỡ khối: refresh()
  load();
  function place() {
    pos.forEach((o) => o.g.position.set(o.p[0] * (1 + e * SPREAD * o.k), o.p[1] * (1 + e * SPREAD * o.k), o.p[2] * (1 + e * SPREAD * o.k)));
    scene.setView({ zoom: z0 * (1 + ZOOM_OUT * e) }); scene.frame(); }
  function run() {
    if (off) return;
    off = scene.addTicker((dt) => {
      const d = target - e;
      if (scene.reduce || Math.abs(d) < 0.003) { e = target; place(); off(); off = null; return false; }
      e += d * Math.min(1, dt * 9); place(); return true;
    });
  }
  function set(v) {
    if (v && e < 0.01) z0 = scene.view.zoom;
    target = v ? 1 : 0; if (btn) { btn.setAttribute('aria-pressed', String(!!v)); btn.setAttribute('aria-label', v ? 'Gom khối lại' : 'Bóc khối ra từng mảnh'); }
    scene.hold(700); run(); dispatchEvent(new CustomEvent('rb:explode'));
  }
  // giữ yên 2 ngón
  const d = new Map(); let timer = 0, held = false;
  const cancel = () => { clearTimeout(timer); timer = 0; };
  canvas.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse') return;
    d.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY });
    if (d.size === 2) { cancel(); timer = setTimeout(() => { timer = 0; held = true; set(true); }, HOLD_MS); } else cancel();
  }, true);
  canvas.addEventListener('pointermove', (ev) => {
    const p = d.get(ev.pointerId); if (!p) return; p.x = ev.clientX; p.y = ev.clientY;
    if (timer && Math.hypot(p.x - p.x0, p.y - p.y0) > MOVE_PX) cancel();
  }, true);
  const up = (ev) => { if (!d.delete(ev.pointerId)) return; cancel(); if (held && d.size < 2) { held = false; set(false); } };
  canvas.addEventListener('pointerup', up, true); canvas.addEventListener('pointercancel', up, true);
  if (btn) btn.addEventListener('click', () => set(target < 0.5));
  const api = { toggle: () => set(target < 0.5), set, isOn: () => target > 0.5, refresh() { load(); if (e > 0) place(); } };
  window.RB.explode = api; return api;
}
