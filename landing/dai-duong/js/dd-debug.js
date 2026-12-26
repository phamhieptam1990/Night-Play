// ?debug=1: bảng nhỏ góc trái trên: số tam giác mỗi khung (hiện tại / cao nhất), số lệnh vẽ, fps, DPR, ngân sách. window.__ddStats để kiểm bằng máy.
import { t } from '../../kham-pha/engine/js/kp-state.js';

export function initDebug(scene) {
  if (new URLSearchParams(location.search).get('debug') !== '1') return;
  const el = document.createElement('div'); el.className = 'dd-debug'; document.body.append(el);
  const st = (window.__ddStats = { max: 0, tris: 0, calls: 0, fps: 0 });
  let n = 0, t0 = performance.now();
  scene.R.onTick(() => {
    const i = scene.R.info(); st.tris = i.triangles; st.calls = i.calls; st.max = Math.max(st.max, i.triangles); n++;
    const now = performance.now();
    if (now - t0 > 500) { st.fps = Math.round((n * 1000) / (now - t0)); n = 0; t0 = now;
      const q = scene.R.quality;
      el.textContent = `${t('dd.debug')}: ${(st.tris / 1000).toFixed(1)}k (max ${(st.max / 1000).toFixed(1)}k / ${q.maxTris / 1000}k)\n`
        + `calls ${st.calls} · ${st.fps} fps · dpr ${q.dpr().toFixed(2)} · d${q.degrade}`; }
  });
}
