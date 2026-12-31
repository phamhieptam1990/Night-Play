/* rb-alg-detail.js - màn chi tiết một công thức: khối 3D full + băng ký hiệu + bảng dưới (▶ Chạy, Từng bước, Đặt ca, Tự bấm theo) + HUD luyện + kết quả.
 * API: createDetail({ anim, player, tape, input, scene }) -> { open(alg, { onClose }), close(), isOpen(), alg() }.
 * Khối là của màn này khi mở (lưu trạng thái cũ, trả lại khi đóng). Luyện = rb-alg-drill.js + bàn phím RB.keypad (nếu có). Class body.rb-algd / .rb-algd-drill điều khiển bố cục. */
import { chart } from './rb-alg-chart.js';
import { createDrill, placeCase, stats } from './rb-alg-drill.js';
import { tr, pick } from './rb-lesson-run.js';

const I = {
  play: '<path d="M7 5.5v13a.5.5 0 00.8.4l10-6.5a.5.5 0 000-.8l-10-6.5a.5.5 0 00-.8.4z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',
  prev: '<path d="M6 5.5v13"/><path d="M18 6.2v11.6a.5.5 0 01-.8.4L9.4 12.4a.5.5 0 010-.8l7.8-5.8a.5.5 0 01.8.4z" fill="currentColor"/>',
  next: '<path d="M18 5.5v13"/><path d="M6 6.2v11.6a.5.5 0 00.8.4l7.8-5.8a.5.5 0 000-.8L6.8 5.8a.5.5 0 00-.8.4z" fill="currentColor"/>',
  set: '<path d="M20 12a8 8 0 11-2.5-5.8M20 4v5h-5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  hand: '<path d="M9 11V5.5a1.5 1.5 0 013 0V10m0-1.5a1.5 1.5 0 013 0V11m0-1a1.5 1.5 0 013 0v5a6 6 0 01-6 6h-1a6 6 0 01-5-2.7L4.5 14a1.5 1.5 0 012.4-1.7L9 14.5"/>',
  star: '<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8L12 2.5z"/>'
};
const ic = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const fmt = (ms) => (ms / 1000).toFixed(2) + 's';
const LV = [['Dễ', 'Easy'], ['Vừa', 'Medium'], ['Khó', 'Hard']];
export const lvText = (a) => { const l = LV[Math.min(3, a.level || 1) - 1]; return tr(l[0], l[1]); };
export const recText = (a) => { const s = stats.get(a.id); return s && s.best ? tr('Kỷ lục ', 'Best ') + fmt(s.best.ms) + ' · ' + s.best.tps + ' TPS' : tr('Chưa có kỷ lục', 'No record yet');
  };

