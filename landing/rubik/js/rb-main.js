/* Khởi động trang: theme sáng/tối, cỡ chữ, thanh đáy 5 tab, nạp cảnh 3D. */
import { createScene } from './rb-scene.js';
import { createAnim } from './rb-anim.js';
import { createInput } from './rb-input.js';
import { createTape } from './rb-tape.js';
import { createPlayer } from './rb-player.js';
import { createControls } from './rb-controls.js';
import { createThemes } from './rb-themes.js';
import { createFx } from './rb-fx.js';
import { createCine } from './rb-cine.js';
import { createExplode } from './rb-explode.js';
import { createGyro } from './rb-gyro.js';
import { createSpeed } from './rb-speed.js';
import { createKeypad } from './rb-keypad.js';
import { createKeymap } from './rb-keymap.js';
import { createMore } from './rb-more.js';
import './rb-set.js';
import { get as pref } from './rb-set.js';
import { createSettings } from './rb-settings.js';
import { createSfx } from './rb-sfx.js';
import { createVoice } from './rb-voice.js';
import { tick } from './rb-haptic.js';
import { createQuality } from './rb-quality.js';
import { createInstall } from './rb-install.js';
import { createSize } from './rb-size.js';
import { createOrient } from './rb-orient.js';
import { createHome } from './rb-home.js';

const root = document.documentElement;
const TABS = [
  { id: 'choi', label: 'Chơi', icon: '<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2L12 3z"/><path d="M4 7.2l8 4.3 8-4.3M12 11.5V21"/>' },
  { id: 'hoc', label: 'Học', icon: '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M7 9.5V14c0 1.4 2.2 3 5 3s5-1.6 5-3V9.5"/>' },
  { id: 'giai', label: 'Giải', icon: '<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3z"/><path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>' },
  { id: 'gio', label: 'Hẹn giờ', icon: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 3h5"/>' },
  { id: 'cai', label: 'Cài đặt', icon: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>' }
];
const store = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

function themeNow() {
  const t = store('theme');
  return t === 'light' || t === 'dark' || t === 'glass' ? t : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
}
function applyFs() {
  const q = new URLSearchParams(location.search).get('fs'), v = String(q || store('rb-fs') || '2');
  root.setAttribute('data-rb-fs', /^[1-4]$/.test(v) ? v : '2');
}
function buildTabbar(onSelect) {
  const nav = document.getElementById('rb-tabbar');
  TABS.forEach((t, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'rb-tab'; b.id = 'rb-tab-' + t.id; b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false'); b.dataset.tab = t.id;
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + t.icon + '</svg><span>' + t.label + '</span>';
    b.addEventListener('click', () => onSelect(t.id));
    nav.appendChild(b);
  });
}

applyFs();
// khe nút góc trên phải (44px): rb-xray.js gắn nút vào đây
if (!document.getElementById('rb-top-tools')) { const t = document.createElement('div'); t.id = 'rb-top-tools'; document.body.appendChild(t); }
const canvas = document.getElementById('rb-canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let scene = null;
try { scene = createScene(canvas, { reduceMotion: reduce }); } catch (e) { console.warn('WebGL không khả dụng', e); }

function setTheme() {
  const t = themeNow(); root.setAttribute('data-rb-theme', t);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'light' ? '#e9eaf2' : t === 'glass' ? '#0b0f1a' : '#0b0c12';
  if (scene) scene.setTheme(t === 'light' ? 'light' : 'dark');   // kính mờ dùng môi trường tối
}
function select(id) {
  document.querySelectorAll('.rb-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
  document.querySelectorAll('.rb-screen').forEach((s) => s.classList.toggle('on', s.dataset.tab === id));
  document.body.dataset.tab = id;
  if (scene) scene.setActive(id === 'choi' || matchMedia('(min-width: 768px) and (min-height: 501px) and (orientation: landscape)').matches);   // màn rộng: khối luôn hiện cột trái
  if (id === 'choi' && pref('ctl', null) === 'keys' && window.RB.keypad && !window.RB.keypad.isOpen()) window.RB.keypad.show();   // chế độ Bàn phím: vào Chơi là mở phím
}
buildTabbar(select);
setTheme();
matchMedia('(prefers-color-scheme: light)').addEventListener('change', setTheme);
addEventListener('storage', (e) => { if (e.key === 'theme') setTheme(); if (e.key === 'rb-fs') applyFs(); });
window.RB = window.RB || {}; window.RB.scene = scene; window.RB.ui = { select, setTheme, applyFs };
if (scene) {
  const anim = createAnim(scene, scene.cube, scene.mats), input = createInput(canvas, scene, anim);
  const tape = createTape(document.getElementById('rb-band'));
  const player = createPlayer(anim, tape, { lock: (v) => input.setLayerLock(v) });
  const ctl = createControls({ anim, tape, player, scene, input });
  createThemes(scene); createFx(scene); createCine(scene, player); createGyro(scene);
  createExplode(scene, canvas, document.getElementById('rb-peel'));
  createSfx(anim); createVoice(anim); anim.on('commit', (c) => tick(c.source === 'scramble' ? 4 : 9));
  Object.assign(window.RB, { anim, input, tape, player, controls: ctl });
  const speed = createSpeed({ scene, input });
  createKeypad({ scene, input, speed }); createKeymap({ input, speed }); createMore();
  if (pref('ctl', null) === 'keys') window.RB.keypad.show();
  createOrient({ scene, anim, input });
  createSize({ scene, anim, input, controls: ctl, player });   // sau createMore (cần #rb-more), createExplode, xray có thể chưa có: kiểm tra khi dùng
}
createSettings({ scene });
createHome();
if (scene) { createQuality(scene); if (/[?&]debug=1/.test(location.search)) import('./rb-debug.js').then((m) => m.createDebug(scene)); }
createInstall();   // sau cùng: cần RB.themes/gyro/ui; áp Giảm chuyển động (hệ thống + tuỳ chọn) lên cảnh
