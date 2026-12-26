// Đạo diễn phim từng loài: mở (ngay trong cử chỉ bấm) → màn mờ tới nơi quay → dựng chủ thể →
// chuỗi cú máy → vòng chậm; chỉ thoát khi người xem muốn về.
// Hai giai đoạn: 'intro' (chỉ tiêu đề) → tiêu đề tan hẳn → 'story' (chỉ lời kể + phụ đề). Không bao giờ hiện cùng lúc.
// Thế giới chỉ truyền cấu hình (xem README.md của engine, mục "Phim từng loài").
import { S, t, tr, onLang } from '../js/kp-state.js';
import { SHOTS } from './kp-cine-shots.js';
import { createRig } from './kp-cine-rig.js';
import { createStage } from './kp-cine-stage.js';
import { loadSubject } from './kp-cine-subject.js';
import { createPhoto } from './kp-cine-photo.js';
import { createStory, createMute } from './kp-cine-story.js';
import { createCineUI } from './kp-cine-ui.js';
import { bindHistory, bindKeys } from './kp-cine-nav.js';
import { classes } from './kp-cine-cls.js';

const NO_EXTRAS = { has: () => false, sounding: () => false, stop() {}, toggle() {}, setFilmCredits() {} };

export function createCine({ root, scene, species, narr, card, extras = NO_EXTRAS }, config) {
  const { THREE, camera, quality, onTick } = scene.R;
  const { ns, strings, planOf, world, photos = {} } = config;
  const mark = config.historyKey, event = config.event, c = classes(ns), { muted, setMuted } = createMute(config.muteKey);
  const rig = createRig(THREE, camera), stage = createStage(THREE, scene.R.scene, camera, config.stage), story = createStory(narr, config.narrPrefix);
  let sp = null, plan = null, subject = null, gen = 0, shot = 0, clock = 0, total = 0, veil = 0, veilTo = 0, opener = null, freeze = null, ready = false;
  let exitK = 1, view = null, phase = 'load', auto = false, react = null, cap = null;
  const home = { fov: 55, near: 0.1, far: 400, ...config.home };   // máy quay của cảnh chung, trả lại khi thoát
  // cờ trên <html>: CSS ẩn giao diện trang trong lúc phim chạy
  const flag = (on) => {
    for (const k of new Set(['kp', ns || 'kp'])) {
      if (on) document.documentElement.setAttribute(`data-${k}-cine`, '1'); else document.documentElement.removeAttribute(`data-${k}-cine`);
    }
  };
  const still = () => S.reduceMotion;
  const ui = createCineUI(root, {
    close: () => api.close(), step: (n) => api.step(n),
    mute() {
      const m = !muted(); setMuted(m);
      if (m) story.hush(); else if (phase === 'story') story.begin(true); else story.prime();
    },
    say() {
      if (story.playing()) { story.stop(); return; }
      if (!ready) return;
      quiet(); setMuted(false); extras.stop(); story.begin(true);
    },
    sound() { quiet(); story.stop(); extras.toggle(sp); },
    info() { extras.stop(); quiet(); card.open(sp); },
    tap(x, y) { if (ready && subject) react?.filmTap(x, y); },
    hello() { if (ready && subject) react?.filmReact(); },
    grab(on) { rig.user.dragging = on; if (!on) rig.user.idle = 0; },
    drag(dx, dy) { if (view) photo.drag(dx, dy); else rig.drag(dx, dy); },
    zoom(f) { if (view) photo.zoom(f); else rig.zoom(f); }
  }, { ns, strings });
  const photo = createPhoto(ui.photo, photos, ns);
  // ghi công trong thẻ: mô hình riêng của phim và ảnh chụp
  extras.setFilmCredits((s) => {
    const p = planOf(s), meta = p.model && scene.store.meta[p.model];
    const shots = !p.model && photos[s.id] ? photos[s.id].map((x) => ({ ...x, label: strings.cine + '.photoLabel' })) : [];
    return [...(meta ? [{ ...meta, label: strings.model3d }] : []), ...shots];
  }, (s) => { const n = planOf(s).note; return n ? tr(n) : ''; });

  // ghi công / "mô hình minh hoạ" chỉ ở giai đoạn giới thiệu (và trong thẻ Thông tin)
  function note() {
    const p = view && photo.current;
    if (p) return t(strings.cine + '.photo', { who: p.author, lic: p.license }) + (p.note ? ' · ' + tr(p.note) : '');
    return plan.note ? tr(plan.note) : '';
  }
  // bỏ qua giới thiệu mà không tự kể
  function quiet() { if (phase !== 'intro') return; phase = 'story'; ui.title.hide(); ui.el.classList.remove('kp-titled'); }
  // tiêu đề đã tan hẳn: tới lượt lời kể
  function tell(token) {
    if (token !== gen || !sp || phase !== 'intro') return;
    phase = 'story'; ui.el.classList.remove('kp-titled'); story.begin(auto && !muted());
  }
  function setShot(i) {
    shot = Math.min(i, plan.seq.length); clock = 0; rig.cut(); rig.user.yaw = rig.user.pitch = 0; rig.user.zoom = 1;
    if (subject?.ref) subject.ref.visible = plan.seq[shot] === 'scale';
    const group = ['wide', 'pass', 'track', 'top'].includes(plan.seq[shot] || 'loop');
    subject?.mates.forEach((m) => { m.visible = group; });
  }
  async function show(next) {
    const token = ++gen;
    sp = next; plan = planOf(sp);
    if (S.kid && sp.kidCalm) plan = { ...plan, calm: true, seq: [], scaleRef: false };   // chế độ bé: chỉ một vòng chậm, từ xa
    ready = false; phase = 'load'; freeze = null; rig.reset(); total = 0;
    react?.reset(); cap = null;
    subject?.dispose(); subject = null; stage.leave(); view = null; photo.close();
    ui.title.hide(); ui.el.classList.remove('kp-titled'); world.reset();
    story.set(sp);
    veil = veilTo = 1; ui.species(sp); ui.veil(1, config.veilText(plan, sp));
    world.enter(plan, sp);
    const started = performance.now();
    let made = null;
    try { made = await loadSubject(THREE, scene.store, sp, plan, { mobile: quality.mobile }, config.models); } catch (e) { console.warn('phim:', sp.id, e.message); }
    await new Promise((ok) => setTimeout(ok, Math.max(0, 650 - (performance.now() - started))));
    await world.floorReady(plan, () => token === gen);
    if (token === gen) world.ready(plan);   // môi trường nạp chậm (mở bằng #id) vẫn đúng sinh cảnh
    if (token !== gen) { made?.dispose(); return; }
    subject = made;
    if (subject) {
      stage.enter(subject, plan, scene.env, plan.depth);
      subject.glow(world.glow(plan, sp));
    } else if (photo.has(sp.id)) { photo.open(sp.id, tr(sp.name)); view = true; }
    setShot(0); veilTo = 0; ready = true;
    ui.el.classList.add('kp-titled'); ui.el.classList.toggle('kp-still', !!view);
    phase = 'intro';
    ui.title.show({ title: tr(sp.name), latin: sp.sci, line: config.titleLine(plan, sp), note: note(), hold: 4600, onDone: () => tell(token) });
  }
  // chỗ chừa cho thẻ tiêu đề (dọc: phía trên; ngang: bên trái), thu về êm khi thẻ tan
  // ease hai tầng: thẻ tan là khung bắt đầu trượt từ từ, không bật ngay ở tốc độ lớn nhất
  let above = 0, beside = 0, a1 = 0, b1 = 0;
  function frame(dt) {
    const r = ui.title.showing && !view ? ui.title.box.getBoundingClientRect() : null, wide = innerWidth > innerHeight && innerHeight <= 500;
    const k = total < 0.3 ? 1 : 1 - Math.exp(-dt * 3.2);
    a1 += ((r && !wide ? r.bottom : 0) - a1) * k; b1 += ((r && wide ? r.right : 0) - b1) * k;
    above += (a1 - above) * k; beside += (b1 - beside) * k;
    return ui.frame(above, beside, dt);
  }
  // đồng hồ của con vật = giây phim (total). Đừng dùng tham số `now` của cảnh: có khu truyền mili giây, nhịp sin thành nhiễu làm con vật run
  function tick(dt) {
    const motion = still() ? 0 : 1;
    total += dt;
    veil += Math.max(-dt * 1.6, Math.min(dt * 4.5, veilTo - veil)); ui.veil(veil);
    if (ready && subject) {
      const name = plan.seq[shot] || 'loop', def = SHOTS[name], held = rig.held || !!freeze;
      stage.update(dt, total, motion);
      subject.update(dt, total, motion || 0.12);
      if (!held) clock += dt;
      const dur = def.dur, u = freeze ? freeze.u : dur === Infinity ? 0 : still() ? (name === 'explore' ? 0.04 : 0.5) : Math.min(1, clock / dur);
      const f = frame(dt);
      aim(f, dt);
      const at = def.at(u, plan, still() || freeze ? (freeze ? freeze.u * 30 : 0) : clock);
      // loài cần hiện từ từ: máy quay đứng xa, bắt đầu xa hơn nữa rồi mới nhích lại
      if (plan.calm) at.fill *= still() ? 1.9 : 1.9 + 1.6 * Math.pow(Math.max(0, 1 - total / 9), 2);
      const dist = rig.place(at, subject, f, stage.floor, dt);
      world.camera(dist, plan, dt);
      if (!freeze && dur !== Infinity) {
        const nextDef = SHOTS[plan.seq[shot + 1] || 'loop'];
        if ((nextDef.cut === 'fade' || still()) && clock > dur - 0.28) veilTo = 0.92;
        if (clock >= dur) { setShot(shot + 1); veilTo = 0; }
      }
    } else if (ready && view) photo.update(dt, still(), rig.user.dragging);
    else if (!ready) aim(frame(dt), dt);
    // câu về tập tính chỉ hiện khi không có lời kể (không chen ngang)
    const line = story.current();
    if (cap && (cap.left -= dt) <= 0) cap = null;
    ui.subtitle(line || (cap && phase === 'story' && !story.running() && !story.playing() ? cap.make() : null));
    ui.state({ speaking: story.playing(), telling: story.playing() || (story.running() && !!line), canSay: story.has(), isMuted: muted(), hasReal: extras.has(sp), sounding: extras.sounding() });
  }
  // ống kính dài hơn cảnh chung (bớt méo), tâm nhìn dời vào phần màn còn trống
  let ox = 0, oy = 0;
  function aim(f, dt) {
    const fov = camera.aspect < 1 ? 46 : 36, k = total < 0.3 ? 1 : 1 - Math.exp(-dt * 5);
    ox += (f.ox - ox) * k; oy += (f.oy - oy) * k;
    camera.fov = fov; camera.near = Math.max(0.01, Math.min(0.1, (subject?.length || 1) * 0.04)); camera.far = 500;
    camera.setViewOffset(innerWidth, innerHeight, ox, oy, innerWidth, innerHeight);
  }
  const director = { update: tick };
  // chạm trúng chủ thể? điểm mẫu trên thân chiếu lên màn hình, cách ngón tay < 44 px
  function hit(cx, cy) {
    if (!subject) return false;
    const v = new THREE.Vector3(), p = subject.points;
    for (const body of [subject.root, ...subject.mates.filter((m) => m.visible)]) {
      body.updateWorldMatrix(true, false);
      for (let i = 0; i < p.length; i += 3) {
        v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(body.matrixWorld).project(camera);
        if (v.z < 1 && Math.hypot((v.x * 0.5 + 0.5) * innerWidth - cx, (-v.y * 0.5 + 0.5) * innerHeight - cy) < 44) return true;
      }
    }
    return false;
  }
  function teardown() {
    if (!sp) return;
    gen++; story.stop(); extras.stop();
    const was = sp; sp = null; card.close(); ready = false; freeze = null; cap = null; react?.reset();
    subject?.dispose(); subject = null; stage.leave(); view = null; photo.close();
    world.leave();
    camera.clearViewOffset(); Object.assign(camera, home); camera.updateProjectionMatrix();
    scene.setDirector(null); world.restore();
    flag(false); ui.hide(); exitK = 0;
    const el = opener?.isConnected && opener.offsetParent ? opener : document.getElementById('kp-canvas');
    el?.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent(event, { detail: { on: false, id: was.id } }));
  }
  // thoát phim: máy lùi ra êm (chạy sau máy quay của cảnh chung) kèm màn mờ tan
  const fade = document.createElement('div'); fade.className = c('cine-exit'); document.body.append(fade);
  onTick((dt) => {
    if (exitK >= 1) return;
    exitK = still() ? 1 : Math.min(1, exitK + dt / 1.3);
    const e = 1 - Math.pow(1 - exitK, 3);
    camera.position.z -= (1 - e) * 6; fade.style.opacity = String(Math.max(0, 1 - exitK * 1.8));
  });
  const history_ = bindHistory(teardown, mark);
  const api = {
    get active() { return !!sp; }, get species() { return sp; },
    // gọi đồng bộ từ cử chỉ bấm (gesture = true) để iOS cho phát lời kể
    open(next, { gesture = true } = {}) {
      if (!next) return;
      const first = !sp;
      if (!first && next.id === sp.id) return;
      if (first) { world.remember(); opener = document.activeElement; exitK = 1; fade.style.opacity = '0'; }
      extras.stop(); card.close(); story.stop();
      sp = next; story.set(sp);
      auto = gesture;
      if (gesture && !muted()) story.prime();
      scene.setDirector(director); flag(true); ui.show();
      history_.enter(next.id);
      show(next);
      if (first) ui.focus();
      window.dispatchEvent(new CustomEvent(event, { detail: { on: true, id: next.id } }));
    },
    // config.listOf(sp): nhóm mà trước/sau đi trong đó (vd loài 3D và loài chỉ có ảnh, fauna/kp-more.js); mặc định cả danh sách
    step(n) { if (!sp) return; const list = config.listOf?.(sp) || species, i = list.findIndex((x) => x.id === sp.id); api.open(list[(i + n + list.length) % list.length]); },
    close() { if (!sp) return; teardown(); history_.leave(); },
    toggleSay() { if (sp) ui.say(); },
    setReact(r) { react = r; },
    hit, target: () => (ready && subject ? subject.react : null),
    // make() → { text, trans }; hiện trong 'secs' giây nếu lúc đó không có lời kể
    caption(make, secs) { cap = { make, left: secs }; },
    // ?debug=1: chụp đúng từng cú máy
    debug: {
      open: (id) => api.open(species.find((x) => x.id === id), { gesture: false }),
      shot(i, u) {
        if (!subject) return false;
        const n = Math.max(0, Math.min(plan.seq.length, i));
        ui.title.hide(); above = beside = a1 = b1 = 0; ui.el.classList.remove('kp-titled');
        setShot(n); freeze = { u }; veil = veilTo = 0; return plan.seq[n] || 'loop';
      },
      close: () => api.close(),
      // khung chiếu màn hình của chủ thể 3D [x0, y0, x1, y1] (px) và id mô hình thật đang hiện — script kiểm dùng
      box() {
        if (!subject) return null;
        const v = new THREE.Vector3(), p = subject.points, o = [1e9, 1e9, -1e9, -1e9];
        subject.root.updateWorldMatrix(true, false); camera.updateMatrixWorld();
        for (let i = 0; i < p.length; i += 3) {
          v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(subject.root.matrixWorld).project(camera);
          const x = (v.x * 0.5 + 0.5) * innerWidth, y = (-v.y * 0.5 + 0.5) * innerHeight;
          o[0] = Math.min(o[0], x); o[1] = Math.min(o[1], y); o[2] = Math.max(o[2], x); o[3] = Math.max(o[3], y);
        }
        return o.map(Math.round);
      },
      get model() { return subject?.meta.speciesId || null; },
      get state() { return { ready, phase, id: sp?.id, mode: subject ? '3d' : view ? 'photo' : 'none', seq: plan ? [...plan.seq, 'loop'] : [], shot, clock }; }
    }
  };
  onLang(() => { if (!sp) return; const again = story.playing(); story.rebuild(); ui.species(sp); ui.title.hide(); if (again) story.begin(true); });
  bindKeys(api, card);
  if (new URLSearchParams(location.search).get('debug') === '1') window.__cine = api.debug;
  return api;
}
