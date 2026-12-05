/* Các "bộ nghe" (mô hình Whisper) người học chọn trong menu ⋯: bản mặc định + bản mạnh hơn tải thêm. Chỉ dữ liệu + lựa chọn lưu trên máy (ng-stt-model).
   Dung lượng đo từ Hugging Face (onnx-community): small q8 = 92 + 157 MB (WASM); small fp16 enc + q4 dec = 177 + 233 MB (WebGPU); large-v3-turbo q4f16 = 370 + 193 MB (chỉ WebGPU có shader-f16). */
export const MODELS = [
  { id: "tai-thinh", name: "Tai Thính", sub: { vi: "Whisper small · Việt, Anh, Nhật, Hàn", en: "Whisper small · Vietnamese, English, Japanese, Korean" },
    desc: {
      vi: "Chính xác, nhận cả câu trộn nhiều tiếng. Bản mặc định.",
      en: "Accurate, handles mixed-language sentences. The default.",
    },
    /* WebGPU: small. Không có WebGPU (WASM): đo thật thấy small chép 12 giây âm thanh mất ~45 giây → tự dùng base (nhỏ hơn ~3 lần) để vẫn đủ nhanh */
    repo: "onnx-community/whisper-small", wasmRepo: "onnx-community/whisper-base", mb: { wasm: 77, gpu: 410 }, gpuOnly: false,
    dtype: { wasm: "q8", gpu: { encoder_model: "fp16", decoder_model_merged: "q4" } } },
  { id: "thien-nhi", name: "Thiên Nhĩ", sub: { vi: "Whisper large-v3 turbo · Việt, Anh, Nhật, Hàn", en: "Whisper large-v3 turbo · Vietnamese, English, Japanese, Korean" },
    desc: {
      vi: "Bản mạnh nhất: nghe rõ cả giọng nhỏ, giọng vùng miền, câu trộn. Nặng hơn, cần WebGPU.",
      en: "The strongest: catches quiet voices, accents and mixed sentences. Heavier, needs WebGPU.",
    },
    repo: "onnx-community/whisper-large-v3-turbo", mb: { gpu: 563 }, gpuOnly: true,
    dtype: { gpu: { encoder_model: "q4f16", decoder_model_merged: "q4f16" } } },
  /* không phải Whisper: nhận dạng giọng của trình duyệt (Web Speech API); chỉ hiện khi máy có */
  { id: "web-speech", kind: "native", name: "Tai Nhanh", sub: { vi: "Web Speech · nhận dạng của trình duyệt", en: "Web Speech · the browser's own recognizer" },
    desc: { vi: "Không cần tải gì, nhận nhanh. Mỗi lần chỉ một tiếng nên kém với câu trộn nhiều tiếng.", en: "Nothing to download, quick. One language at a time, so weaker with mixed-language sentences." } },
];
const KEY = "ng-stt-model";
export const current = () => {
  try { const v = localStorage.getItem(KEY); return MODELS.find((m) => m.id === v) || MODELS[0]; } catch (e) { return MODELS[0]; }
};
/* bộ nghe Whisper đang chọn (nếu đang chọn Web Speech thì trả bản Whisper mặc định, dùng khi cần dựng worker) */
export const whisperCurrent = () => { const m = current(); return m.kind === "native" ? MODELS[0] : m; };
export const choose = (id) => { try { localStorage.setItem(KEY, id); } catch (e) {} };
/* WebGPU dùng được cho Whisper (cần adapter + fp16 trong shader). Có thể gọi ở luồng chính hoặc worker. */
export async function gpuOk() {
  try {
    const a = typeof navigator !== "undefined" && navigator.gpu && (await navigator.gpu.requestAdapter());
    return !!a && !!a.features && a.features.has("shader-f16");
  } catch (e) { return false; }
}
/* đã có trong bộ nhớ đệm của trình duyệt chưa (transformers.js lưu ở Cache API "transformers-cache") — chỉ để hiển thị "Đã tải" */
export async function cached(m) {
  try {
    if (typeof caches === "undefined") return false;
    const c = await caches.open("transformers-cache");
    const need = [m.repo, m.wasmRepo].filter(Boolean);
    return (await c.keys()).some((r) => need.some((n) => r.url.includes("/" + n + "/")) && /\.onnx/.test(r.url));
  } catch (e) { return false; }
}
