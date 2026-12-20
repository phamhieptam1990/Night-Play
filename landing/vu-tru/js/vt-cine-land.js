// Hạ cánh nhập vai. Loại: 'rock' (đá), 'cloud' (lơ lửng trong tầng mây), 'sun' (dừng ở khoảng cách an toàn).
// Chuỗi 'rock' ĐỔI THANG (không bao giờ thấy cả quả cầu cùng dù): quỹ đạo (quả cầu lớn dần) -> xuyên plasma, quả cầu lấp đầy khung -> loé, cắt vào cảnh 360° nhìn từ trên cao
// (đường chân trời + mặt đất phẳng, dù Ở TRÊN ĐẦU) -> đất lao tới, bụi -> chạm đất -> nhìn xuống chân (dấu giày theo màu đất) -> ngẩng lên vào 360°.
import * as THREE from 'three';
import { makeSimPano } from './vt-simpano.js';
import { hasCloud } from './vt-cine-cloud.js';
import { hasTerrain } from './vt-terrain.js';

const REAL = { 'sao-hoa': { src: 'img/pano-sao-hoa.webp', hz: 0.63 } }; // hz = góc ngẩng (rad) của đường chân trời trong ảnh equirect
const SIM_HZ = -0.086;
const ATMO = { 'sao-hoa': { chute: true, dust: [200, 130, 90] }, 'sao-kim': { chute: false, dust: [210, 160, 90] }, titan: { chute: true, dust: [180, 120, 60] } };
const DUST = { 'mat-trang': [170, 168, 160], 'sao-thuy': [140, 130, 120], default: [170, 165, 155] };
export const landKind = (id) => (id === 'mat-troi' ? 'sun' : hasCloud(id) ? 'cloud' : id === 'trai-dat' ? null : 'rock');
const eIn = (k) => k * k, eO = (k) => 1 - Math.pow(1 - k, 3), lerp = (a, b, k) => a + (b - a) * k, cl01 = (k) => Math.min(1, Math.max(0, k)), pulse = (k, c, w) => Math.exp(-Math.pow((k - c) / w, 2));

