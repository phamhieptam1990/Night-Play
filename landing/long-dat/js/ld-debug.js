// ?debug=1: bảng nhỏ góc trái trên (tam giác mỗi khung, lệnh vẽ, fps) + window.__ldStats.
// ?gallery=1: bày mọi mô hình .glb thành lưới để kiểm hướng mũi/trục đứng bằng ảnh (from, n chọn đoạn).
import { t } from '../../kham-pha/engine/js/kp-state.js';

export function initDebug(scene) {
  const q = new URLSearchParams(location.search);
  if (q.get('gallery') === '1') gallery(scene);
  if (q.get('debug') !== '1') return;
  const el = document.createElement('div');
  el.className = 'ld-debug';
  document.body.append(el);
  const st = (window.__ldStats = { max: 0, tris: 0, calls: 0, fps: 0 });
  let n = 0,
    t0 = performance.now();
  scene.R.onTick(() => {
    const i = scene.R.info();
    st.tris = i.triangles;
    st.calls = i.calls;
    st.max = Math.max(st.max, i.triangles);
    n++;
    const now = performance.now();
    if (now - t0 > 500) {
      st.fps = Math.round((n * 1000) / (now - t0));
      n = 0;
      t0 = now;
      const k = scene.R.quality;
      el.textContent = `${t('ld.debug')}: ${(st.tris / 1000).toFixed(1)}k (max ${(st.max / 1000).toFixed(1)}k / ${k.maxTris / 1000}k)\n` +
        `calls ${st.calls} · ${st.fps} fps · dpr ${k.dpr().toFixed(2)} · d${k.degrade}`;
    }
  });
}
async function gallery(scene) {
  const q = new URLSearchParams(location.search),
    from = +(q.get('from') || 0),
    n = +(q.get('n') || 17),
    all = Object.keys(scene.store.meta),
    ids = all.slice(from, from + n),
    cols = n <= 6 ? 3 : 6;
  scene.crowd.clear();
  scene.setAllow(() => false);
  scene.setPos(0);
  scene.store.pin(ids);
  const sc = cols === 3 ? 4.6 : 2.6,
    dx = cols === 3 ? 6.2 : 3.7,
    dy = cols === 3 ? 6 : 3.9;
  scene.store.onLoad(() => {
    ids.forEach((id, i) => {
      const m = scene.store.get(id);
      if (!m || m.holder.parent) return;
      m.holder.scale.setScalar(sc);
      m.holder.position.set(((i % cols) - (cols - 1) / 2) * dx, -Math.floor(i / cols) * dy + 1.5 - 1.5, 0);
      scene.R.scene.add(m.holder);
    });
  });
}
