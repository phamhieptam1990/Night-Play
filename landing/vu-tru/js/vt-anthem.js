// Lõi phát quốc ca (mp3 trong audio/anthem/<ISO3>.mp3, gốc theo __vtVoiceBase như giọng đọc). Không có UI ở đây.
// API: anthem.play(id, file) / stop() / state(); sự kiện: vt:anthem-state {id, playing, t, d, err}. Phối hợp: phát thì báo vt:media-play {src:'anthem'}, nghe bên khác phát thì dừng.
import './vt-remote.js';
import { S } from './vt-ui-state.js';
import { stop as stopVoice } from './vt-voice.js';

const emit = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
const base = () => (window.__vtVoiceBase || 'audio/');
const st = { id: null, audio: null, playing: false };
const duck = (on) => { const a = window.__vt && window.__vt.cine && window.__vt.cine.audio; if (a && a.duck) a.duck(on ? 0.25 : 1); };
const push = (extra) => emit('vt:anthem-state', { id: st.id, playing: st.playing, t: st.audio ? st.audio.currentTime : 0, d: st.audio && isFinite(st.audio.duration) ? st.audio.duration : 0, ...extra });

export function stop() {
  const a = st.audio, was = st.id; st.audio = null; st.id = null; st.playing = false;
  if (a) { try { a.pause(); } catch (e) { /* đã dừng */ } a.removeAttribute('src'); a.load(); }
  duck(false); if (was) emit('vt:anthem-state', { id: null, was, playing: false, t: 0, d: 0 });
}
export async function play(id, file) {
  stop(); if (S.sound === false) return false;
  try { stopVoice(); } catch (e) { /* chưa sẵn sàng */ }
  emit('vt:media-play', { src: 'anthem' });
  const a = new Audio(); a.preload = 'auto'; a.src = base() + file; Object.assign(st, { id, audio: a, playing: true });
  a.addEventListener('timeupdate', () => { if (st.audio === a) push(); });
  a.addEventListener('loadedmetadata', () => { if (st.audio === a) push(); });
  a.addEventListener('ended', () => { if (st.audio === a) stop(); });
  a.addEventListener('error', () => { if (st.audio === a) { stop(); emit('vt:anthem-state', { id: null, was: id, playing: false, err: true, t: 0, d: 0 }); } });
  duck(true); push();
  try { await a.play(); } catch (e) { if (st.audio === a) { stop(); emit('vt:anthem-state', { id: null, was: id, playing: false, err: true, t: 0, d: 0 }); } return false; }
  return st.audio === a;
}
export const state = () => ({ id: st.id, playing: st.playing });
export const seek = (f) => { const a = st.audio; if (a && isFinite(a.duration)) a.currentTime = Math.max(0, Math.min(1, f)) * a.duration; };

export function initAnthem() {
  window.addEventListener('vt:media-play', (e) => { if (((e.detail || {}).src) !== 'anthem') stop(); });
  window.addEventListener('vt:go', stop); window.addEventListener('vt:back', stop);
  window.addEventListener('vt:scene', (e) => { const d = e.detail || {}; if (st.id && !(d.scene === 'country' && d.id === st.id)) stop(); });
  window.addEventListener('vt:settings', (e) => { if (((e.detail || {}).sound) === false) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.__vtAnthem = { play, stop, state, seek };
}
