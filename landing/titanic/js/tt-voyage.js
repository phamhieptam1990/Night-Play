// Điều khiển phim "Chuyến đi đầu tiên" (Belfast → Southampton → Cherbourg → Queenstown → hải trình → Đại Tây Dương → tảng băng) và chế độ đêm không trăng có tảng băng.
// Phim chiếm camera qua scene.ext.drive; kết thúc thì trả về xem tự do. Giảm chuyển động: mỗi cảnh là ảnh tĩnh + chú thích, tự bấm Trước/Sau.
import * as THREE from 'three';
import { S, onChange } from './tt-state.js';
import { buildPorts } from './tt-ports.js';
import { createIceberg } from './tt-iceberg.js';
import { iceMist, horizonHaze } from './tt-iceberg-fx.js';
import { makeShot } from './tt-voyage-cam.js';
import { createAudio } from './tt-voyage-audio.js';
import { createVoyageUi } from './tt-voyage-ui.js';
import { PRESETS } from './tt-cam.js';
import { initArchive } from './tt-archive-boot.js';
import { createStage } from './tt-hull-stage.js';

const BERG_AT = [340, 0, 62], SEEN = 'tt-vy-seen';
Object.assign(PRESETS, {                                                          // góc "gần sát" xem chi tiết thép/boong (phím 5-8 khi không chiếu phim)
  zbow: { yaw: 0.55, pitch: 0.04, dist: 48, t: [118, 13, 0], nofit: true },
  zplate: { yaw: 1.5, pitch: 0.03, dist: 14, t: [40, 6, 0], nofit: true }, zstern: { yaw: 3.45, pitch: 0.05, dist: 50, t: [-118, 12, 0], nofit: true },
  zfunnel: { yaw: 1.05, pitch: 0.07, dist: 52, t: [27, 30, 0], nofit: true }, zdeck: { yaw: 1.3, pitch: 0.3, dist: 36, t: [42, 19, 0], nofit: true }
});
const ZKEYS = { 5: 'zbow', 6: 'zstern', 7: 'zfunnel', 8: 'zdeck' };
PRESETS.berg = { yaw: -2.35, pitch: 0.1, dist: 0, t: [150, 16, 40] };            // góc nhìn từ mạn trái phía đuôi, qua mũi tới tảng băng (chế độ Đêm định mệnh)

