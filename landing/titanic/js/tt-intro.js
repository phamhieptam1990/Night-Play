// Màn mở màn điện ảnh (lần đầu mỗi phiên + "Xem lại màn mở đầu" trong menu): đen → sương/biển đêm → "RMS Titanic" hiện chậm → máy quay bay thấp rồi kéo lên lộ cả con tàu.
// Màn đầu là cổng "Chạm để bắt đầu" (cử chỉ đầu tiên mở âm thanh); mô hình 3D tải song song, giữ tối tới khi sẵn sàng. Chạm/Esc/Bỏ qua = vào xem tự do. Giảm chuyển động: 2 khung tĩnh cross-fade qua đen.
// Cách dùng (tt-main.js): const intro = createIntro({ root }); intro.progress(v); intro.modelReady(); intro.attach(scene); intro.play() để xem lại.
// Bỏ qua: ?nointro, trình tự động hoá (navigator.webdriver, trừ khi ?intro), ?scene= ?go= ?walkdbg= ?wreck= ?cam= ?dbg. Đồng bộ với đoạn script trong index.html (class tt-intro-pend).
import { h } from './tt-dom.js';
import { S, onChange } from './tt-state.js';
import { it } from './tt-intro-i18n.js';
import { showTitle } from './tt-cine-title.js';
import { createAudio } from './tt-voyage-audio.js';
import { DUR, sm, finalPose, poseAt, stillPose } from './tt-intro-cam.js';

const SEEN = 'tt-intro-seen', html = document.documentElement, RDUR = 6.8;
export const markSeen = () => { try { sessionStorage.setItem(SEEN, '1'); } catch { /* riêng tư */ } };

