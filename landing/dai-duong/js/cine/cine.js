// Đạo diễn phim từng loài: mở (ngay trong cử chỉ bấm) → lặn tới độ sâu → dựng chủ thể →
// chuỗi cú máy → vòng chậm; chỉ thoát khi người xem muốn về.
// Hai giai đoạn: 'intro' (chỉ tiêu đề) → tiêu đề tan hẳn → 'story' (chỉ lời kể + phụ đề). Không bao giờ hiện cùng lúc.
import { S, t, tr, onLang } from '../../../kham-pha/engine/js/kp-state.js';
import { glowFactor } from '../dd-light.js';
import { planOf } from './cine-config.js';
import { SHOTS } from './cine-shots.js';
import { createRig } from './cine-rig.js';
import { createStage } from './cine-stage.js';
import { loadSubject } from './cine-subject.js';
import { createPhoto } from './cine-photo.js';
import { PHOTOS } from './cine-photos.js';
import { createStory, muted, setMuted } from './cine-story.js';
import { createCineUI } from './cine-ui.js';
import { zoneLine } from '../dd-title.js';
import { bindHistory, bindKeys } from './cine-nav.js';

export function createCine({ root, scene, species, narr, extras, card, ambient }) {
  const { THREE, camera, quality, onTick } = scene.R;
  const rig = createRig(THREE, camera), stage = createStage(THREE, scene.R.scene, camera), story = createStory(narr);
  let sp = null, plan = null, subject = null, gen = 0, shot = 0, clock = 0, total = 0, veil = 0, veilTo = 0, prevDepth = 12, opener = null, freeze = null, ready = false;
  let exitK = 1, view = null, baseDens = null, phase = 'load', auto = false, react = null, cap = null;
  const baseNear = scene.look?.uniforms?.uDdNear.value ?? 11;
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
  });
  const photo = createPhoto(ui.photo);
  // ghi công trong thẻ: mô hình riêng của phim và ảnh chụp
  extras.setFilmCredits((s) => {
    const c = planOf(s), meta = c.model && scene.store.meta[c.model];
    return [...(meta ? [{ ...meta, label: 'dd.model3d' }] : []), ...(!c.model && PHOTOS[s.id] ? PHOTOS[s.id].map((p) => ({ ...p, label: 'dd.cine.photoLabel' })) : [])];
  }, (s) => { const n = planOf(s).note; return n ? tr(n) : ''; });

  // ghi công / "mô hình minh hoạ" chỉ ở giai đoạn giới thiệu (và trong thẻ Thông tin)
  function note() {
    const p = view && photo.current;
    if (p) return t('dd.cine.photo', { who: p.author, lic: p.license }) + (p.note ? ' · ' + tr(p.note) : '');
    return plan.note ? tr(plan.note) : '';
  }
  // bỏ qua giới thiệu mà không tự kể
  function quiet() { if (phase !== 'intro') return; phase = 'story'; ui.title.hide(); ui.el.classList.remove('dd-titled'); }
  // tiêu đề đã tan hẳn: tới lượt lời kể
  function tell(token) {
    if (token !== gen || !sp || phase !== 'intro') return;
    phase = 'story'; ui.el.classList.remove('dd-titled'); story.begin(auto && !muted());
  }
  function setShot(i) {
    shot = Math.min(i, plan.seq.length); clock = 0; rig.user.yaw = rig.user.pitch = 0; rig.user.zoom = 1;
    if (subject?.diver) subject.diver.visible = plan.seq[shot] === 'scale';
    const group = ['wide', 'pass', 'track', 'top'].includes(plan.seq[shot] || 'loop');
    subject?.mates.forEach((m) => { m.visible = group; });
  }
  // vùng có đáy: chờ js/env dựng xong (tối đa 3,5 s) rồi mới đặt con vật
  async function floorReady(d, token) {
    if (['open', 'polar'].includes(plan.biome) || !(d < 40 || (d > 2200 && d < 2800) || d > 4000)) return;
    for (let i = 0; i < 35 && token === gen; i++) { scene.env?.settle?.(); if (scene.env?.heightAt(0, -5) != null) break; await new Promise((ok) => setTimeout(ok, 100)); }
  }
  // sinh cảnh + ánh nước hắt theo loài đang quay; null = trả cảnh chung về như cũ
  function biome(p) {
    scene.env?.biome?.(p?.biome); scene.look?.setBiome?.(p?.biome);
    const U = scene.look?.uniforms; if (U) U.uDdFill.value = !p ? 0 : p.depth < 200 ? 0.85 : 0;
    if (!p) scene.env?.cut?.(0);
  }
  async function show(next) {
    const token = ++gen;
    sp = next; plan = planOf(sp);
    if (S.kid && sp.kidCalm) plan = { ...plan, calm: true, seq: [], diver: false };   // chế độ bé: chỉ một vòng chậm, từ xa
    ready = false; phase = 'load'; freeze = null; rig.reset(); total = 0;
    react?.reset(); cap = null;
    subject?.dispose(); subject = null; stage.leave(); view = null; photo.close();
    ui.title.hide(); ui.el.classList.remove('dd-titled'); lampBack();
    story.set(sp);
    const m = Math.round(plan.depth).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US');
    veil = veilTo = 1; ui.species(sp); ui.veil(1, t('dd.cine.dive', { m }));
    ambient.setDepth(plan.depth); baseDens = null;
    biome(plan);
    scene.setDepth(plan.depth, false);
    if (plan.depth >= 6000) lampCool();
    const started = performance.now();
    let made = null;
    try { made = await loadSubject(THREE, scene.store, sp, plan, { mobile: quality.mobile }); } catch (e) { console.warn('phim:', sp.id, e.message); }
    await new Promise((ok) => setTimeout(ok, Math.max(0, 650 - (performance.now() - started))));
    await floorReady(plan.depth, token);
    if (token === gen) scene.env?.biome?.(plan.biome);   // env nạp chậm (mở bằng #id) vẫn đúng sinh cảnh
    if (token !== gen) { made?.dispose(); return; }
    subject = made;
    if (subject) {
      stage.enter(subject, plan, scene.env, plan.depth);
      subject.glow(glowFactor(plan.depth) * (sp.bioluminescent ? 0.6 : 0.22));
    } else if (photo.has(sp.id)) { photo.open(sp.id, tr(sp.name)); view = true; }
    setShot(0); veilTo = 0; ready = true;
    ui.el.classList.add('dd-titled'); ui.el.classList.toggle('dd-still', !!view);
    phase = 'intro';
    ui.title.show({ title: tr(sp.name), latin: sp.sci, line: zoneLine(plan.depth, sp.zone), note: note(), hold: 4600, onDone: () => tell(token) });
  }
  // chỗ chừa cho thẻ tiêu đề (dọc: phía trên; ngang: bên trái), thu về êm khi thẻ tan
  let above = 0, beside = 0;
  function frame(dt) {
    const r = ui.title.showing && !view ? ui.title.box.getBoundingClientRect() : null, wide = innerWidth > innerHeight && innerHeight <= 500;
    const k = total < 0.3 ? 1 : 1 - Math.exp(-dt * 1.6);
    above += ((r && !wide ? r.bottom : 0) - above) * k; beside += ((r && wide ? r.right : 0) - beside) * k;
    return ui.frame(above, beside);
  }
  function tick(dt, now) {
    const motion = still() ? 0 : 1;
    total += dt;
    veil += Math.max(-dt * 1.6, Math.min(dt * 4.5, veilTo - veil)); ui.veil(veil);
    if (ready && subject) {
      const name = plan.seq[shot] || 'loop', def = SHOTS[name], held = rig.held || !!freeze;
      stage.update(dt, now, motion);
      subject.update(dt, now, motion || 0.12);
      if (!held) clock += dt;
      const dur = def.dur, u = freeze ? freeze.u : dur === Infinity ? 0 : still() ? (name === 'explore' ? 0.04 : 0.5) : Math.min(1, clock / dur);
      const f = frame(dt);
      aim(f, dt);
      const at = def.at(u, plan, still() || freeze ? (freeze ? freeze.u * 30 : 0) : clock);
      // loài cần hiện từ từ: máy quay đứng xa, bắt đầu xa hơn nữa rồi mới nhích lại
      if (plan.calm) at.fill *= still() ? 1.9 : 1.9 + 1.6 * Math.pow(Math.max(0, 1 - total / 9), 2);
      const dist = rig.place(at, subject, f, stage.floor, dt);
      clearWater(dist);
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
  // rãnh sâu: cân trắng đèn tàu hơi lạnh (đáy khỏi nâu ấm); chỉ trong phim, thoát thì trả lại
  let lamp = null;
  function lampCool() { const c = scene.look?.uniforms?.uDdLampCol.value; if (!c) return; lamp ||= c.clone(); c.setRGB(0.62, 0.86, 1.08).multiplyScalar(6.6); }
  function lampBack() { if (lamp) scene.look.uniforms.uDdLampCol.value.copy(lamp); }
  function clearWater(dist) {
    const U = scene.look?.uniforms;
    if (!U) return;
    if (baseDens == null) baseDens = U.uDdDens.value;
    scene.env?.cut?.(Math.max(dist * 1.1, Math.min(3.5, dist + 1.5)));   // vật đáy chắn giữa máy và con vật thì tan đi
    U.uDdDens.value = Math.min(baseDens, (plan.depth > 600 ? 0.2 : 0.55) / Math.max(1, dist));
    U.uDdNear.value = Math.max(baseNear, dist * 0.8);   // chỗ con vật đứng không bị nước nuốt, hậu cảnh vẫn tan
  }
  // ống kính dài hơn lúc lặn (bớt méo), tâm nhìn dời vào phần màn còn trống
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
    if (scene.look?.uniforms) scene.look.uniforms.uDdNear.value = baseNear;
    lampBack(); biome(null);
    camera.clearViewOffset(); camera.fov = 55; camera.near = 0.1; camera.far = 400; camera.updateProjectionMatrix();
    scene.setDirector(null); scene.setDepth(prevDepth, false); ambient.setDepth(prevDepth);
    delete document.documentElement.dataset.ddCine; ui.hide(); exitK = 0;
    const el = opener?.isConnected && opener.offsetParent ? opener : document.getElementById('kp-canvas');
    el?.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent('dd:cine', { detail: { on: false, id: was.id } }));
  }
  // về đại dương: máy lùi ra êm (chạy sau máy quay lặn) kèm màn mờ tan
  const fade = document.createElement('div'); fade.className = 'dd-cine-exit'; document.body.append(fade);
  onTick((dt) => {
    if (exitK >= 1) return;
    exitK = still() ? 1 : Math.min(1, exitK + dt / 1.3);
    const e = 1 - Math.pow(1 - exitK, 3);
    camera.position.z -= (1 - e) * 6; fade.style.opacity = String(Math.max(0, 1 - exitK * 1.8));
  });
  const history_ = bindHistory(teardown);
  const api = {
    get active() { return !!sp; }, get species() { return sp; },
    // gọi đồng bộ từ cử chỉ bấm (gesture = true) để iOS cho phát lời kể
    open(next, { gesture = true } = {}) {
      if (!next) return;
      const first = !sp;
      if (!first && next.id === sp.id) return;
      if (first) { prevDepth = scene.depth; opener = document.activeElement; exitK = 1; fade.style.opacity = '0'; }
      extras.stop(); card.close(); story.stop();
      sp = next; story.set(sp);
      auto = gesture;
      if (gesture && !muted()) story.prime();
      scene.setDirector(director); document.documentElement.dataset.ddCine = '1'; ui.show();
      history_.enter(next.id);
      show(next);
      if (first) ui.focus();
      window.dispatchEvent(new CustomEvent('dd:cine', { detail: { on: true, id: next.id } }));
    },
    step(n) { if (!sp) return; const i = species.findIndex((x) => x.id === sp.id); api.open(species[(i + n + species.length) % species.length]); },
    close() { if (!sp) return; teardown(); history_.leave(); },
    toggleSay() { if (sp) ui.say(); },
    setReact(r) { react = r; },
    hit, target: () => (ready && subject ? subject.react : null),
    // make() → { text, trans }; hiện trong 'secs' giây nếu lúc đó không có lời kể
    caption(make, secs) { cap = { make, left: secs }; },
    // ?debug=1: chụp đúng từng cú máy
    debug: {
      open: (id) => api.open(species.find((x) => x.id === id), { gesture: false }),
      shot(i, u) { if (!subject) return false; const n = Math.max(0, Math.min(plan.seq.length, i)); 
        ui.title.hide(); above = beside = 0; ui.el.classList.remove('dd-titled');
        setShot(n); freeze = { u }; veil = veilTo = 0; return plan.seq[n] || 'loop'; },
      close: () => api.close(),
      get state() { return { ready, phase, id: sp?.id, mode: subject ? '3d' : view ? 'photo' : 'none', seq: plan ? [...plan.seq, 'loop'] : [], shot, clock }; }
    }
  };
  onLang(() => { if (!sp) return; const again = story.playing(); story.rebuild(); ui.species(sp); ui.title.hide(); if (again) story.begin(true); });
  bindKeys(api, card);
  if (new URLSearchParams(location.search).get('debug') === '1') window.__cine = api.debug;
  return api;
}