export function initVoyage({ root, scene, closeSheet }) {
  let shift = 0, shTo = 0, acc = 0, data = null, env = null, shots = [], idx = -1, t = 0, paused = false, running = false, hornAt = 0, sc = null, prevTod = null, lastReduce = null, raf = 0;
  const ext = scene.ext, audio = createAudio(), mobile = scene.q.mobile, { arch } = initArchive({ root, scene }), stage = createStage(scene);
  const reduced = () => document.documentElement.dataset.ttMotion === 'reduce';
  const ensureEnv = () => {
    if (env) return env;
    const ports = buildPorts(mobile), berg = createIceberg(THREE, { detail: mobile ? 12 : 22, height: 26, width: 86 }), mist = iceMist(THREE, mobile ? 30 : 48), haze = horizonHaze(THREE);
    berg.position.set(...BERG_AT); berg.visible = mist.object.visible = haze.object.visible = false; mist.object.position.set(BERG_AT[0] * 0.6, 0, 0);
    scene.scene.add(ports.group, berg, mist.object, haze.object); return (env = { ports, berg, mist, haze });
  };
  const mistScale = () => { if (env) env.mist.setScale(scene.renderer.domElement.height, scene.cam.fov); };
  const nightFx = (on) => { const e = ensureEnv(); e.berg.visible = e.mist.object.visible = e.haze.object.visible = on; e.berg.userData.setLight(on ? 1 : 0); mistScale(); };
  const envTick = (time) => { if (!env) return; mistScale(); env.ports.tick(time); env.berg.visible && env.berg.userData.tick(time); env.mist.tick(time); };
  const ui = createVoyageUi(root, { start: () => start(), end: () => finish(), step: (d) => go(idx + d), toggle: () => setPaused(!paused),
    sound: () => { audio.setMuted(!audio.isMuted()); ui.setSound(audio.isMuted()); } });
  const setPaused = (p) => { paused = p; ui.setPaused(p); };
  function go(i) {
    if (!data || i < 0) return; if (i >= data.scenes.length) { finish(); return; }
    idx = i; sc = data.scenes[i]; t = 0; hornAt = 0; const e = ensureEnv();
    scene.setTod(sc.tod); scene.tod.setMoon(sc.moon !== false); e.ports.show(sc.place);
    scene.sea.mesh.position.y = e.ports.seaY(sc.place); stage.set(!!sc.bare); nightFx(!!sc.berg); e.haze.object.visible = sc.tod === 'night';
    ui.scene(sc, i, data.scenes.length); arch.begin(sc.id, i, sc.grade, sc.hold);
    window.dispatchEvent(new CustomEvent('tt:voyage-scene', { detail: { id: sc.id, idx: i } }));
  }
  function drive(dt, reduce, timeS) {
    if (!sc) return;
    if (reduce !== lastReduce) { lastReduce = reduce; ui.setReduce(reduce); }
    if (!paused && !reduce) t += dt;
    if (t >= sc.dur) { if (reduce) t = sc.dur * 0.5; else { go(idx + 1); if (!running) return; } }
    const u = reduce ? 0.5 : Math.min(1, t / sc.dur);
    shots[idx].apply(scene.cam, u, scene.cam.aspect); scene.sea.u.uFlow.value = reduce ? 0 : timeS * 11.3 * sc.flow;
    acc += dt; if (acc > 0.25) { acc = 0; shTo = Math.max(0, ui.inset() - 56) / 2; }
    shift += (shTo - shift) * (reduce ? 1 : Math.min(1, dt * 8)); const cv = scene.renderer.domElement, w = cv.clientWidth, hh = cv.clientHeight;
    scene.cam.setViewOffset(w, hh, 0, shift, w, hh); scene.cam.updateProjectionMatrix();
    envTick(timeS); ui.progress(reduce ? 1 : u); arch.update(t, reduce);
    if (sc.horn && hornAt < sc.horn.length && t >= sc.horn[hornAt]) { hornAt++; audio.horn(); }
  }
  async function start() {
    if (running || root.classList.contains('tt-walking') || scene.nav?.travel?.busy()) return;
    if (!data) { try { data = await (await fetch(new URL('../data/voyage.json', import.meta.url))).json(); } catch { return; } shots = data.scenes.map((s) => makeShot(s.cam)); }
    try { localStorage.setItem(SEEN, '1'); } catch { /* riêng tư */ }
    closeSheet(); running = true; shift = shTo = 0; acc = 1; prevTod = S.tod; audio.start(); ui.setSound(audio.isMuted()); setPaused(false); ui.open(); ui.setReduce(reduced());
    ext.drive = drive; ext.hold = true; scene.resetView(); go(0);
  }
  function finish() {
    if (!running) return; running = false; sc = null; idx = -1; window.dispatchEvent(new CustomEvent('tt:voyage-scene', { detail: { id: null } })); ext.drive = null; ext.hold = false;
    audio.stop(); ui.close(); arch.end();
    env.ports.show('none'); scene.sea.mesh.position.y = 0; stage.set(false); nightFx(false); scene.tod.setMoon(true); scene.setTod(prevTod || S.tod); scene.camera.go('side', true); scene.resetView();
  }
  const key = (e) => {
    if (!running) { if (ZKEYS[e.key] && !e.target.closest?.('input,textarea') && !root.classList.contains('tt-walking') && root.dataset.sheet !== '1') scene.camera.go(ZKEYS[e.key]); return; }
    if (e.key === 'Escape') { e.stopPropagation(); finish(); } else if (e.key === 'ArrowRight') go(idx + 1); else if (e.key === 'ArrowLeft') go(idx - 1);
    else if (e.key === ' ' && !/^BUTTON$/.test(e.target.tagName) && !reduced()) { e.preventDefault(); setPaused(!paused); }
  };
  document.addEventListener('keydown', key, true);
  onChange((p) => { if ('lang' in p) { ui.texts(); sc && ui.scene(sc, idx, data.scenes.length); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && running) setPaused(true); });
  // Chế độ Đêm định mệnh (tab "Đêm định mệnh"): đêm không trăng, tảng băng, sương băng, đường chân trời; rời thì trả lại thiết lập
  let night = false, nightPrev = null;
  const loop = () => { if (!night) return; envTick(performance.now() / 1000); raf = requestAnimationFrame(loop); };
  const nightMode = (on) => {
    if (running || on === night) return; night = on;
    if (on) { nightPrev = S.tod; nightFx(true); scene.tod.setMoon(false); scene.setTod('night'); scene.camera.go('berg'); raf = requestAnimationFrame(loop); }
    else { cancelAnimationFrame(raf); nightFx(false); scene.tod.setMoon(true); scene.setTod(nightPrev || S.tod); scene.camera.go('side'); }
  };
  if (!(() => { try { return localStorage.getItem(SEEN); } catch { return '1'; } })() && !new URLSearchParams(location.search).has('walkdbg')) {
    setTimeout(() => { if (!running && root.dataset.sheet !== '1') { ui.hint(true); setTimeout(() => ui.hint(false), 7000); } }, 2500);
  }
  return { start, finish, nightMode, go, seek: (u) => { if (sc) t = u * sc.dur; }, pause: () => setPaused(true), isRunning: () => running, env: ensureEnv };
}
