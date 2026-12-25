// Điều phối cảnh: intro -> system -> body -> pano. Giao tiếp UI chỉ qua sự kiện window (xem docs/STATE-KHAM-PHA-VU-TRU.md).
// 3D->UI: vt:scene {scene,id}, vt:select {id}, vt:quality {tier,level}.  UI->3D: vt:go {scene,id}, vt:back, vt:settings.
import * as THREE from 'three';
import { power, recentInput } from './vt-power.js';
import { createRenderer, startLoop, reducedMotion, isSmall } from './vt-renderer.js';
import { initQuality, tickQuality } from './vt-quality.js';
import { createPost } from './vt-post.js';
import { createSky } from './vt-sky.js';
import { buildSystem } from './vt-system.js';
import { cineLook } from './vt-planet.js';
import { createPano } from './vt-pano.js';
import { createRig } from './vt-camera.js';
import { ephemReady } from './vt-ephem.js';
import { mountFallbackUi } from './vt-fallback-ui.js';
import { createScenes } from './vt-scenes.js';
import { createDirector } from './vt-director.js';
import { createCine, introSeen } from './vt-cine.js';
import { landKind } from './vt-cine-land.js';
import { sideLayout, foldWanted } from './vt-ui-fold.js';

const $ = id => document.getElementById(id), canvas = $('vt-canvas'), params = new URLSearchParams(location.search);
const R = createRenderer(canvas); if (!R) await new Promise(() => {}); // không có WebGL: thông báo đã hiện, dừng module tại đây (không ném lỗi)
initQuality(R.renderer.getContext());
const post = createPost(R.renderer); R.onResize((w, h) => post.setSize(w, h));
const texLoader = new THREE.TextureLoader(), pending = [];
const ld = window.__vtLoad = { n: 0, d: 0 };
const loadUrl = (url, kind) => { ld.n++; return new Promise((ok, no) => texLoader.load(url, t => {
  t.colorSpace = kind === 'data' ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 4; if (kind === 'repeat') t.wrapS = THREE.RepeatWrapping; ld.d++; ok(t);
}, undefined, e => { ld.d++; no(e); })); };
const loadTex = name => { const p = loadUrl('img/' + name + '.webp'); pending.push(p.catch(() => 0)); return p; };

const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.02, 1400);
const sky = createSky(loadUrl); scene.add(sky.group);
const sys = buildSystem({ loadTex, loadUrl }); scene.add(sys.group);
const pano = createPano(R, loadUrl); R.onResize((w, h) => pano.resize(w, h)); pano.bind(canvas);
const rig = createRig(camera); rig.motion = !reducedMotion;
const emit = (n, d) => { if (n === 'vt:scene') window.__vtLastScene = d; dispatchEvent(new CustomEvent(n, { detail: d })); }; // nhớ cảnh cuối: UI nạp chậm sẽ hỏi lại (vt:ui-ready)
addEventListener('vt:ui-ready', () => { if (window.__vtLastScene) dispatchEvent(new CustomEvent('vt:scene-sync', { detail: window.__vtLastScene })); });
const sceneCtx = {}, scenes = createScenes(sceneCtx); // sceneCtx được điền bên dưới