export function createDetail({ anim, player, tape, input, scene }) {
  const RB = window.RB, drill = createDrill({ anim, tape, input }), reduce = () => !!scene.reduce;
  let A = null, saved = null, onClose = null, mode = 'info', timer = 0, res = null, token = 0;
  const panel = document.createElement('div'); panel.id = 'rb-alg-panel'; panel.hidden = true; panel.setAttribute('role', 'region');
  const hud = document.createElement('div'); hud.id = 'rb-alg-hud'; hud.hidden = true;
  const x = document.createElement('button'); x.id = 'rb-alg-x'; x.type = 'button'; x.hidden = true; x.innerHTML = ic(I.x);
  document.body.append(panel, hud, x);
  const colors = () => (RB.themes && RB.themes.colors ? RB.themes.colors() : null);
  const btn = (cls, id, icon, label, aria) => '<button class="rb-ad-b ' + cls + '" data-a="' + id + '" type="button"' + (aria ? ' aria-label="' + aria + '"' : '') + '>' + ic(icon) +
    '<span>' + label + '</span></button>';
  const q = (s) => panel.querySelector(s);
  const publish = () => requestAnimationFrame(() => {
    const h = panel.hidden ? 0 : panel.offsetHeight; document.documentElement.style.setProperty('--alg-h', h + 'px'); if (scene.resize) scene.resize();
  });
  function render() {
    if (!A) return; const st = player.state(), fv = RB.algFav.has(A.id);
    x.setAttribute('aria-label', tr('Đóng công thức', 'Close algorithm'));
    if (mode === 'result' && res) {
      panel.innerHTML = '<div class="rb-ad-res"><div class="rb-ad-big">' + fmt(res.ms) + '</div><div class="rb-ad-st"><b>' + res.tps.toFixed(1) + ' TPS</b><span>' +
        tr('Chính xác ', 'Accuracy ') + res.acc + '%</span>' +
        '<span>' + (res.newBest ? tr('Kỷ lục mới!', 'New record!') : recText(A)) + '</span></div></div><div class="rb-ad-acts">' +
        btn('', 'retry', I.hand, tr('Thử lại', 'Retry')) + btn('', 'demo', I.play, tr('Chạy mẫu', 'Watch')) + btn('primary', 'done', I.star, tr('Xong', 'Done')) + '</div>';
    } else {
      panel.innerHTML = '<div class="rb-ad-top"><span class="rb-ad-ch">' + chart(A, { size: 56, colors: colors() }) + '</span><div class="rb-ad-nm"><b>' + pick([A.vi, A.en]) +
        '</b><small>' + lvText(A) + ' · ' + recText(A) + '</small></div><button class="rb-ad-fav" data-a="fav" type="button" aria-pressed="' + fv + '" aria-label="' +
          tr('Yêu thích', 'Favourite') + '">' +
        ic(I.star) + '</button></div><p class="rb-ad-rec">' + (A.rec ? pick([A.rec.vi, A.rec.en]) : '') + '</p><div class="rb-ad-acts">' +
        btn('', 'play', st.playing ? I.pause : I.play, st.playing ? tr('Dừng', 'Pause') : tr('Chạy', 'Play')) + btn('', 'prev', I.prev, tr('Lùi', 'Back'), tr('Lùi một nước', 'Step back')) +
        btn('', 'next', I.next, tr('Tiến', 'Next'), tr('Tiến một nước', 'Step forward')) +
          btn('', 'speed', '<text x="12" y="16.5" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor" stroke="none">' + st.speed + '×</text>',
        tr('Tốc độ', 'Speed'), tr('Tốc độ ', 'Speed ') + st.speed + '×') + btn('', 'set', I.set, tr('Đặt ca', 'Set case')) + '</div><button class="rb-ad-go" data-a="drill" type="button">' +
          ic(I.hand) + '<span>' +
        tr('Tự bấm theo', 'Type it yourself') + '</span></button>';
    }
    panel.setAttribute('aria-label', pick([A.vi, A.en])); publish();
  }
  async function ensure() {   // player sẵn sàng ở đầu ca
    if (player.isActive()) return; await placeCase(anim, input, A); if (!A) return; player.load(A.alg); tape.setCurrent(-1);
  }
  async function showCase() { player.close(); await placeCase(anim, input, A); tape.setSequence(A.alg); tape.setCurrent(-1); }
  function hudText(p, nx) { return '<span class="rb-hd-nx" aria-label="' + tr('Nước kế tiếp ', 'Next move ') + (nx || '') + '">' + (nx || '✓') + '</span><span class="rb-hd-pg">' + p.i +
    '/' + p.n + '</span><span class="rb-hd-tm">'
    + fmt(drill.elapsed()) + '</span><button class="rb-hd-x" data-a="stop" type="button">' + tr('Thoát', 'Exit') + '</button>'; }
  function stopDrill() {
    clearInterval(timer); drill.stop(); const k = RB.keypad; if (k && k.hide) k.hide(); hud.hidden = true; document.body.classList.remove('rb-algd-drill');
  }
  async function startDrill() {
    const my = ++token; player.close(); mode = 'drill'; panel.hidden = true; publish(); hud.hidden = false; document.body.classList.add('rb-algd-drill'); await placeCase(anim, input, A);
    if (my !== token || !A) return; tape.setSequence(A.alg); tape.setCurrent(-1);
    drill.start(A, {
      onStep: (p, nx) => { hud.innerHTML = hudText(p, nx); }, onBad: () => { hud.classList.remove('bad'); void hud.offsetWidth; hud.classList.add('bad'); },
      onDone: (r) => { res = r; setTimeout(() => { stopDrill(); mode = 'result'; panel.hidden = false; render(); }, reduce() ? 300 : 700); }
    });
    timer = setInterval(() => { const tm = hud.querySelector('.rb-hd-tm'); if (tm) tm.textContent = fmt(drill.elapsed()); }, 120);
    const k = RB.keypad; if (k && k.show) k.show();
  }
  const act = {
    play: async () => { await ensure(); player.toggle(); }, prev: async () => { await ensure(); player.prev(); }, next: async () => { await ensure(); player.next(); },
    speed: () => { player.cycleSpeed(); }, set: () => { showCase(); }, drill: () => startDrill(), stop: () => { token++; stopDrill(); mode = 'info'; panel.hidden = false;
      showCase().then(render); },
    fav: () => { RB.algFav.toggle(A.id); render(); }, retry: () => startDrill(), demo: async () => { mode = 'info'; render(); await showCase(); await ensure(); player.play(); },
    done: () => { mode = 'info'; render(); showCase(); }
  };
  const onClick = (e) => { const b = e.target.closest('[data-a]'); if (b && act[b.dataset.a]) act[b.dataset.a](); };
  panel.addEventListener('click', onClick); hud.addEventListener('click', onClick);
  player.onChange(() => { if (A && mode === 'info' && !panel.hidden) render(); });
  addEventListener('rb:lang', () => { if (A) { render(); if (mode === 'drill') hud.innerHTML = hudText(drill.progress(), drill.next()); } });
  const api = {
    isOpen: () => !!A, alg: () => A,
    async open(a, o = {}) {
      if (A) return; A = a; onClose = o.onClose || null; mode = 'info'; res = null; saved = [anim.getState(), anim.faces()];
      document.body.classList.add('rb-algd'); x.hidden = false; panel.hidden = false; scene.setActive(true); scene.setSpin(false); if (input.resetView) input.resetView();
      render(); await showCase();
    },
    async close() {
      if (!A) return; token++; stopDrill(); player.close(); A = null; const cb = onClose; panel.hidden = true; x.hidden = true;
      document.body.classList.remove('rb-algd'); document.documentElement.style.setProperty('--alg-h', '0px');
      anim.clear(); for (let i = 0; i < 80 && anim.isBusy(); i++) await new Promise((r) => setTimeout(r, 30));
      anim.setState(...saved); scene.setSpin(!reduce()); scene.setActive(document.body.dataset.tab === 'choi');
      const c = RB.controls; if (c) { if (c.reset) c.reset(); else if (c.refresh) c.refresh(); }
      if (cb) cb();
    }
  };
  x.addEventListener('click', () => api.close());
  document.querySelectorAll('.rb-tab').forEach((t) => t.addEventListener('click', () => api.close()));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && A) api.close(); });
  return api;
}
