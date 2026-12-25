// Tiếng thật từ tàu thăm dò: tải data/sounds-real.json, phát 1 bản ghi (m4a/mp3) bằng <audio>.
// Sự kiện: vt:real-state {id, file, playing}, vt:real-time {t, d}. Đường dẫn gốc: window.__vtVoiceBase (R2) + 'real/', rơi về audio/real/.
// Quy ước không phát chồng: khi phát gửi vt:media-play {src:'real'}; nghe vt:media-play của nguồn khác thì dừng.
import './vt-remote.js';
import { S } from './vt-ui-state.js';

const emit = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
let data = null, loading = null, cur = null, audio = null, token = 0;
export const list = (id) => (data && data[id]) || [];
export const load = () => loading || (loading = fetch('data/sounds-real.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((j) => (data = j)));
export const has = async (id) => { await load(); return list(id).length > 0; };
// Nghe tiếng thật thì tắt hẳn nhạc nền + âm môi trường (mức 0).
const duck = (on) => { const a = window.__vt && window.__vt.cine && window.__vt.cine.audio; if (a && a.duck) a.duck(on ? 0 : 1, 'real'); };
const url = (f, local) => ((local ? 'audio/' : (window.__vtVoiceBase || 'audio/')) + 'real/' + f);

export function stop() {
  token++;
  if (audio) { try { audio.pause(); } catch (e) { /* đã dừng */ } audio.removeAttribute('src'); audio.load(); audio = null; }
  const was = cur; cur = null; if (was) { duck(false); emit('vt:real-state', { id: was.id, file: was.file, playing: false }); }
}
export function play(id, i) {
  const e = list(id)[i]; if (!e || S.sound === false) return Promise.resolve(false);
  stop(); const tok = ++token;
  if (window.__vtVoice) window.__vtVoice.stop();
  emit('vt:media-play', { src: 'real' });
  const a = (audio = new Audio()); a.preload = 'auto'; cur = { id, file: e.file, i }; let fell = false;
  a.addEventListener('error', () => { // thử lại tệp cùng nguồn; vẫn lỗi thì dừng (nhạc nền trở lại)
    if (tok !== token) return;
    if (!fell && window.__vtVoiceBase) { fell = true; a.src = url(e.file, true); a.play().catch(() => { if (tok === token) stop(); }); } else stop();
  });
  a.addEventListener('timeupdate', () => emit('vt:real-time', { t: a.currentTime, d: a.duration || 0 }));
  a.addEventListener('ended', () => { if (tok === token) stop(); });
  a.src = url(e.file, false); duck(true);
  emit('vt:real-state', { id, file: e.file, playing: true });
  return a.play().then(() => true, (x) => { if (tok === token && !fell && (!window.__vtVoiceBase || x.name === 'NotAllowedError')) stop(); return false; });
}
export const state = () => (cur ? { id: cur.id, file: cur.file, playing: true } : { id: null, file: null, playing: false });
export function seek(f) { if (audio && audio.duration) audio.currentTime = Math.max(0, Math.min(1, f)) * audio.duration; }
export function initSoundReal() {
  load();
  window.addEventListener('vt:media-play', (e) => { if (!e.detail || e.detail.src !== 'real') stop(); });
  window.addEventListener('vt:voice-state', (e) => { if (e.detail && e.detail.playing) stop(); });
  window.addEventListener('vt:go', stop); window.addEventListener('vt:back', stop);
  window.addEventListener('vt:settings', (e) => { if (e.detail && e.detail.sound === false) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.__vtReal = { play, stop, state, has };
}
