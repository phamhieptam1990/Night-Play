/* Thu âm nhiệm vụ nói (MediaRecorder) kèm bong bóng: nhãn "Đang thu âm · m:ss", sóng nhảy theo âm lượng thật, chữ nhiệm vụ để đọc theo. */
import * as Bubble from "../learn/stt-bubble.js";
const fmt = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
/* opt: { lang, text, label(en/vi), onStart(), onStop(url), onError() }; trả về hàm dừng */
export async function record(opt) {
  const en = /^en/i.test(document.documentElement.lang || "");
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    opt.onError && opt.onError();
    return null;
  }
  const chunks = [],
    rec = new MediaRecorder(stream),
    t0 = Date.now();
  let ctx = null,
    raf = 0,
    tick = 0;
  const stop = () => {
    if (rec.state === "recording") rec.stop();
  };
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    const an = ctx.createAnalyser(),
      buf = new Uint8Array(256);
    an.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(an);
    const loop = () => {
      an.getByteTimeDomainData(buf);
      let m = 0;
      for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
      Bubble.setLevel(Math.min(1, (m / 128) * 2.2));
      raf = requestAnimationFrame(loop);
    };
    loop();
  } catch (e) {}
  const name = en ? "Recording" : "Đang thu âm";
  Bubble.open(opt.lang, stop, { label: name + " · 0:00", text: opt.text });
  tick = setInterval(() => Bubble.setLabel(name + " · " + fmt(Math.round((Date.now() - t0) / 1000))), 500);
  rec.ondataavailable = (e) => chunks.push(e.data);
  rec.onstop = () => {
    clearInterval(tick);
    cancelAnimationFrame(raf);
    Bubble.close();
    stream.getTracks().forEach((x) => x.stop());
    if (ctx && ctx.close) ctx.close();
    opt.onStop && opt.onStop(URL.createObjectURL(new Blob(chunks)));
  };
  rec.start();
  opt.onStart && opt.onStart();
  return stop;
}