export function createLanding(ctx, cine) {
  const { rig, pano } = ctx, { fx, audio, helmet, title } = cine; let live = null, simCache = {};
  const simTex = (id) => { if (!simCache[id]) { const t = new THREE.CanvasTexture(makeSimPano(id)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; simCache[id] = t; } return simCache[id]; };
  const horizon = (id) => (REAL[id] ? REAL[id].hz : SIM_HZ), endPitch = (id) => (REAL[id] ? 0.45 : 0.12), dustOf = (id, at) => (at ? at.dust : DUST[id] || DUST.default);
  function info(id) {
    const b = title.body(id) || { num: {} }, n = b.num || {}, g = n.g || 1.6, dia = n.diaKm || 3000, at = ATMO[id], kind = landKind(id);
    const v0 = Math.min(11, Math.max(0.3, Math.sqrt(g * dia * 1000) / 1000 * (at ? 1.1 : 1.0)));
    return { g, dia, at, kind, v0, alt0: kind === 'sun' ? 6e5 : at || kind === 'cloud' ? 140 : 18, t0: n.tMean ?? 0, cold: (n.tMean ?? 0) < -100, peak: kind === 'sun' ? 5500 : at ? (id === 'sao-kim' ? 600 : 1500) : kind === 'cloud' ? 900 : (n.tMean ?? 0) + 40 };
  }
  async function run(id) {
    const I = info(id), b = ctx.sys.byId[id], motion = ctx.motion(); if (!b || !I.kind) return;
    document.body.classList.add('vt-cine-on'); fx.letter(false); ctx.setBusy(true); audio.bed(I.at || I.kind === 'cloud' ? 'atmo' : 'body');
    if (!motion) { ctx.fade(true); await cine.sleep(380); await arrive(id, I, false); ctx.fade(false); document.body.classList.remove('vt-cine-on'); ctx.setBusy(false); return; }
    if (I.kind === 'rock') return descend(id, I, b);
    const dur = I.kind === 'sun' ? 5.5 : 4.8, pl = true, minR = rig.s.minR; rig.s.minR = 0.02;
    helmet.show(I.cold ? 'cold' : ''); helmet.say('entry', 1500); audio.breath(1); audio.radio(true); audio.beep(); audio.riser(dur * 0.7, 0.3); audio.wind(0.3);
    fx.tint(I.kind === 'sun' ? [255, 230, 190] : [255, 140, 60]);
    const cam = rig.to({ r: I.kind === 'sun' ? b.size * 3.2 : b.size * 1.35, fov: 62, pitch: 0.42, roll: 0.05, fx: 0, fy: 0, yaw: Math.PI * 0.9 }, dur, 'in');
    await cine.anim(dur, (k) => {
      rig.shake = 1 + 7 * eIn(k); fx.plasma = pl ? cl01((k - 0.12) / 0.2) * (1 - cl01((k - 0.55) / 0.2)) * (I.kind === 'sun' ? 1.2 : 1) : 0;
      const alt = I.alt0 * Math.pow(1 - eO(k), 1.6), spd = I.v0 * (1 - eIn(Math.min(1, k * 1.05))) ** 1.4, heat = pulse(k, 0.32, 0.18), temp = I.t0 + (I.peak - I.t0) * heat;
      helmet.hud({ alt: I.kind === 'sun' ? alt * 0.15 : alt, spd, temp, g: 1 + 6 * pulse(k, 0.45, 0.12) }, temp > 500); audio.wind(0.2 + 0.8 * Math.sin(Math.min(1, k / 0.6) * Math.PI * 0.5) * (1 - 0.5 * cl01((k - 0.6) / 0.4)));
    }, (k) => k);
    await cam; fx.plasma = 0; rig.shake = 1; rig.s.minR = minR;
    if (I.kind === 'sun') { helmet.say('sun', 3200); await cine.sleep(3300); helmet.hide(); audio.breath(0); audio.radio(false); audio.wind(0); await restore(id); ctx.setBusy(false); return; }
    fx.flash(1); audio.thud(); helmet.quake(); await arrive(id, I, true);
    audio.breath(0.4); audio.radio(false); audio.wind(0.35); document.body.classList.remove('vt-cine-on'); ctx.setBusy(false);
  }
  // ---- 'rock': quỹ đạo -> plasma (quả cầu lấp khung) -> cảnh 360° từ trên cao -> chạm đất -> nhìn xuống -> ngẩng lên
  async function descend(id, I, b) {
    const hz = horizon(id), D = I.at ? 8.2 : 6.6, kCut = I.at ? 0.4 : 0.34, minR = rig.s.minR, dust = dustOf(id, I.at); let chuted = false, burned = false, cut = false, tdown = false;
    rig.s.minR = 0.02; const src = REAL[id] ? REAL[id].src : simTex(id); await pano.enter(src, id, hz - 0.3); pano.st.lock = true; pano.st.fov = 100;
    helmet.show(I.cold ? 'cold' : ''); helmet.say(I.at ? 'entry' : 'burn', 1500); audio.breath(1); audio.radio(true); audio.beep(); audio.riser(D * 0.7, 0.3); audio.wind(I.at ? 0.3 : 0);
    fx.tint(I.at ? [255, 140, 60] : [255, 190, 120]); helmet.hud({ alt: I.alt0 * 40, spd: I.v0, temp: I.t0, g: 0 }, false);
    rig.to({ r: b.size * 1.12, fov: 64, pitch: 0.4, roll: 0.05, fx: 0, fy: 0, yaw: Math.PI * 0.9 }, D * kCut, 'in');
    await cine.anim(D, (k) => {
      const u = cl01((k - kCut) / (1 - kCut)), alt = I.alt0 * Math.pow(1 - eO(k), 1.7) * (k < kCut ? 12 : 1), spd = Math.min(I.v0 * (1 - eIn(Math.min(1, k * 1.05))) ** 1.4, (I.at ? 4 : 1) * Math.sqrt(2 * I.g * alt * 1000) / 1000 + 0.004);
      const heat = I.at ? pulse(k, kCut * 0.85, 0.16) : 0, temp = I.t0 + (I.peak - I.t0) * heat, gl = 1 + (I.at ? 8 * pulse(k, kCut * 0.95, 0.09) + (chuted ? 2.4 * pulse(k, 0.6, 0.04) : 0) : 0) + (k > 0.8 ? 0.9 * pulse(k, 0.9, 0.08) : 0);
      rig.shake = 1 + 7 * eIn(Math.min(1, k / kCut)) * (cut ? 0.4 : 1); helmet.hud({ alt, spd, temp, g: gl }, temp > 500);
      fx.plasma = I.at ? cl01((k - 0.1) / 0.18) * (1 - cl01((k - kCut) / 0.18)) : 0; audio.wind(I.at ? 0.2 + 0.8 * pulse(k, 0.45, 0.25) : 0);
      if (!cut && k >= kCut) { cut = true; ctx.setState('pano'); rig.tween = null; rig.s.minR = minR; fx.flash(I.at ? 1 : 0.85); audio.boom(0.35); helmet.slim(true); helmet.show(I.cold ? 'cold' : ''); helmet.slim(false); }
      if (cut) { // dưới mây: đường chân trời + đất phẳng nhìn từ cao, ngày càng gần
        const e = u * u * (1.6 - 0.6 * u); pano.st.fov = lerp(innerWidth > innerHeight ? 66 : 98, innerWidth > innerHeight ? 52 : 60, e); pano.st.pitch = hz - lerp(0.34, 0.08, e) + Math.sin(k * 190) * 0.0035 * rig.shake; pano.st.yaw = lerp(0, 0.45, u);
      }
      if (I.at && I.at.chute && !chuted && cut && u > 0.1) { chuted = true; helmet.chute(true); helmet.say('chute', 1300); audio.boom(0.4); }
      if (!burned && k > 0.78) { burned = true; helmet.say('burn', 1100); audio.riser(1.2, 0.25); fx.dust(dust, 0.7); }
      if (!tdown && k > 0.95) { tdown = true; fx.dust(dust, 1.6); }
    }, (k) => k);
    fx.plasma = 0; rig.shake = 1; helmet.chute(false);
    fx.flash(0.8); audio.thud(); helmet.quake(); ctx.emit('vt:land-start', { id }); // chạm đất: nhìn xuống chân
    helmet.slim(false); helmet.say('land', 2000); helmet.ground(id); helmet.hud({ alt: 0, spd: 0, temp: I.t0, g: I.g, surf: true }, false); audio.breath(0.4); audio.radio(false); audio.wind(I.at ? 0.18 : 0);
    await cine.sleep(1900);
    if (hasTerrain(id)) { helmet.hide(); helmet.ground(null); helmet.slim(false); pano.st.lock = false; document.body.classList.remove('vt-cine-on'); ctx.setBusy(false); await ctx.scenes.go('walk', { id, from: 'body' }); return; } // có địa hình thật -> đi bộ thay vì 360°
    helmet.say('look', 2200);
    pano.st.pitch = hz - 0.45; pano.st.fov = 64; helmet.ground(null); helmet.slim(true);
    const p0 = pano.st.pitch, p1 = endPitch(id); await cine.anim(2.2, (k) => { pano.st.pitch = p0 + (p1 - p0) * k; pano.st.fov = lerp(64, 75, k); }, eO);
    pano.st.lock = false; if (!REAL[id]) helmet.say('sim', 2400); ctx.emit('vt:scene', { scene: 'pano', id }); audio.breath(0.25);
    document.body.classList.remove('vt-cine-on'); ctx.setBusy(false);
  }
  async function restore(id) { ctx.reframe(id); document.body.classList.remove('vt-cine-on'); }
  // vào cảnh đích không chuỗi (giảm chuyển động) hoặc tầng mây
  async function arrive(id, I, cinematic) {
    ctx.emit('vt:land-start', { id });
    if (I.kind === 'cloud') { await ctx.scenes.go('cloud', { id }); ctx.setState('pano'); ctx.emit('vt:scene', { scene: 'pano', id }); helmet.slim(true); helmet.say('cloud', 2600); return; }
    if (I.kind === 'rock' && hasTerrain(id)) { await ctx.scenes.go('walk', { id, from: 'body' }); return; }
    const src = REAL[id] ? REAL[id].src : simTex(id); await pano.enter(src, id, endPitch(id)); ctx.setState('pano'); ctx.emit('vt:scene', { scene: 'pano', id });
    if (!REAL[id]) helmet.say('sim', 2400);
    if (cinematic) { helmet.slim(true); audio.breath(0.25); }
  }
  const api = (id) => run(id);
  api.update = () => {}; api.leave = () => { helmet.hide(); fx.plasma = 0; pano.st.lock = false; };
  api.kind = landKind;
  return api;
}