export function createIntro({ root }) {
  let scene = null, hasModel = false, started = false, running = false, clock = 0, frozen = false, F = null, prevTod = null, fired = {}, skipEarly = false, audio = null, shiftTo = 0, shift = 0;
  let wake; const ready = new Promise((r) => { wake = r; });
  const check = () => { if (scene && hasModel) wake(); };
  const cover = h('i', { class: 'tt-in-cover', 'aria-hidden': 'true' }), mist = h('i', { class: 'tt-in-mist', 'aria-hidden': 'true' }, h('b'), h('b'));
  const bar = h('i', { class: 'tt-in-bar', 'aria-hidden': 'true' }, h('i'));
  const go = h('button', { class: 'tt-in-go', type: 'button', onclick: () => begin(false) });
  const skip = h('button', { class: 'tt-in-skip', type: 'button', onclick: () => (running ? finish(true) : begin(false, true)) });
  const el = h('div', { class: 'tt-intro', role: 'dialog', 'aria-modal': 'true', 'data-phase': 'gate', hidden: true }, cover, mist, go, bar, skip);
  const texts = () => {
    el.setAttribute('aria-label', it('a11y')); skip.textContent = it('skip'); skip.setAttribute('aria-label', it('skipA'));
    go.replaceChildren(h('span', { class: 'tt-in-year' }, it('year')), h('span', { class: 'tt-in-name' }, it('title')), h('span', { class: 'tt-in-mk' }, it('mark')),
      h('span', { class: 'tt-in-hint' }, started && !running ? it('wait') : it('tap')));
  };
  onChange((p) => { if ('lang' in p) texts(); });
  el.addEventListener('click', (e) => { if (el.dataset.phase === 'gate' && !skip.contains(e.target)) begin(false); });   // chạm bất kỳ đâu ở cổng cũng bắt đầu
  texts(); root.append(el);
  if (html.classList.contains('tt-intro-pend')) { el.hidden = false; html.classList.add('tt-intro-on'); go.focus({ preventScroll: true }); }
  const reduced = () => html.dataset.ttMotion === 'reduce', portrait = () => innerHeight > innerWidth;

  async function begin(replay, skipNow) {
    if (started) { if (skipNow) skipEarly = true; return; }
    started = true; skipEarly = !!skipNow; markSeen(); el.dataset.phase = 'wait'; texts();
    if (!replay) await Promise.race([ready, new Promise((r) => setTimeout(r, 20000))]);
    if (!scene) { started = false; el.hidden = true; html.classList.remove('tt-intro-on', 'tt-intro-pend'); return; }   // cảnh 3D không dựng được: bỏ cổng
    run();
  }
  function run() {
    running = true; fired = {}; clock = 0; el.hidden = false; el.dataset.phase = 'run'; html.classList.remove('tt-intro-pend'); html.classList.add('tt-intro-on');
    cover.style.transition = mist.style.transition = 'none'; cover.style.opacity = mist.style.opacity = '1';
    scene.camera.cancel(); scene.camera.go('side', true); F = finalPose(scene); prevTod = S.tod; scene.setTod('night'); scene.tod.setMoon(true);
    const dk = root.querySelector('.tt-dock'); shiftTo = dk ? (innerHeight - dk.getBoundingClientRect().top + 6 - 54) / 2 : 0; shift = 0;
    scene.ext.drive = drive; scene.ext.hold = true;
    if (skipEarly) { finish(true); return; }
    addEventListener('pointerdown', tap, true); addEventListener('keydown', key, true);
    if (S.audio !== false) { audio = createAudio(); audio.start(); }
  }
  const tap = () => finish(true), key = (e) => { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); finish(true); } };
  const title = (dur) => showTitle({ kicker: it('kicker'), title: it('title'), sub: it('sub'), mood: 'calm', dur });
  function drive(dt, reduce) {
    if (!running) return; const cam = scene.cam; if (!frozen) clock += dt; const t = clock, red = reduce || reduced();
    let pose, cv, ms;
    if (red) {
      pose = stillPose(F, t < 5 ? 0 : 1, portrait()); cv = t < 4.6 ? 1 - sm(0.5, 1.3, t) : t < 5.2 ? sm(4.6, 5.2, t) : 1 - sm(5.2, 6.0, t); ms = 0.5 * (1 - sm(0.5, 3, t));
      if (!fired.t && t >= 1) { fired.t = 1; title(3500); }
      if (t >= RDUR) { finish(false); return; }
    } else {
      pose = poseAt(F, t, portrait()); cv = 1 - sm(0.5, 3.8, t); ms = 1 - sm(1.2, 7.8, t);
      if (!fired.h && t >= 2.2 && audio) { fired.h = 1; audio.horn(2.2); }
      if (!fired.t && t >= 2.6) { fired.t = 1; title(5200); }
      if (t >= DUR) { finish(false); return; }
    }
    cover.style.opacity = cv.toFixed(3); mist.style.opacity = Math.max(0, ms).toFixed(3);
    cam.position.set(pose.p[0], Math.max(2.5, pose.p[1]), pose.p[2]); cam.lookAt(pose.l[0], pose.l[1], pose.l[2]);
    const ks = red ? (t > 5.2 ? 1 : 0) : sm(DUR * 0.62, DUR, t); shift += (shiftTo * ks - shift) * 0.2;
    const c = scene.renderer.domElement, w = c.clientWidth, hh = c.clientHeight; cam.setViewOffset(w, hh, 0, shift, w, hh); cam.updateProjectionMatrix();
  }
  function finish(skipped) {
    if (!running) return; running = false; removeEventListener('pointerdown', tap, true); removeEventListener('keydown', key, true);
    dispatchEvent(new Event('tt-cine-clear')); audio?.stop(); audio = null;
    scene.ext.drive = null; scene.ext.hold = false; scene.camera.go('side', true); if (prevTod && prevTod !== 'night') scene.setTod(prevTod);
    scene.resetView(); started = false;
    cover.style.transition = mist.style.transition = 'opacity .7s'; cover.style.opacity = mist.style.opacity = '0';
    html.classList.remove('tt-intro-on'); html.classList.add('tt-intro-fade');
    setTimeout(() => { html.classList.remove('tt-intro-fade'); if (!running) { el.hidden = true; el.dataset.phase = 'gate'; texts(); } }, 800);
    window.dispatchEvent(new CustomEvent('tt:intro-end', { detail: { skipped: !!skipped } }));
  }
  const api = {
    attach(s) { scene = s; check(); }, modelReady() { hasModel = true; check(); },
    progress(v) { bar.firstChild.style.transform = 'scaleX(' + v.toFixed(3) + ')'; },
    play() { if (running || started || !scene) return false; begin(true); return true; },
    fail() { started = false; el.hidden = true; html.classList.remove('tt-intro-on', 'tt-intro-pend'); },
    skip: () => finish(true), isRunning: () => running,
    freeze(t) { frozen = true; if (t != null) clock = t; }, get clock() { return clock; }
  };
  window.__ttIntro = api;
  return api;
}
