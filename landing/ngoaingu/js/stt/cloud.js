/* NGHE ĐA NGÔN NGỮ qua Groq Whisper (server/roleplay-stt.js, chỉ người có gói AI): thu mic bằng MediaRecorder (nén opus/aac, ≤ 15 s), tự biết lúc người học BẮT ĐẦU / DỨT LỜI bằng mức âm
   (không cần thư viện VAD), gửi base64 lên /api/roleplay/stt, nhận chữ. Cùng hợp đồng Speech.listen(lang, {onStart,onText,onInterim,onEnd,onError,silenceMs}); mỗi lần chỉ nghe MỘT câu rồi dừng.
   Hàm trả về: stop() = nếu ĐÃ có tiếng nói thì KẾT THÚC và GỬI (như Web Speech stop → onend → onText), chưa nói gì thì huỷ; stop.cancel() = huỷ hẳn, không gửi (đóng mic chủ động).
   Chỉ lỗi cổng (chưa có gói / hết phút / 401 / 403) mới tắt bộ nghe đám mây ở phiên này; lỗi mạng/5xx → onError("other") để thử lại, 3 lần liền mới tạm tắt. */
const MIMES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
const MAX_TH = 0.05, MIN_TH = 0.008, NOISE_X = 2.5, CAL_MS = 300, MIN_VOICE_MS = 250;   // ngưỡng tiếng nói = max(MIN_TH, nền ồn × NOISE_X); cần ≥ MIN_VOICE_MS có tiếng mới gửi (loại tiếng "cụp")
const START_POLLS = 2, POLL = 50, PREROLL = 1200, WAIT = 9000, MAX = 13500, MIN_BYTES = 1500, MAX_FAILS = 3;
let broken = false, fails = 0, shared = null;
const GATE = (e) => e && (e.code === "stt_quota" || e.code === "need_plan" || e.status === 401 || e.status === 403);
/* MỘT AudioContext dùng lại cho cả module (iOS giới hạn số context + dễ kẹt "suspended"): tạo lười, resume mỗi lần, đợi tối đa ~1 s */
async function getCtx() {
  if (!shared || shared.state === "closed") shared = new (window.AudioContext || window.webkitAudioContext)();
  if (shared.state !== "running") await Promise.race([shared.resume().catch(() => {}), new Promise((ok) => setTimeout(ok, 1000))]);
  return shared.state === "running" ? shared : null;
}
const mime = () => (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported ? MIMES.find((m) => MediaRecorder.isTypeSupported(m)) : "") || "";
export const supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && mime() && (window.AudioContext || window.webkitAudioContext));
export const isBroken = () => broken;
const b64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = no; r.readAsDataURL(blob); });

/* post(path, body) → JSON (rp-api.js post): ném lỗi có .code khi server từ chối */
export function listenCloud(lang, cb, post, onSec) {
  let stopped = false, stream = null, rec = null, tm = 0, speaking = false, loud = 0, voicedPolls = 0, floor = 0, calN = 0, src = null, t0 = Date.now(), recAt = 0, lastVoice = 0, spoke = 0, finished = false, finishing = false;
  const type = mime();
  const quit = () => {
    stopped = true;
    clearInterval(tm);
    try { if (rec && rec.state !== "inactive") { rec.onstop = null; rec.stop(); } } catch (e) {}
    try { stream && stream.getTracks().forEach((x) => x.stop()); } catch (e) {}
    try { src && src.disconnect(); } catch (e) {}   // ctx dùng chung: chỉ ngắt nguồn, không đóng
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
    if (voicedPolls * POLL < MIN_VOICE_MS) return end(false, "nospeech");   // chỉ tiếng động ngắn
    const blob = new Blob(r._c, { type: String(r.mimeType || type).split(";")[0] });
    if (blob.size < MIN_BYTES) return end(false, "nospeech");
    try {
      const j = await post("stt", { audio: await b64(blob), mime: blob.type, ms: Math.min(ms, 15000), lang: "auto" });
      if (stopped) return;
      onSec && onSec(+(j && j.sec) || 0);   // giây đã tính vào hạn mức ngày (đồng hồ ở rp-stt-mode.js)
      const text = j && String(j.text || "").trim();
      if (!text) return end(false, "nospeech");
      fails = 0;
      cb.onText && cb.onText(text, 0.9);
      end(true);
    } catch (e) {
      if (stopped) return;
      if (GATE(e)) { broken = true; return end(false, e.code === "stt_quota" || e.code === "need_plan" ? "quota" : "other"); }   // chưa có gói / hết phút: các lần nghe sau dùng Web Speech
      if (++fails >= MAX_FAILS) broken = true;   // mạng chập chờn: thử lại; lỗi liền 3 lần mới tạm tắt
      end(false, "other");
    }
  };
  const finish = () => {
    if (finishing) return;
    finishing = true;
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
      const ctx = await getCtx();
      if (stopped) return quit();
      if (!ctx) { broken = true; return end(false, "other"); }   // AudioContext không chạy (iOS chưa mở khoá âm thanh): lần nghe sau lùi về Web Speech
      const an = ctx.createAnalyser(), buf = new Float32Array(1024);
      an.fftSize = 1024;
      src = ctx.createMediaStreamSource(stream);
      src.connect(an);
      t0 = Date.now();
      newRec();
      cb.onStart && cb.onStart();
      tm = setInterval(() => {
        an.getFloatTimeDomainData(buf);
        let s = 0;
        for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
        const lv = Math.sqrt(s / buf.length), now = Date.now();
        if (now - t0 < CAL_MS) { floor = (floor * calN + lv) / ++calN; return; }   // đo nền ồn ở ~300 ms đầu
        const v = lv > Math.min(MAX_TH, Math.max(MIN_TH, floor * NOISE_X));   // trần MAX_TH: bé nói ngay lúc đo nền thì ngưỡng không vọt quá cao
        if (!v && !speaking) floor = Math.min(0.05, floor * 0.95 + lv * 0.05);   // nền trượt khi chưa nói
        if (v) { lastVoice = now; loud++; voicedPolls++; } else loud = 0;
        if (!speaking) {
          if (loud >= START_POLLS) { speaking = true; spoke = now; cb.onVoice && cb.onVoice(); }
          else if (now - recAt > PREROLL) newRec();
          else if (now - t0 > WAIT) end(false, "nospeech");
          return;
        }
        if (now - lastVoice > (cb.silenceMs > 0 && cb.silenceMs < 3000 ? cb.silenceMs : 900) || now - recAt > MAX) finish();
      }, POLL);
    } catch (e) { end(false, "other"); }
  })();
  const cancel = () => { if (!finished) { finished = true; quit(); } };
  const stop = () => (speaking && !finished && !stopped ? finish() : cancel());   // đã nói → gửi; chưa → huỷ
  stop.cancel = cancel;
  return stop;
}
