/* Xem mặt khuất bằng khối 3D THẬT (V9), không vẽ giả. Thao tác từ ngoài lên RB.scene (camera, renderer), không sửa rb-scene/input.
 * Nút icon con mắt #rb-xray-btn (trong cột #rb-top-tools góc trên phải): NHẤN GIỮ (hoặc giữ phím V) = xem phía sau, BUÔNG = về ngay (pointerup/cancel/leave/lostpointercapture).
 * RB.set 'xrayStyle': 'flip' (mặc định) = camera xoay ~0.35s sang điểm đối xứng qua tâm (thấy đúng 3 mặt đang khuất), buông thì xoay về góc cũ, khoá xoay lớp khi giữ;
 *   'pip' = ô nhỏ (~30% bề ngang) góc trên phải render CÙNG khối từ góc đối diện (camera thứ hai, scissor trên cùng renderer) khi giữ nút;
 *   'frame' = Khung trong suốt: mặt hướng về camera ẩn hẳn, chỉ còn viền từng khối con; nhãn 3 mặt sau vẽ lại đủ màu (không phụ thuộc đèn, có viền đen).
 *   'xrayAlways' = luôn bật ô/khung (khi đó giữ nút = lật camera). Giảm chuyển động: lật tức thì. Khi ô hiện, khối dời/thu (scene.setAvoid) để bbox không giao ô.
 * API: RB.xray = { style(), setStyle(v), hold(on), active(), get() -> 'off'|'flip'|'pip', button, pip }. Sự kiện: 'rb:xray-toggle' (bật/tắt giữ), 'rb:xray' (detail). */
import * as THREE from 'three';
import { get, set as save } from './rb-set.js';
import { createFrame } from './rb-xray-frame.js';

const STYLES = ['flip', 'pip', 'frame'], FLIP_S = .35, V3 = THREE.Vector3;

