/* rb-voice.js - Rubi nói thành tiếng bằng mp3 thu sẵn (KHÔNG dùng giọng máy trình duyệt). Lời thoại tách theo câu; câu nào có trong js/data/voice.json thì phát,
 * câu ghép theo thế thì chỉ có chữ. Phụ đề chính là chữ trong bong bóng: câu chưa đọc tới nhạt hơn. Một lúc chỉ một tiếng; người dùng xoay khối thì giọng nhường;
 * thiếu tệp / mạng chậm thì im lặng, chữ vẫn đủ. Phát qua AudioContext của rb-audio.js (mở khoá iOS). Bật/tắt: RB.set 'voice' (riêng với tiếng hiệu ứng).
 * Chuyển sang R2: đặt window.RB.voiceBase = 'https://.../rubik/voice/' (cấu trúc <lang>/<hash>.mp3 giữ nguyên).
 * API: createVoice(anim) -> RB.voice = { say(bubble, text), stop(), isOn(), set(on), info() }. Sự kiện window 'rb:voice' khi bật/tắt. */
import { audioCtx, unlock } from './rb-audio.js';
import { get, set } from './rb-set.js';

const SLOW = 2500, AGAIN = 9000;   // quá SLOW ms chưa tải xong thì bỏ (nói muộn còn khó chịu hơn im); cùng một câu không lặp trong AGAIN ms
const split = (t) => (String(t).match(/[^.!?…]+(?:[.!?…]+|$)/g) || []).map((s) => s.trim()).filter(Boolean);
const lang = () => (window.RB.i18n && window.RB.i18n.lang === 'en' ? 'en' : 'vi');
const isOn = () => get('voice', true) !== false;

export function createVoice(anim) {
  const RB = window.RB, cache = new Map(), said = {}, log = [];
  let man = null, loading = null, token = 0, src = null, gain = null, now = null;
  function manifest() {
    if (man) return Promise.resolve(man);
    if (!loading) loading = fetch(new URL('data/voice.json', import.meta.url)).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((j) => (man = j))
      .catch(() => { loading = null; return null; });
    return loading;
  }
  const url = (l, h) => (RB.voiceBase || new URL('../audio/voice/', import.meta.url).href) + l + '/' + h + '.mp3';
  function buffer(u, ctx) {
    let p = cache.get(u);
    if (!p) {
      p = fetch(u).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((a) => new Promise((res, rej) => { ctx.decodeAudioData(a, res, rej); }));
      cache.set(u, p); p.catch(() => cache.delete(u));
      if (cache.size > 40) cache.delete(cache.keys().next().value);
    }
    return p;
  }
  function stop() {
    token++;
    if (src) {
      const s = src, g = gain, t = s.context.currentTime; src = null; s.onended = null;
      try { g.gain.setTargetAtTime(0, t, 0.02); s.stop(t + 0.1); } catch (e) { /* đã dừng */ }
    }
    if (now) { now.forEach((n) => n.classList.remove('rb-vwait')); now = null; }
  }
  const wait = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
  function start(ctx, buf) {
    return new Promise((res) => {
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = Math.min(1, +get('vol', 0.8) * 1.15);
      s.connect(g); g.connect(ctx.destination); src = s; gain = g; s.onended = () => { if (src === s) src = null; res(); }; s.start(0);
    });
  }
  async function say(el, text) {
    stop(); const my = token;
    if (!isOn() || !text || document.hidden) return;
    const m = await manifest(); if (!m || my !== token) return;
    const l = lang(), parts = split(text), map = m[l] || {}, list = [];
    for (const s of parts) { const v = map[s]; if (!v) break; list.push({ s, h: v[0] }); }   // chỉ đọc đoạn đầu gồm toàn câu cố định
    const t = performance.now(); if (!list.length || (list.length === 1 && t - (said[list[0].s] || -1e9) < AGAIN)) return;
    const ctx = audioCtx(); if (!ctx) return;
    if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    const bufs = list.map((x) => buffer(url(l, x.h), ctx).catch(() => null));
    const first = await wait(bufs[0], SLOW); if (!first || my !== token || ctx.state !== 'running' || (el && el.textContent !== text)) return;
    let spans = [];
    if (el && list.length > 1) {   // phụ đề theo câu: mỗi câu một span, câu chưa tới nhạt hơn
      el.textContent = '';
      spans = parts.map((s, i) => { const n = document.createElement('span'); n.textContent = s; el.append(n, i < parts.length - 1 ? ' ' : ''); return n; });
      now = spans;
    }
    for (let i = 0; i < list.length; i++) {
      const b = i ? await wait(bufs[i], SLOW) : first;
      if (!b || my !== token) break;
      spans.forEach((n, j) => n.classList.toggle('rb-vwait', j > i && j < list.length));
      said[list[i].s] = performance.now(); log.push({ lang: l, text: list[i].s, at: Math.round(performance.now()), d: b.duration }); if (log.length > 60) log.shift();
      await start(ctx, b); if (my !== token) return;
    }
    if (my === token) spans.forEach((n) => n.classList.remove('rb-vwait'));
  }
  const api = { say, stop, isOn, set(v) { set('voice', !!v); if (v) unlock(); else stop(); dispatchEvent(new CustomEvent('rb:voice')); },
    info: () => ({ on: isOn(), playing: !!src, log: log.slice() }) };
  anim.on('start', (job) => { if (job && job.source !== 'player' && job.source !== 'lesson' && job.source !== 'scramble') stop(); });   // tay người xoay: giọng nhường
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  addEventListener('pagehide', stop); addEventListener('rb:lang', stop);
  RB.voice = api;
  return api;
}