let discOverride = null, userZoom = false, state = 'system', focus = null, busy = false, userMotion = !reducedMotion;
const live = new THREE.Vector3();
const director = createDirector({ rig, sys, post, size: R.size, canvas, canTake: () => state === 'system' && !busy && !scenes.active && !rig.tween });
const follow = id => out => sys.worldPos(id, out);
const portrait = () => innerWidth / innerHeight < 0.85;
const aspect = () => R.size.w / R.size.h;
const sysR = () => (portrait() ? 150 : 82); // điện thoại dọc: lùi xa hơn để thấy tới Sao Hải Vương/Diêm Vương
// r để thân hành tinh (kể cả vành) chiếm vừa khung; chừa nửa dưới điện thoại cho thẻ thông tin
// vùng trống phía trên thẻ thông tin của UI (điện thoại dọc): hành tinh nằm giữa vùng này, tràn nhẹ xuống sau thẻ kính mờ
function band() {
  const H = R.size.h, top = 62; let bot = H * 0.56; const c = document.querySelector('.vt-card');
  if (document.documentElement.classList.contains('pd-an')) bot = H - Math.max(150, H * 0.24); // nút đang mờ: cả màn là cảnh, chỉ chừa chỗ phụ đề
  else if (c && !c.hidden && c.offsetHeight) bot = Math.max(top + 120, c.getBoundingClientRect().top - 6);
  return { top, bot, H };
}
function fitR(b, frac, fov) {
  const size = b.size * (b.ring ? b.ring[1] * 0.92 : 1), a = aspect(), tf = Math.tan(fov * Math.PI / 360), bd = band();
  const free = R.size.w - (cardAway() ? 0 : cardSpan()); // cột bên: cỡ theo chiều cao, màn đứng (iPad dọc) thì không quá vùng trống
  const k = sideLayout() ? Math.min(0.6, 0.8 * free / R.size.h) * frac / 0.78
    : portrait() ? Math.max(70, Math.min(0.5 * (bd.bot - bd.top) * 1.35, 0.4 * R.size.w)) * frac / 0.78 / (bd.H / 2) : 0.6 * frac / 0.78;
  return Math.max(b.size * 1.9, size / Math.sin(Math.atan(k * tf)));
}
const cardAway = () => document.documentElement.classList.contains('pd-an') || foldWanted(); // nút đang mờ / cột đã thu: hành tinh về giữa
// bề ngang cột bên chiếm (kể cả lề phải); đang bay thì thẻ chưa hiện -> tính theo CSS .vt-card
const cardSpan = () => { const c = document.getElementById('vt-card'); return c && !c.hidden && c.offsetWidth ? innerWidth - c.offsetLeft : Math.min(innerWidth * 0.46, 400) + 12; };
const frameFor = () => {
  if (sideLayout()) return { fx: cardAway() ? 0 : -cardSpan() / innerWidth, fy: 0 }; // cột mở: giữa vùng trống bên trái cột
  if (!portrait()) return { fx: 0, fy: 0 };
  const bd = band(); return { fx: 0, fy: 1 - (bd.top + bd.bot) / bd.H };
};
const baseYaw = id => () => { if (id === 'mat-troi') return 0; sys.worldPos(id, live); return Math.atan2(live.x, live.z); };
const linkTo = id => { rig.setLink(baseYaw(id)); return id === 'mat-troi' ? 0.6 : 0; };

