/* Trang thử nhận dạng giọng trên máy (review/stt.html): Whisper qua transformers.js, WASM (WebGPU nếu có). Chỉ để đo độ chính xác + độ trễ trước khi gắn vào khung chat. */
const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.0";
const $ = (id) => document.getElementById(id);
const st = (s) => ($("status").textContent = s);
let asr = null, rec = null, chunks = [], stream = null, busy = false, startAt = 0;
const hist = [];

$("env").textContent = "Máy: " + (/iP(hone|ad)/.test(navigator.userAgent) ? "iOS" : "khác") + " · WebGPU: " + (navigator.gpu ? "có" : "không") + " · MediaRecorder: " + (window.MediaRecorder ? "có" : "KHÔNG");

$("load").onclick = async () => {
  if (busy) return;
  busy = true; $("load").disabled = true; asr = null; $("rec").disabled = true;
  const model = $("model").value, t0 = performance.now();
  try {
    st("Đang nạp thư viện…");
    const { pipeline } = await import(LIB);
    const files = {};
    asr = await pipeline("automatic-speech-recognition", model, {
      dtype: "q8",   /* bản nén ~1/4 dung lượng; nếu chữ kém thì thử fp32 */
      device: "wasm",   /* WASM chạy mọi máy; WebGPU trên Safari iOS chưa chắc ổn */
      progress_callback: (p) => {
        if (p.status === "progress" && p.file) {
          files[p.file] = p.progress || 0;
          const v = Object.values(files), avg = v.reduce((a, b) => a + b, 0) / v.length;
          $("prog").style.width = avg.toFixed(0) + "%";
          st("Đang tải mô hình… " + avg.toFixed(0) + "%");
        }
      },
    });
    $("prog").style.width = "100%";
    st("Đã sẵn sàng sau " + ((performance.now() - t0) / 1000).toFixed(1) + " giây. Bấm Ghi rồi nói.");
    $("rec").disabled = false;
  } catch (e) {
    st("Lỗi tải: " + (e && e.message ? e.message : e));
  }
  busy = false; $("load").disabled = false;
};

/* giải mã blob (webm/mp4) → Float32 16 kHz mono */
async function toPcm16k(blob) {
  const Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx();
  const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
  ctx.close && ctx.close();
  const src = buf.getChannelData(0), ratio = buf.sampleRate / 16000, n = Math.floor(src.length / ratio), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {   // lấy trung bình mỗi ô để giảm méo khi hạ mẫu
    const a = Math.floor(i * ratio), b = Math.min(src.length, Math.floor((i + 1) * ratio));
    let s = 0; for (let j = a; j < b; j++) s += src[j];
    out[i] = s / Math.max(1, b - a);
  }
  return out;
}

$("rec").onclick = async () => {
  if (rec && rec.state === "recording") { rec.stop(); return; }
  if (!asr || busy) return;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) { st("Không mở được micro: " + (e && e.name)); return; }
  chunks = [];
  rec = new MediaRecorder(stream);
  rec.ondataavailable = (e) => e.data && e.data.size && chunks.push(e.data);
  rec.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop());
    $("rec").classList.remove("on"); $("rec").textContent = "2. Ghi";
    const spoke = (performance.now() - startAt) / 1000;
    busy = true; $("rec").disabled = true; st("Đang chép chữ…");
    try {
      const t0 = performance.now(), pcm = await toPcm16k(new Blob(chunks, { type: rec.mimeType }));
      const out = await asr(pcm, $("lang").value ? { language: $("lang").value, task: "transcribe" } : { task: "transcribe" });
      const ms = performance.now() - t0, text = (out.text || "").trim();
      $("text").textContent = text || "(không nghe ra chữ)";
      $("timing").textContent = "Nói " + spoke.toFixed(1) + " giây · chép mất " + (ms / 1000).toFixed(1) + " giây";
      hist.unshift($("model").selectedOptions[0].text.split(" ")[0] + " · " + ($("lang").value || "tự động") + " · " + (ms / 1000).toFixed(1) + "s · " + text);
      $("log").textContent = hist.join("\n");
      st("Xong. Ghi tiếp nếu muốn thử thêm.");
    } catch (e) { st("Lỗi: " + (e && e.message ? e.message : e)); }
    busy = false; $("rec").disabled = false;
  };
  rec.start(); startAt = performance.now();
  $("rec").classList.add("on"); $("rec").textContent = "Dừng";
  st("Đang ghi… nói xong thì bấm Dừng.");
};
