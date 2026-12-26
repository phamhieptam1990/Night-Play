// Chạy TRONG trang, trước mọi script: đồng hồ ảo (rAF, performance.now, Date.now, setTimeout/Interval, CSS animation),
// AudioContext ngoại tuyến (ghi tiếng đúng theo đồng hồ ảo) và bắt tiếng mp3 lời kể (ghi mốc phát để ghép sau).
module.exports = function install(seconds) {
  const realNow = performance.now.bind(performance), rRaf = window.requestAnimationFrame.bind(window);
  const rSet = window.setTimeout.bind(window), rClear = window.clearTimeout.bind(window), D0 = Date.now() - realNow();
  let manual = false, vnow = 0, seq = 0;
  const now = () => (manual ? vnow : realNow()), rafs = new Map(), timers = new Map(), seen = new WeakMap();
  performance.now = now; Date.now = () => Math.round(D0 + now());
  window.requestAnimationFrame = (cb) => { if (!manual) return rRaf((t) => (manual ? rafs.set(++seq, cb) : cb(t))); rafs.set(++seq, cb); return seq; };
  window.cancelAnimationFrame = (id) => rafs.delete(id);
  const arm = (id, t) => { t.real = rSet(() => { if (manual) return; fire(id, t); }, Math.max(0, t.due - realNow())); };
  const fire = (id, t) => {
    if (t.every == null) timers.delete(id); else { t.due += Math.max(t.every, 4); if (!manual) arm(id, t); }
    if (typeof t.fn === 'function') { try { t.fn(...t.args); } catch (e) { console.error(e); } }
  };
  const add = (fn, ms, every, args) => { const id = ++seq + 1e6, t = { fn, args, due: now() + (+ms || 0), every }; timers.set(id, t); if (!manual) arm(id, t); return id; };
  window.setTimeout = (fn, ms, ...a) => add(fn, ms, null, a);
  window.setInterval = (fn, ms, ...a) => add(fn, ms, +ms || 4, a);
  window.clearTimeout = window.clearInterval = (id) => { const t = timers.get(id); if (t) { rClear(t.real); timers.delete(id); } };

  function syncAnims() {
    for (const a of document.getAnimations()) {
      if (!seen.has(a)) seen.set(a, vnow - (a.playState === 'running' && !manualSeen ? a.currentTime || 0 : 0));
      a.pause(); a.currentTime = Math.max(0, vnow - seen.get(a));
    }
    manualSeen = true;
  }
  let manualSeen = false;

  // tiếng: thay AudioContext bằng bản ngoại tuyến, tự coi là "running"
  const Off = window.OfflineAudioContext, SR = 48000, ctxs = [];
  const susp = Off.prototype.suspend, res = Off.prototype.resume;
  class Fake extends Off {
    constructor() { super(2, Math.ceil(SR * seconds), SR); ctxs.push(this); this.resume = () => Promise.resolve(); this.suspend = () => Promise.resolve(); this.close = () => Promise.resolve(); }
    get state() { return 'running'; }
  }
  window.AudioContext = window.webkitAudioContext = Fake;

  // mp3 (lời kể): không phát thật, chỉ ghi mốc; currentTime chạy theo đồng hồ ảo để phụ đề khớp
  const media = [], playing = new WeakMap();
  HTMLMediaElement.prototype.play = function play() {
    const r = { src: this.currentSrc || this.src, at: now() }; media.push(r); playing.set(this, r);
    Object.defineProperty(this, 'currentTime', { configurable: true, get: () => (now() - r.at) / 1000, set: () => {} });
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function pause() { const r = playing.get(this); if (r && r.stop == null) r.stop = now(); };

  const A = { next: null, done: null, t0: 0 };
  window.__vm = {
    go() { vnow = realNow(); manual = true; for (const t of timers.values()) rClear(t.real); },
    step(ms) {
      const end = vnow + ms;
      for (;;) { // hẹn giờ tới hạn, theo thứ tự
        let best = null, bid = 0; for (const [id, t] of timers) if (t.due <= end && (!best || t.due < best.due)) { best = t; bid = id; }
        if (!best) break; vnow = Math.max(vnow, best.due); fire(bid, best);
      }
      vnow = end; const cbs = [...rafs.values()]; rafs.clear(); cbs.forEach((cb) => { try { cb(vnow); } catch (e) { console.error(e); } });
      syncAnims();
    },
    sync: syncAnims,
    nctx: () => ctxs.length,
    audioStart(fps) { // gọi sau khi mọi lệnh ở giây 0 đã xếp xong
      A.t0 = vnow; const c = ctxs[0]; if (!c) return false;
      A.next = susp.call(c, 1 / fps); A.done = c.startRendering(); return true;
    },
    async audioStep(i, fps) { // đợi tiếng tới đúng mốc khung i rồi hẹn mốc kế
      const c = ctxs[0]; await A.next; A.next = (i + 1) / fps < seconds - 0.02 ? susp.call(c, (i + 1) / fps) : null;
    },
    audioResume() { res.call(ctxs[0]); },
    async audioResult() {
      if (A.next) { await A.next; res.call(ctxs[0]); } // mốc hẹn sau khung cuối: chạy nốt
      const b = await A.done, l = b.getChannelData(0), r = b.getChannelData(1), out = new Float32Array(b.length * 2);
      for (let i = 0; i < b.length; i++) { out[i * 2] = l[i]; out[i * 2 + 1] = r[i]; }
      const u = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
      return { sr: SR, pcm: btoa(s), media: media.map((m) => ({ src: m.src, at: (m.at - A.t0) / 1000, stop: m.stop == null ? null : (m.stop - A.t0) / 1000 })) };
    },
  };
};