function setBodyMode(id) {
  const b = sys.byId[id]; sys.setOrbits(false); post.grade(b.grade || 'neutral');
  rig.s.minR = b.size * 1.7; rig.s.maxR = b.size * 14; rig.drift = { yaw: 0.022, pitch: 0, r: 0 };
  rig.pitchMin = -0.9; rig.pitchMax = 1.2;
}
// khung đích của một thiên thể (dùng khi bay tới và khi quay lại từ 360°)
function bodyGoal(id, opt = {}) {
  const b = sys.byId[id], fr = frameFor(), alpha = (b.kind === 'moon' || b.kind === 'asteroid') ? 1.1 : 1.45, frac = b.ring ? 0.95 : b.kind === 'asteroid' ? 0.55 : 0.78;
  const r = fitR(b, frac, 42);
  const goal = { yaw: linkTo(id) + alpha + (opt.yawJitter || 0), pitch: b.ring ? 0.3 : 0.4, r, fov: 42, fx: fr.fx, fy: fr.fy, roll: 0, follow: follow(id) };
  if (b.tilt && b.kind === 'planet') b.tilt.rotation.y = goal.yaw + baseYaw(id)() + Math.PI / 2; // trục nghiêng vuông góc hướng nhìn: thấy vành/độ nghiêng
  return goal;
}
const related = (a, b) => { const A = sys.byId[a], B = sys.byId[b]; return a === b || A.parent === b || B.parent === a || (!!A.parent && A.parent === B.parent); };
async function focusBody(id, opt = {}) {
  const b = sys.byId[id]; if (!b || busy) return;
  scenes.leave(); director.off();
  const wasBody = state === 'body', prev = focus, far = !wasBody || !prev || !related(prev, id); state = 'body'; focus = id; userZoom = false; setBodyMode(id);
  sys.setBeltVisible(b.kind === 'asteroid'); const goal = bodyGoal(id, opt); sys.setBeltNear(Math.max(goal.r * 1.6, 4));
  const sceneName = id === 'trai-dat' && opt.earth ? 'earth' : 'body';
  emit('vt:select', { id });
  if (opt.snap) { sys.showOnly(id); emit('vt:scene', { scene: sceneName, id }); rig.set({ ...goal, target: sys.worldPos(id, live.clone()) }); rig.follow = goal.follow; return; }
  busy = true; sys.showOnly(null); sys.setBeltVisible(b.kind === 'asteroid' || far);
  try { await cine.fly(goal, { id, far }); } finally { busy = false; }
  sys.showOnly(id); sys.setBeltVisible(b.kind === 'asteroid'); emit('vt:scene', { scene: sceneName, id });
}
async function toSystem(snap) {
  if (state === 'pano') return; scenes.leave(); rig.setLink(null); state = 'system'; focus = null; sys.showOnly(null); sys.setOrbits(true); sys.setBeltVisible(true);
  sys.setBeltNear(0); post.grade('system');
  const snapped = snap === true; if (snapped) director.start(userMotion);
  emit('vt:scene', { scene: 'system' }); if (snapped) return;
  const v = director.overview(rig.s.yaw), yaw = rig.s.yaw + Math.atan2(Math.sin(v.yaw - rig.s.yaw), Math.cos(v.yaw - rig.s.yaw));
  await rig.to({ yaw, pitch: v.pitch, r: v.r, fov: v.fov, fx: v.fx, fy: v.fy, roll: v.roll, target: v.target, follow: null }, 1.6, 'io');
}
// Cảnh thước đo điện ảnh (#intro): Trái Đất ngược sáng, Mặt Trời ló sau đường cong, máy quay trôi chậm. K2 dùng lại qua window.__vt.intro().
const INTRO = { alpha: 0, r: 4.8, pitch: 0.2, fov: 40, fx: 0, fy: -0.3 };
function introShot(snap) {
  state = 'intro'; focus = 'trai-dat'; director.off(); sys.setOrbits(false); sys.setBeltVisible(false); post.grade('intro', snap); const b = sys.byId['trai-dat'];
  rig.s.minR = 2.4; rig.s.maxR = 40; rig.pitchMin = -0.5; rig.pitchMax = 0.7; rig.drift = { yaw: 0, pitch: 0.012, r: -0.01 };
  sys.byId['mat-trang'].angle = sys.byId['trai-dat'].angle + 2.2; const px = portrait(), g = { yaw: linkTo('trai-dat') + INTRO.alpha, pitch: INTRO.pitch, r: px ? INTRO.r * 1.5 : INTRO.r, fov: INTRO.fov, fx: 0, fy: px ? -0.12 : INTRO.fy, roll: 0.02, follow: follow('trai-dat') };
  emit('vt:scene', { scene: 'intro', id: 'trai-dat' });
  if (snap) { rig.set({ ...g, target: sys.worldPos('trai-dat', live.clone()) }); rig.follow = g.follow; return Promise.resolve(); }
  return rig.to(g, 2.5, 'io');
}
function fadeThen(fn) {
  const f = $('vt-fade'); if (reducedMotion) { fn(); return; }
  busy = true; f.classList.add('vt-in');
  setTimeout(async () => { await fn(); f.classList.remove('vt-in'); busy = false; }, 360);
}
function toPano() { if (busy || !focus || !landKind(focus)) return; cine.land(focus).catch((e) => { console.error('land', e); busy = false; document.body.classList.remove('vt-cine-on'); }); }
function fromPano() { fadeThen(async () => { pano.setGyro(false); cine.helmet.hide(); await scenes.leave(); state = 'body'; const g = bodyGoal(focus); rig.set({ ...g, target: sys.worldPos(focus, live.clone()) }); rig.follow = g.follow; sys.showOnly(focus); emit('vt:scene', { scene: 'body', id: focus }); }); }

