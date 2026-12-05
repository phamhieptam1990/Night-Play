/* Worker chạy Whisper (transformers.js) cho nhận dạng giọng trên máy: không chặn giao diện. Tin nhắn vào: {type:"load"} | {type:"run", id, pcm(Float32 16k), language|null}.
   Tin ra: {type:"progress", pct} | {type:"ready", device} | {type:"result", id, text, error?} | {type:"error", message}. WebGPU nếu có (nhanh hơn nhiều), lỗi thì lùi về WASM. */
import { gpuOk } from "./models.js";
const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.0";
let shown = 0, cfg = null, asr = null, device = "wasm", loading = null;   // cfg: bộ nghe được chọn (models.js): { repo, dtype:{wasm?,gpu?}, gpuOnly }
const post = (m) => self.postMessage(m);
async function build(dev) {
  shown = 0;
  const { pipeline } = await import(LIB), files = {};
  return pipeline("automatic-speech-recognition", dev === "wasm" && cfg.wasmRepo ? cfg.wasmRepo : cfg.repo, {   // wasmRepo: bản nhỏ hơn cho máy không có WebGPU
    device: dev,
    dtype: dev === "webgpu" ? cfg.dtype.gpu : cfg.dtype.wasm,
    progress_callback: (p) => {
      if (p.status !== "progress" || !p.file) return;
      /* % theo DUNG LƯỢNG đã tải / dung lượng dự kiến của bộ nghe (models.js mb) và chỉ tăng: trước đây lấy trung bình từng tệp nên nhảy 0% → 100% → 73% */
      files[p.file] = p.loaded || 0;
      const got = Object.values(files).reduce((x, y) => x + y, 0),
        want = ((dev === "webgpu" ? cfg.mb.gpu : cfg.mb.wasm || cfg.mb.gpu) || 100) * 1e6;
      shown = Math.max(shown, Math.min(99, Math.round((got / want) * 100)));
      post({ type: "progress", pct: shown });
    },
  });
}
async function load(force) {
  if (asr && !force) return;
  if (!loading) {
    loading = (async () => {
      if (!cfg) throw new Error("no_cfg");
      let want = !force && cfg.dtype.gpu && (await gpuOk()) ? "webgpu" : "wasm";
      if (want === "wasm" && !cfg.dtype.wasm) throw new Error("need_webgpu");   // bản chỉ chạy WebGPU mà máy không có
      try { asr = await build(want); device = want; } catch (e) { if (want === "wasm" || !cfg.dtype.wasm) throw e; asr = await build("wasm"); device = "wasm"; }
      try { await asr(new Float32Array(8000), { task: "transcribe", max_new_tokens: 4 }); } catch (e) {}   // chạy thử một lần: biên dịch sẵn (WebGPU shader / WASM) để câu thật đầu tiên không bị chậm
      post({ type: "ready", device });
    })().finally(() => (loading = null));
  }
  return loading;
}
/* giới hạn sinh chữ để Whisper không "lặp vô hạn" (no, no, no…): tối đa ~7 token/giây âm thanh, cấm lặp cụm 3 token, phạt lặp nhẹ */
const go = (m) => {
  const sec = m.pcm.length / 16000;
  return asr(m.pcm, { task: "transcribe", ...(m.language ? { language: m.language } : {}), max_new_tokens: Math.min(160, 16 + Math.ceil(sec * 7)), no_repeat_ngram_size: 3, repetition_penalty: 1.15 });
};
self.onmessage = async (e) => {
  const m = e.data || {};
  if (m.type === "cfg") cfg = m.cfg;
  else if (m.type === "load") {
    try { await load(); } catch (err) { post({ type: "error", message: String((err && err.message) || err) }); }
  } else if (m.type === "run") {
    try {
      await load();
      let o;
      try { o = await go(m); } catch (err) { if (device !== "webgpu") throw err; await load(true); o = await go(m); }   // WebGPU lỗi lúc chạy: dựng lại bằng WASM rồi thử lần nữa
      post({ type: "result", id: m.id, text: String(o.text || "").trim() });
    } catch (err) { post({ type: "result", id: m.id, text: "", error: String((err && err.message) || err) }); }
  }
};
