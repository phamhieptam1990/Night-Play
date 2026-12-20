// Cảnh 'mly': đứng trong ảnh 360° Mapillary, mũi tên đi sang ảnh kề (chuyển mượt), phát trạng thái cho UI qua sự kiện vt:mly-*.
import * as THREE from 'three';
import { createArrows, dirOf } from './vt-mly-arrows.js';
import { neighborsOf, prefetch, originalUrl, MlyError } from './vt-mly-api.js';

const dvec = new THREE.Vector3(), RAD = Math.PI / 180, PMIN = -0.61; // nhìn xuống tối đa ~35° để khỏi thấy mui xe
export const alignOf = (p) => -p.compass * RAD; // quay quả cầu để tâm ảnh trùng hướng la bàn
const yawOf = (bearing) => Math.PI / 2 - bearing * RAD;

export function createMlyScene(vt, hooks) {
  const emit = vt.emit; let wxm = null, ctx = null, arrows = null, cur = null, nbs = [], trail = [], from = null, tapped = null, moving = false, lastB = -999, lastT = 0, lastDt = 0.016, tier = 'mid', tex = null;
  addEventListener('vt:quality', (e) => { tier = (e.detail && e.detail.tier) || tier; });
  addEventListener('vt:shot-hide', (e) => { if (arrows && cur) arrows.show(!(e.detail && e.detail.on)); }); // chế độ chụp ảnh (S5): ẩn mũi tên đi
  const loadTex = (url) => new Promise((ok, no) => { new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, () => no(new MlyError('net'))); });
  const info = (p) => ({ id: p.id, ll: p.ll, compass: p.compass, creator: p.creator, at: p.at, seq: p.seq });
  const publish = () => emit('vt:mly-photo', { photo: info(cur), neighbors: nbs.map((n) => ({ id: n.id, ll: n.ll, bearing: n.bearing, dist: n.dist })), trail: trail.slice(-30), from });
  function warm() { nbs.slice(0, 3).forEach((n) => prefetch(n.url)); }
  async function upgrade(p) { // bậc Cao/Cực: thay bằng ảnh lớn hơn (tối đa 4096/8192 ngang), không nháy
    if (tier !== 'high' && tier !== 'ultra') return;
    try {
      const u = await originalUrl(p.id); if (!u || !cur || cur.id !== p.id) return; const W = Math.min(tier === 'ultra' ? 8192 : 4096, ctx.R.renderer.capabilities.maxTextureSize || 4096);
      const bmp = await createImageBitmap(await (await fetch(u)).blob(), { resizeWidth: W, resizeHeight: W / 2, resizeQuality: 'high' });
      if (!cur || cur.id !== p.id) { bmp.close(); return; } const cv = document.createElement('canvas'); cv.width = W; cv.height = W / 2; cv.getContext('2d').drawImage(bmp, 0, 0); bmp.close();
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ctx.pano.setTex(t, 'mly:' + p.id, alignOf(p));
    } catch (e) { /* giữ ảnh 2048 */ }
  }
  async function relist(p) { try { nbs = await neighborsOf(p); } catch (e) { nbs = []; emit('vt:mly-error', { kind: e instanceof MlyError ? e.kind : 'net' }); } arrows.set(nbs); }
  async function step(n) {
    if (moving || !cur) return; moving = true; arrows.show(false); emit('vt:mly-moving', { on: true });
    try {
      const [t, list] = await Promise.all([loadTex(n.url), neighborsOf(n).catch((e) => { emit('vt:mly-error', { kind: e.kind || 'net' }); return []; })]);
      await ctx.pano.cross(t, 'mly:' + n.id, alignOf(n), dirOf(n.bearing), ctx.motion() ? 650 : 0);
      cur = n; nbs = list; trail.push(n.ll); if (wxm) wxm.move(n.ll[1], n.ll[0]); arrows.set(nbs); publish(); warm(); upgrade(n);
    } catch (e) { emit('vt:mly-error', { kind: e.kind || 'net' }); } finally { arrows.show(true); moving = false; emit('vt:mly-moving', { on: false }); }
  }
  // chạm (không kéo) trên canvas -> chọn mũi tên
  const cv = document.getElementById('vt-canvas'); let dn = null;
  cv.addEventListener('pointerdown', (e) => { if (!cur) return; dn = e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
  cv.addEventListener('pointerup', (e) => {
    if (!cur || !dn || ctx.scenes.active !== 'mly') return; const d = dn; dn = null;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 9 || performance.now() - d.t > 500) return;
    const r = cv.getBoundingClientRect(), n = arrows.pick(e.clientX - r.left, e.clientY - r.top, r.width, r.height, ctx.pano.camera); if (n) step(n);
  });
  addEventListener('vt:mly-step', (e) => { const n = nbs.find((x) => x.id === (e.detail || {}).id); if (n) step(n); }); // UI/test: đi bằng id
  addEventListener('vt:gyro', (e) => { if (ctx && ctx.scenes.active === 'mly') ctx.pano.setGyro(!!(e.detail && e.detail.on)).then((ok) => emit('vt:gyro-state', { on: !!ok })); });
  vt.scenes.register('mly', {
    async enter(c, d) {
      ctx = c; arrows = arrows || createArrows(c.pano); cur = d.photo; tex = d.tex; from = d.from || null; trail = [cur.ll]; nbs = d.neighbors || [];
      c.sys.showOnly(null); c.sys.setBeltVisible(false); c.setState('pano'); c.pano.st.pMin = PMIN; c.pano.setTex(tex, 'mly:' + cur.id, alignOf(cur));
      c.pano.st.yaw = yawOf(d.heading != null ? d.heading : nbs.length ? nbs[0].bearing : cur.compass); c.pano.st.pitch = 0.04; c.pano.st.fov = 75; c.pano.st.vy = c.pano.st.vp = 0;
      arrows.set(nbs); arrows.show(true); emit('vt:scene', { scene: 'pano', id: from || 'MLY' }); publish(); warm(); upgrade(cur);
      if (!nbs.length) relist(cur);
      import('./vt-fx-weather-live.js').then((m) => { wxm = m; if (cur) m.attachPano(c.pano, cur.ll); }).catch(() => {}); // thời tiết thật phủ lên 360°
    },
    exit(c) {
      cur = null; if (wxm) wxm.detach(); if (arrows) arrows.show(false); c.pano.setGyro(false); c.pano.reset(); c.setState('body'); emit('vt:gyro-state', { on: false }); emit('vt:mly-end', {});
    },
    update(dt, t, c) {
      lastDt = dt; if (!arrows) return; arrows.update(t, c.motion());
      const dv = c.pano.camera.getWorldDirection(dvec), b = ((Math.atan2(-dv.z, -dv.x) / RAD) % 360 + 360) % 360;
      if (Math.abs(b - lastB) > 1.2 && t - lastT > 0.08) { lastB = b; lastT = t; emit('vt:mly-view', { bearing: b }); }
    },
    render(c) { c.pano.update(lastDt, c.motion()); c.R.renderer.setRenderTarget(null); c.R.renderer.render(c.pano.scene, c.pano.camera); return true; }
  });
  return { get moving() { return moving; }, get cur() { return cur; }, get from() { return from; }, get nbs() { return nbs; }, loadTex };
}