// ---- sự kiện từ UI
addEventListener('vt:go', e => { const d = e.detail || {};
  if (scenes.has(d.scene) && d.scene !== 'cloud') { if (!busy) scenes.go(d.scene, d); }
  else if (d.scene === 'system') toSystem(); else if (d.scene === 'intro') { if (!busy) { cine.intro.play({ replay: true }); } }
  else if (d.scene === 'body') focusBody(d.id); else if (d.scene === 'earth') focusBody('trai-dat', { earth: true });
  else if (d.scene === 'pano') { if (state === 'pano') return; if (focus !== d.id || state !== 'body') focusBody(d.id).then(toPano); else toPano(); } });
addEventListener('vt:land', (e) => { const d = e.detail || {}; if (state === 'pano') return; if (d.id && (focus !== d.id || state !== 'body')) focusBody(d.id).then(toPano); else toPano(); });
addEventListener('vt:back', () => { if (busy) return; if (state === 'pano') fromPano(); else if (state !== 'system') toSystem(); });
addEventListener('vt:settings', e => { const d = e.detail || {}; if ('reduceMotion' in d) { userMotion = !d.reduceMotion && !reducedMotion; rig.motion = userMotion; } });

rig.bind(canvas, (x, y) => { if (state === 'intro' || busy || scenes.active) return; const r = canvas.getBoundingClientRect();
  const id = sys.pickAt(x - r.left, y - r.top, camera, r.width, r.height); if (id && id !== focus) focusBody(id); }, () => state !== 'pano' && state !== 'intro' && !busy && !scenes.active);

// canh lại khung (mở/thu cột, thẻ đổi nấc, xoay màn, đổi cỡ cửa sổ, pd-an): so khung đích với khung ĐANG áp trên máy quay, không nhớ cờ của lần trước
// -> mọi đường vào đều tự đúng. Đúng sẵn thì không động tới; người dùng đang kéo/chụm thì đợi; tự zoom rồi thì giữ r.
let lastPort = portrait();
setInterval(() => {
  if (busy || rig.tween || rig.pointerCount()) return; const pt = portrait(), turned = pt !== lastPort; lastPort = pt; // xoay dọc/ngang: dựng lại cả r
  if (state === 'system') { if (turned) director.relayout(userMotion); return; }
  if (state !== 'body') return;
  const fr = frameFor(); if (!turned && Math.abs(fr.fx - rig.s.fx) < 0.004 && Math.abs(fr.fy - rig.s.fy) < 8 / R.size.h) return;
  const b = sys.byId[focus], goal = { fx: fr.fx, fy: fr.fy };
  if (turned || !userZoom) goal.r = fitR(b, b.ring ? 0.95 : b.kind === 'asteroid' ? 0.55 : 0.78, 42);
  rig.to(goal, turned ? 0.6 : 0.7, 'io');
}, 450);
canvas.addEventListener('wheel', () => { userZoom = true; }); canvas.addEventListener('pointerdown', () => { if (rig.pointerCount() > 0) userZoom = true; });
// ---- ngữ cảnh cho điện ảnh + cảnh đăng ký (E2 cắm cảnh địa cầu qua __vt.scenes.register)
const ctxObj = { THREE, scene, camera, rig, sys, post, sky, R, pano, director, emit, scenes, canvas, portrait, sysR, get state() { return state; }, get focus() { return focus; },
  setState: v => { state = v; }, setBusy: v => { busy = v; }, motion: () => userMotion, enterIntro: () => introShot(true), toSystemSnap: () => toSystem(true), sunDisc: v => { discOverride = v; },
  fade: on => $('vt-fade').classList.toggle('vt-in', !!on), reframe: id => { const g = bodyGoal(id); return rig.to(g, 1.4, 'io'); } };
