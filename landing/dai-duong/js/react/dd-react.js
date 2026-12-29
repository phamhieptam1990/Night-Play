// Chạm vào con vật ở Đại Dương. Cảnh chung: lần 1 = phản ứng + tên + "Xem phim", lần 2 vào cùng loài = mở phim. Trong phim: phản ứng xoay vòng.
// Tập tính + câu phụ đề + nguồn đọc từ species.json (react[]); loài chưa có nguồn chỉ quay lại nhìn ('look').
import { S, t, tr, onLang } from '../../../kham-pha/engine/js/kp-state.js';
import { createReactor } from '../../../kham-pha/engine/fauna/kp-react.js';
import { mixer } from '../dd-audio.js';
import { muted } from '../cine/cine-story.js';
import { createReactUI } from './dd-react-ui.js';
import { splitWarp } from './warp.js';
import { prefs } from '../../../kham-pha/engine/js/kp-subs.js';

const LOOK = { kind: 'look' };
const REST = 1.5;   // trong phim: nghỉ tối thiểu sau mỗi phản ứng (giây)

export function initReact({ scene, species, narr, extras, cine, journal, root, show, real }) {
  const { THREE, camera, quality, onTick } = scene.R;
  const reduce = () => S.reduceMotion;
  const reactor = createReactor({ THREE, scene: scene.R.scene, camera, reduce, route: (a, g) => mixer.route(a, 'sea', g, { duck: true }), sound: { fadeIn: 0.9, fadeOut: 0.9 } });
  const turns = new Map(), warps = new Set();
  let decor = null, sounds = {}, filmFree = 0, shown = null, shownAt = 0, clock = 0;
  fetch('data/species.json').then((r) => r.json()).then((d) => { decor = d.shoal || null; }).catch(() => {});
  fetch('audio/sounds.json').then((r) => r.json()).then((list) => { for (const s of list) sounds[s.speciesId] = 'audio/' + s.file; }).catch(() => {});

  const ui = createReactUI(root, { film: (sp) => { ui.hide(); shown = null; show(sp); } });
  // mỗi loài xoay vòng qua các phản ứng có nguồn; trong phim chen thêm một lượt quay nhìn
  function next(key, list) {
    const i = turns.get(key) || 0; turns.set(key, i + 1);
    return list[i % list.length];
  }
  // chế độ bé: tiếng đi qua kp-real-sound (báo trước, nhỏ hơn) nên phản ứng không tự phát
  function voiceOf(sp, act) {
    const url = act.kind === 'call' && !muted() && !narr.talking() && !extras.sounding() ? sounds[sp.id] || null : null;
    if (!url || !S.kid) return url;
    if (!real.playing()) real.play(url, { id: sp.id, volume: 0.4, dur: 3.2 });
    return null;
  }
  function scatter(target, x, y) {
    if (reduce() || target.warp) return;
    const w = splitWarp(THREE, camera, x, y); target.warp = w.apply; warps.add({ target, w });
  }
  // --- cảnh chung ---
  function react(sp, x, y) {
    const actor = scene.crowd.target(sp, x, y) || (scene.whale.species === sp ? scene.whale.react : null);
    const act = next(sp.id, sp.react?.length ? sp.react : [LOOK]);
    if (actor) reactor.play(actor, act, voiceOf(sp, act));
    else { const swarm = scene.crowd.swarm(sp); if (swarm) scatter(swarm, x, y); }
    shown = sp; shownAt = clock;
    const met = journal.meet(sp.id) ? t('journal.met', { name: tr(sp.name) }) + (journal.newBadges.length ? ' · ' + journal.newBadges[0].label : '') : '';
    ui.card({ sp, x, y, met, name: () => tr(sp.name), text: () => (act.text ? tr(act.text) : '') });
    ui.note();
  }
  function tap(x, y) {
    ui.ripple(x, y);
    const sp = scene.pick(x, y);
    if (sp) {
      if (shown === sp && ui.open && clock - shownAt > 0.45) { ui.hide(); shown = null; show(sp); } else if (shown !== sp || !ui.open) react(sp, x, y);
      return true;
    }
    const shoal = decor && scene.crowd.shoal(x, y);
    if (shoal) {
      scatter(shoal, x, y); shown = null; shownAt = clock;
      const act = decor.react[0];
      ui.card({ sp: null, x, y, name: () => tr(decor.name), text: () => tr(act.text) }); ui.note();
      return true;
    }
    ui.hide(); shown = null;
    return false;
  }
  // --- trong phim ---
  function filmReact() {
    const sp = cine.species, target = cine.target();
    if (!sp || !target || clock < filmFree) return;
    const list = [...(sp.react || []), LOOK].filter((a, i, all) => a.kind !== 'look' || all.findIndex((b) => b.kind === 'look') === i);
    const act = next('film:' + sp.id, list);
    if (!reactor.play(target, act, voiceOf(sp, act))) return;
    filmFree = clock + (reduce() ? 2.4 : reactor.DUR[act.kind]) + REST;
    if (act.text) cine.caption(() => ({ text: tr(act.text), trans: prefs.sub2 ? act.text[S.lang === 'vi' ? 'en' : 'vi'] : '' }), 4.2);
    ui.note();
  }
  function filmTap(x, y) {
    const hit = cine.hit(x, y);
    if (hit) { ui.ripple(x, y); filmReact(); }
  }
  // --- bàn phím: nút "Chào bạn ấy" cho từng loài đang có mặt (chỉ hiện khi được focus) ---
  let keysAt = 0;
  function refreshKeys() {
    const list = cine.active ? [] : [...new Set(scene.crowd.boxes().filter((b) => !b.decor).map((b) => b.id))].map((id) => species.find((s) => s.id === id)).filter(Boolean);
    ui.keys(list, (sp) => { if (shown === sp && ui.open) { ui.hide(); shown = null; show(sp); } else react(sp, innerWidth / 2, innerHeight / 2); });
  }
  onTick((dt) => {
    clock += dt;
    reactor.update(dt);
    for (const item of warps) if (!item.w.step(dt)) { item.target.warp = null; warps.delete(item); }
    if (ui.open && clock - shownAt > 9) { ui.hide(); shown = null; }
    if (clock > keysAt) { keysAt = clock + 1; refreshKeys(); }
  });
  addEventListener('dd:cine', () => { ui.hide(); shown = null; });
  window.addEventListener('resize', () => ui.hide());
  onLang(() => { ui.relabel(); keysAt = 0; });
  const api = {
    tap, filmTap, filmReact,
    get busy() { return reactor.count + warps.size; },
    // đổi/thoát phim: trả con vật về gốc, bỏ hạt
    reset() { reactor.clear(); real.stop(); filmFree = 0; },
    clearScene() { reactor.clear(); ui.hide(); shown = null; },
    reactor, ui
  };
  window.__react = api;
  return api;
}
