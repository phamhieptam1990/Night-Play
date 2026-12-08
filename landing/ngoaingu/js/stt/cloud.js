/* NGHE ĐA NGÔN NGỮ qua Groq Whisper (server/roleplay-stt.js, chỉ người có gói AI): thu mic bằng MediaRecorder (nén opus/aac, ≤ 15 s), tự biết lúc người học BẮT ĐẦU / DỨT LỜI bằng mức âm
   (không cần thư viện VAD), gửi base64 lên /api/roleplay/stt, nhận chữ. Cùng hợp đồng Speech.listen(lang, {onStart,onText,onInterim,onEnd,onError,silenceMs}); mỗi lần chỉ nghe MỘT câu rồi dừng.
   Lỗi cổng (chưa có gói, hết phút, tắt…) → onError("other") và tự tắt bộ nghe đám mây ở phiên này để lần sau lùi về Web Speech. */
const MIMES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
const TH = 0.02, START_POLLS = 2, POLL = 50, PREROLL = 1200, WAIT = 9000, MAX = 13500, MIN_BYTES = 1500;
let broken = false;
const mime = () => (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported ? MIMES.find((m) => MediaRecorder.isTypeSupported(m)) : "") || "";
export const supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && mime() && (window.AudioContext || window.webkitAudioContext));
export const isBroken = () => broken;
const b64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = no; r.readAsDataURL(blob); });

/* post(path, body) → JSON (rp-api.js post): ném lỗi có .code khi server từ chối */
export function listenCloud(lang, cb, post, onSec) {
  let stopped = false, ctx = null, stream = null, rec = null, tm = 0, speaking = false, loud = 0, t0 = Date.now(), recAt = 0, lastVoice = 0, spoke = 0, finished = false;
  const type = mime();
  const quit = () => {
    stopped = true;
    clearInterval(tm);
    try { if (rec && rec.state !== "inactive") { rec.onstop = null; rec.stop(); } } catch (e) {}
    try { stream && stream.getTracks().forEach((x) => x.stop()); } catch (e) {}
    try { ctx && ctx.close(); } catch (e) {}
  };
  const end = (got, err) => { if (finished) return; finished = true; quit(); err && cb.onError && cb.onError(err); cb.onEnd && cb.onEnd(!!got); };
  const newRec = () => {   // bộ thu mới mỗi ~1,2 s im lặng: chỉ giữ đoạn dẫn đầu ngắn, tới khi bắt đầu nói thì giữ luôn
    try { if (rec && rec.state !== "inactive") { rec.onstop = null; rec.stop(); } } catch (e) {}
    const mine = [], r = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 24000 });
    r.ondataavailable = (e) => e.data && e.data.size && mine.push(e.data);
    r._c = mine;
    r.start();
    rec = r;
    recAt = Date.now();
  };
  const send = async (r, ms) => {
    const blob = new Blob(r._c, { type: String(r.mimeType || type).split(";")[0] });
    if (blob.size < MIN_BYTES) return end(false, "nospeech");
    try {
      const j = await post("stt", { audio: await b64(blob), mime: blob.type, ms: Math.min(ms, 15000), lang: "auto" });
      if (stopped) return;
      onSec && onSec(+(j && j.sec) || 0);   // giây đã tính vào hạn mức ngày (đồng hồ ở rp-stt-mode.js)
      const text = j && String(j.text || "").trim();
      if (!text) return end(false, "nospeech");
      cb.onText && cb.onText(text, 0.9);
      end(true);
    } catch (e) {
      if (stopped) return;
      broken = true;   // chưa có gói / hết phút / lỗi: các lần nghe sau dùng Web Speech
      end(false, e && (e.code === "stt_quota" || e.code === "need_plan") ? "quota" : "other");
    }
  };
  const finish = () => {
    clearInterval(tm);
    const r = rec, ms = Date.now() - recAt;
    r.onstop = () => { try { stream.getTracks().forEach((x) => x.stop()); } catch (e) {} send(r, ms); };
    try { r.stop(); } catch (e) { end(false, "other"); }
  };
  (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) { return end(false, e && e.name === "NotFoundError" ? "nomic" : "denied"); }
    if (stopped) return quit();
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume && ctx.resume();
      const an = ctx.createAnalyser(), buf = new Float32Array(1024);
      an.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(an);
      newRec();
      cb.onStart && cb.onStart();
      tm = setInterval(() => {
        an.getFloatTimeDomainData(buf);
        let s = 0;
        for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
        const v = Math.sqrt(s / buf.length) > TH, now = Date.now();
        if (v) { lastVoice = now; loud++; } else loud = 0;
        if (!speaking) {
          if (loud >= START_POLLS) { speaking = true; spoke = now; }
          else if (now - recAt > PREROLL) newRec();
          else if (now - t0 > WAIT) end(false, "nospeech");
          return;
        }
        if (now - lastVoice > (cb.silenceMs > 0 && cb.silenceMs < 3000 ? cb.silenceMs : 900) || now - recAt > MAX) finish();
      }, POLL);
    } catch (e) { end(false, "other"); }
  })();
  return () => { if (!finished) { finished = true; quit(); } };
}
