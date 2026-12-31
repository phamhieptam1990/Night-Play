/* rb-bld-stage.js - "sân khấu" dùng chung cho các màn Bịt mắt: giữ khối 3D khi vào, trả lại trạng thái cũ khi ra; bảng dưới (#rb-bld-panel),
 * HUD trên (#rb-bld-hud, khi nhập bằng bàn phím), nút đóng (#rb-bld-x); class body.rb-bld / .rb-bld-in điều khiển bố cục (css/rb-bld.css).
 * API: createStage({anim,player,tape,input,scene,view}) -> { enter(onExit), leave(), isOpen(), panel, hud, reset(state)->Promise, publish(),
 *   keypadOn(onClosed), keypadOff(), lock(bool) (khoá kéo lớp + chặn nước), setFilter(fn|null), idle() }. */
const ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function createStage({ anim, player, tape, input, scene, view }) {
  const RB = window.RB, tr = (vi, en) => (RB.i18n && RB.i18n.lang === 'en' ? en : vi);
  const panel = document.createElement('div'); panel.id = 'rb-bld-panel'; panel.hidden = true; panel.setAttribute('role', 'region');
  const hud = document.createElement('div'); hud.id = 'rb-bld-hud'; hud.hidden = true;
  const x = document.createElement('button'); x.id = 'rb-bld-x'; x.type = 'button'; x.hidden = true; x.innerHTML = ICON_X;
  document.body.append(panel, hud, x);
  let open = false, saved = null, onExit = null, kpWas = false, mo = null, onClosed = null, locked = false;
  const setX = () => x.setAttribute('aria-label', tr('Đóng', 'Close'));
  const publish = () => requestAnimationFrame(() => {
    document.documentElement.style.setProperty('--bld-h', (panel.hidden ? 0 : panel.offsetHeight) + 'px'); if (scene.resize) scene.resize();
  });
  const idle = async () => { for (let i = 0; i < 80 && anim.isBusy(); i++) await wait(30); };
  async function reset(st) {
    if (input.setEnabled) input.setEnabled(false);
    anim.clear(); await idle(); anim.setState(st); view.refresh(); if (input.setEnabled) input.setEnabled(true);
  }
  function lock(v) {
    locked = !!v; if (input.setLayerLock) input.setLayerLock(locked);
    if (input.setFilter) input.setFilter(locked ? () => false : null);
  }
  function keypadOn(cb) {
    const k = RB.keypad; onClosed = cb || null; if (!k) return; k.show(); kpWas = true;
    document.body.classList.add('rb-bld-in'); panel.hidden = true; hud.hidden = false; publish();
    if (!mo) { mo = new MutationObserver(() => { if (kpWas && open && !document.body.classList.contains('rb-kp-on')) { kpWas = false; if (onClosed) onClosed(); } }); }
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  function keypadOff() {
    kpWas = false; if (mo) mo.disconnect(); const k = RB.keypad; if (k && k.isOpen()) k.hide();
    document.body.classList.remove('rb-bld-in'); hud.hidden = true; panel.hidden = false; publish();
  }
  async function leave() {
    if (!open) return; open = false; keypadOff(); lock(false); if (player.isActive()) player.close(); view.clear();
    panel.hidden = true; panel.innerHTML = ''; hud.innerHTML = ''; x.hidden = true; hud.hidden = true; document.body.classList.remove('rb-bld', 'rb-bld-in');
    document.documentElement.style.setProperty('--bld-h', '0px');
    anim.clear(); await idle(); anim.setState(...saved); scene.setSpin(!scene.reduce); scene.setActive(document.body.dataset.tab === 'choi');
    const c = RB.controls; if (c) { if (c.reset) c.reset(); else if (c.refresh) c.refresh(); }
    const cb = onExit; onExit = null; if (cb) cb();
  }
  x.addEventListener('click', leave);
  document.querySelectorAll('.rb-tab').forEach((t) => t.addEventListener('click', leave));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) leave(); });
  addEventListener('rb:lang', () => { setX(); });
  return {
    panel, hud, reset, publish, keypadOn, keypadOff, lock, idle, leave, isOpen: () => open, setFilter: (f) => { if (input.setFilter) input.setFilter(f); },
    enter(cb) {
      if (open) return; open = true; onExit = cb || null; saved = [anim.getState(), anim.faces()]; setX();
      document.body.classList.add('rb-bld'); x.hidden = false; panel.hidden = false; scene.setActive(true); scene.setSpin(false);
      if (input.resetView) input.resetView();
    }
  };
}