export function createXray(scene) {
  const cam = scene.camera, rdr = scene.renderer, c0 = new V3(), vp = new THREE.Vector4();
  const style = () => { const v = get('xrayStyle', 'flip'); return STYLES.indexOf(v) >= 0 ? v : v === 'pipAlways' ? 'pip' : 'flip'; };
  const always = () => !!get('xrayAlways', false) || get('xrayStyle', '') === 'pipAlways';
  let holding = false, t = 0, target = 0, lock = false, pipOn = false, btn = null; const extra = [];   // extra = nút giữ-xem phụ (bindHold)
  // --- lật camera sang điểm đối xứng: ngang +180°, độ cao đảo dấu (vị trí = -c) ---
  function placeFlip(k) {
    const r = c0.length(), az = Math.atan2(c0.x, c0.z) + Math.PI * k, el = Math.asin(c0.y / r) * (1 - 2 * k);
    cam.position.set(r * Math.cos(el) * Math.sin(az), r * Math.sin(el), r * Math.cos(el) * Math.cos(az)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
  }
  function tick(dt) {
    if (t === target) return false;
    if (t === 0 && target === 1) c0.copy(cam.position);   // chốt góc nhìn cũ ngay trước khi lật
    t = scene.reduce ? target : Math.min(1, Math.max(0, t + (target ? 1 : -1) * dt / FLIP_S));
    const k = t * t * (3 - 2 * t); if (!tick.base) tick.base = rdr.toneMappingExposure; rdr.toneMappingExposure = tick.base * (1 + .4 * k); if (t === 0) {
      rdr.toneMappingExposure = tick.base; tick.base = 0; }
    if (t === 0) { cam.position.copy(c0); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true); } else placeFlip(k);
    return t !== target;
  }
  const floor = () => scene.scene.children.filter((o) => o !== scene.pivot && o.isMesh);   // mặt phẳng bóng đổ: nhìn từ dưới lên thì che khối, nên ẩn
  const showFloor = (v) => floor().forEach((o) => { o.visible = v; });
  scene.addTicker((dt) => { const r = tick(dt); showFloor(cam.position.y > 0); return r; });
  // --- ô nhìn phía sau: camera thứ hai, cùng scene, vẽ trong scissor sau lần vẽ chính ---
  const cam2 = new THREE.PerspectiveCamera(30, 1, .1, 100), ring = document.createElement('div'), back = document.createElement('div'); ring.className = 'rb-pip-ring';
    back.className = 'rb-pip-back';
  ring.hidden = back.hidden = true; ring.setAttribute('aria-hidden', 'true'); back.setAttribute('aria-hidden', 'true');
  const stage = document.getElementById('rb-stage'); stage.insertBefore(back, stage.firstChild); stage.appendChild(ring);
  function layoutPip() {
    const s = Math.round(Math.min(innerWidth * .26, 130));   // vị trí do CSS đặt (góc phải trên, hoặc trái khi bàn phím mở)
    ring.style.width = back.style.width = s + 'px'; ring.style.height = back.style.height = s + 'px';
  }
  let inPip = false; const orig = rdr.render.bind(rdr);
  rdr.render = (sc, c) => {
    orig(sc, c);
    if (!pipOn || c !== cam || inPip) return;
    const r = ring.getBoundingClientRect(), s = r.width; if (s < 8) return; inPip = true; rdr.getViewport(vp); const H = innerHeight;
    if (t > 0) cam2.position.copy(c0).setLength(12.6); else cam2.position.copy(cam.position).negate().setLength(12.6);
    cam2.lookAt(0, 0, 0); cam2.updateMatrixWorld(true);   // (đang lật: ô cho thấy góc cũ)
    showFloor(false); rdr.setScissorTest(true); rdr.setViewport(r.left, H - r.top - s, s, s); rdr.setScissor(r.left, H - r.top - s, s, s); orig(sc, cam2);
    rdr.setScissorTest(false); rdr.setViewport(vp); showFloor(cam.position.y > 0); inPip = false;
  };
  const frame = createFrame(scene);   // khung trong suốt: js/rb-xray-frame.js
  function setPip(on) {
    if (pipOn === on) return; pipOn = on; ring.hidden = back.hidden = !on;
    if (on) layoutPip();
    scene.setAvoid(on ? () => ring.getBoundingClientRect() : null);   // khối dời/thu để không bị ô che (rb-scene.js fit)
    scene.hold(300); scene.frame();
  }
  function flip(on) {
    target = on ? 1 : 0; scene.hold(600);
    if (on && !lock && window.RB.input && window.RB.input.setLayerLock) { lock = true; window.RB.input.setLayerLock(true); }
    if (!on && lock) { lock = false; window.RB.input.setLayerLock(false); }
  }
  function refresh() {
    const st = style(), al = always(), on = holding || al, flipWanted = holding && (st === 'flip' || al);
    setPip(st === 'pip' && on); frame.set(st === 'frame' && on); flip(flipWanted);
    const mode = flipWanted ? 'flip' : pipOn ? 'pip' : frame.isOn() ? 'frame' : 'off';
    [btn].concat(extra).forEach((b) => { if (b) { b.setAttribute('aria-pressed', String(holding)); b.classList.toggle('on', holding); } });
    if (api.mode !== mode) { api.mode = mode; dispatchEvent(new CustomEvent('rb:xray', { detail: mode })); }
  }
  const buzz = () => { if (navigator.vibrate && get('haptic', true) !== false) navigator.vibrate(8); };
  const api = {
    mode: 'off', get: () => api.mode, style, active: () => holding, button: null, pip: ring,
    setStyle(v) { save('xrayStyle', STYLES.indexOf(v) >= 0 ? v : 'flip'); refresh(); },
    always, setAlways(b) { save('xrayAlways', !!b); refresh(); },
    hold(on) { if (holding === !!on) return; holding = !!on; if (on) buzz(); refresh(); }
  };
  btn = document.createElement('button'); btn.type = 'button'; btn.id = 'rb-xray-btn'; btn.className = 'rb-xray-btn'; btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const label = () => {
    const en = (window.RB.i18n && window.RB.i18n.lang || document.documentElement.lang) === 'en';
    btn.setAttribute('aria-label', en ? 'Hold to see the back' : 'Giữ để xem phía sau'); btn.title = en ? 'Hold to see the back (V key)' : 'Giữ để xem phía sau (phím V)';
  };
  label(); addEventListener('rb:lang', label); api.button = btn; (document.getElementById('rb-top-tools') || document.body).appendChild(btn);   // cùng cột flex với ô giờ, hoàn tác, tốc độ
  const end = () => api.hold(false), press = () => api.hold(true);
  function bindHold(b) {   // gắn cùng hành vi nhấn giữ cho một nút bất kỳ (nút nổi tab Chơi, hàng công cụ bài học)
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } press(); });
    ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach((t) => b.addEventListener(t, end));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); press(); } });
    b.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') end(); });
    if (b !== btn) { extra.push(b); b.setAttribute('aria-pressed', 'false'); }
  }
  bindHold(btn); api.bindHold = bindHold;
  const skip = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) || e.ctrlKey || e.metaKey || e.altKey;
  addEventListener('keydown', (e) => { if ((e.key === 'v' || e.key === 'V') && !e.repeat && !skip(e) && document.body.dataset.tab === 'choi') press(); });
  addEventListener('keyup', (e) => { if (e.key === 'v' || e.key === 'V') end(); });
  addEventListener('blur', end); addEventListener('rb:xray-toggle', () => api.hold(!holding));
  addEventListener('rb:set', (e) => { const k = e.detail && e.detail.key; if (k === 'xrayStyle' || k === 'xrayAlways' || k === '*') refresh(); });
  addEventListener('resize', () => { if (pipOn) layoutPip(); }); api.frame = frame; window.RB.xray = api; refresh();
  return api;
}