Object.defineProperties(sceneCtx, Object.getOwnPropertyDescriptors(ctxObj)); const cine = createCine(ctxObj);
// ---- vòng vẽ
let orbScale = 1;
const bootT = performance.now(); // 4 giây đầu: vẽ hết tốc độ (biên dịch shader, tải ảnh)
const isActive = () => busy || !!rig.tween || !!scenes.active || state === 'intro' || state === 'pano' || state === 'fx' || rig.pointerCount() > 0 || recentInput() || document.body.classList.contains('vt-cine-on') || performance.now() - bootT < 4000;
startLoop((dt, t) => {
  if (!power.battery && isActive()) tickQuality(dt); // đo fps tự hạ bậc chỉ khi đang vẽ hết tốc độ (đứng yên bị hạ trần nên fps thấp là chủ ý)
  cine.update(dt); scenes.update(dt, t);
  const home = state === 'system' && !scenes.active && !cine.intro.running; sky.setSystem(home); cineLook.value = home || state === 'intro' ? 1 : 0;
  if (scenes.render()) { director.off(); return; }
  if (state === 'pano') { pano.update(dt, userMotion); R.renderer.setRenderTarget(null); R.renderer.render(pano.scene, pano.camera); return; }
  if (home && !busy && !rig.tween) director.update(dt, userMotion); else if (!home && state !== 'intro') director.off();
  rig.step(dt, t); rig.apply(aspect(), t);
  sys.sun.setDisc(discOverride != null ? discOverride : home ? director.disc : state === 'system' || focus === 'mat-troi' ? 1 : 0.42);
  { const o = sys.orbitUniforms, pr = window.__vtDpr || 1, on = director.mode !== 'cine' && recentInput(3500) ? 1 : 0;
    o.uRes.value.set(R.size.w * pr, R.size.h * pr); o.uTouch.value += (on - o.uTouch.value) * Math.min(1, dt * 4); }
  orbScale += ((state === 'system' ? 0.22 : 0.06) - orbScale) * Math.min(1, dt * 1.5); sys.update(dt, t, userMotion, camera, orbScale);
  sky.update(camera, t); sys.sun.updateFlare(camera, sys.occl(), aspect(), dt);
  post.render(scene, camera, sys.sun.overlay, t, dt);
}, params.get('fps') === '1', isActive);

Promise.race([Promise.all([...pending, ephemReady, sys.ready]), new Promise(r => setTimeout(r, 9000))]).then(() => {
  sys.applyAngles(new Date()); $('vt-load').classList.add('vt-done');
  const h = location.hash.slice(1);
  const auto = !h && !params.has('nointro') && (params.has('intro') || (!navigator.webdriver && !introSeen() && !reducedMotion));
  if (h === 'intro0') introShot(true); else if (h === 'intro' || auto) { rig.set({ yaw: 0.35, pitch: 0.58, r: sysR(), fov: 50, target: new THREE.Vector3() }); cine.intro.play({ replay: h === 'intro' }); }
  else if (sys.byId[h]) focusBody(h, { snap: true });
  else { rig.set({ fov: 50 }); sys.setOrbits(true); director.start(userMotion); emit('vt:scene', { scene: 'system' }); }
  if (!(h === 'intro' || auto)) post.grade(h === 'intro0' ? 'intro' : (sys.byId[h] && sys.byId[h].grade) || (sys.byId[h] ? 'neutral' : 'system'), true);
  setTimeout(() => { if (!window.__vtUi) mountFallbackUi({ back: () => emit('vt:back'), land: () => emit('vt:go', { scene: 'pano', id: focus }), get: () => ({ state, focus, b: focus && sys.byId[focus] }) }); }, 2500);
});
window.__vt = { director, focus: id => focusBody(id), back: () => emit('vt:back'), land: toPano, intro: () => cine.intro.play({ replay: true }), system: toSystem, get state() { return state; },
  rig, camera, sys, post, sky, pano, emit, scenes, cine, sound: cine.sound, renderer: R.renderer };
