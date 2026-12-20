// Cảnh 'walk': đi bộ ngôi thứ nhất. Đăng ký qua __vt.scenes.register. vt:go {scene:'walk', id:'sao-hoa'|'mat-trang'|'halong', from?}.
// id thiên thể -> địa hình thật NASA (vt-terrain-scene); 'halong' -> cảnh dựng nghệ thuật, lái thuyền (vt-halong). Thoát: vt:back -> về thẻ thiên thể / quốc gia.
// Phát vt:scene {scene:'walk', id}, vt:walk-info {name, sim, ...}, vt:walk-stat (4 lần/giây). Nghe vt:walk-axis/vt:walk-jump (lớp UI), vt:back (chặn xử lý mặc định).
import { GRADES } from './vt-post.js';
import { getLevel, onQuality } from './vt-quality.js';
import { createInput } from './vt-walk-input.js';
import { createWalker } from './vt-walk-phys.js';
import { createWalkSound } from './vt-walk-sound.js';
import { hasTerrain } from './vt-terrain.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
GRADES.halong = { shadow: [0.92, 0.97, 1.06], high: [1.06, 1.0, 0.94], exp: 1.1, sat: 1.08, con: 1.1, vig: 0.4 };
export const isWalkable = (id) => id === 'halong' || hasTerrain(id);

export function initWalk(vt) {
  if (window.__vtWalk) return window.__vtWalk;
  const { scenes } = vt, canvas = document.getElementById('vt-canvas'), input = createInput(canvas), sound = createWalkSound(); let wxm = null, ctx = null, world = null, ctl = null, from = null, id = null, bz = false, tStat = 0, last = { dt: 0.016, t: 0 };
  const emit = vt.emit, tier = () => Math.min(3, Math.max(0, getLevel()));
  const aspectFov = () => (innerWidth / innerHeight < 0.85 ? 84 : 70);
  const unlock = () => sound.unlock(); addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });

  scenes.register('walk', {
    async enter(c, d) {
      ctx = c; id = d.id || 'halong'; from = d.from || (id === 'halong' ? 'country' : 'body'); bz = true; c.setBusy(true); c.fade(true); await sleep(c.motion() ? 380 : 0);
      try {
        if (id === 'halong') world = (await import('./vt-halong.js')).createHalong(vt, tier());
        else world = await (await import('./vt-terrain-scene.js')).createTerrainScene(vt, id, tier());
      } catch (e) { console.error('walk', e); c.fade(false); c.setBusy(false); bz = false; scenes.leave(); backTo(); return; }
      ctl = world.control ? world.control(input) : createWalker(world, {}); world.camera.fov = aspectFov(); world.camera.updateProjectionMatrix();
      c.setState('walk'); c.post.grade(world.grade, true); input.on = true;
      sound.unlock(); sound.bed(world.bed || 'mars'); ctl.apply(world.camera); world.update(0.016, 0, ctl.s);
      emit('vt:scene', { scene: 'walk', id }); emit('vt:walk-info', { id, name: world.label, sim: !!world.sim, kind: world.kind || 'terrain', g: world.cfg ? world.cfg.g : 9.81, source: world.source });
      if (id === 'halong') import('./vt-fx-weather-live.js').then((m) => { wxm = m; if (world) m.attachWalk(world, 20.95, 107.08); }).catch(() => {}); // thời tiết thật Hạ Long
      await sleep(120); c.fade(false); bz = false; // giữ busy=true khi đang đi bộ: vt-main bỏ qua vt:back mặc định (nó đăng ký trước bộ nghe của cảnh này), cảnh tự xử lý
    },
    exit(c) { if (wxm) wxm.detach(); input.on = false; emit('vt:walk-axis', { x: 0, y: 0 }); sound.stop(); if (world) { world.dispose(); world = null; } ctl = null; c.post.grade('neutral', true); c.fade(false); c.setBusy(false); bz = false; document.body.classList.remove('vt-cine-on'); },
    update(dt, t, c) {
      if (!world || !ctl) return; last = { dt, t }; const s = ctl.step(dt, input, c.motion()); ctl.apply(world.camera); world.update(dt, t, s);
      if (s.step) sound.step(world.stepKind || 'mars', 0.6 + Math.random() * 0.3); if (s.landed > 0.1) sound.step(world.stepKind || 'mars', 0.8 + s.landed);
      const a = c.R.size.w / c.R.size.h; if (Math.abs(world.camera.aspect - a) > 1e-3) { world.camera.aspect = a; world.camera.fov = aspectFov(); world.camera.updateProjectionMatrix(); }
      tStat += dt; if (tStat > 0.25) { tStat = 0; emit('vt:walk-stat', { dist: Math.round(s.dist), air: !!s.air, edge: s.edge, speed: Math.hypot(s.vx || 0, s.vz || 0), heading: ((-(s.yaw || 0) * 180 / Math.PI) % 360 + 360) % 360, h: s.y }); }
    },
    render(c) { if (!world) return false; if (world.preRender) world.preRender(c.R.renderer, world.camera, last.t); c.post.render(world.scene, world.camera, null, last.t, last.dt); return true; },
  });
  function backTo() {
    const f = from; ctx.setBusy(false);
    if (f === 'country') dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'country', id: 'VNM' } }));
    else { ctx.pano.st.lock = false; vt.cine.helmet.hide(); dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'body', id: id } })); }
  }
  addEventListener('vt:back', async (e) => {
    if (scenes.active !== 'walk' || !ctx) return; e.stopImmediatePropagation(); if (bz) return; bz = true; ctx.setBusy(true); ctx.fade(true); await sleep(ctx.motion() ? 380 : 0); await scenes.leave(); bz = false; backTo();
  });
  onQuality(() => world && world.setTier && world.setTier(tier()));
  window.__vtWalk = { go: (i, f) => dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'walk', id: i, from: f } })), get world() { return world; }, get ctl() { return ctl; }, input, sound };
  const hm = /^walk-(halong|sao-hoa|mat-trang)$/.exec(location.hash.slice(1)); // #walk-halong: mở thẳng (kiểm/chụp)
  if (hm) { const w = setInterval(() => { const L = document.getElementById('vt-load'); if (L && !L.classList.contains('vt-done')) return; clearInterval(w); setTimeout(() => window.__vtWalk.go(hm[1]), 400); }, 300); }
  return window.__vtWalk;
}
