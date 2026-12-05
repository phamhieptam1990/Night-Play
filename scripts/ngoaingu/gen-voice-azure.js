#!/usr/bin/env node
"use strict";
/* Tạo mẫu giọng AZURE AI SPEECH có CẢM XÚC cho trang duyệt /ngoaingu/review/voice.html?set=azure.
   Chạy (cần mạng ra ngoài + khoá Azure; tạo "Speech resource" gói MIỄN PHÍ F0 trên portal.azure.com để lấy khoá và vùng):
     AZURE_SPEECH_KEY=<khoá> AZURE_SPEECH_REGION=<vd southeastasia> node scripts/ngoaingu/gen-voice-azure.js
   Ra: landing/ngoaingu/review/voices-azure/*.mp3 + manifest.json (thư mục nằm trong .gitignore). KHOÁ chỉ đọc từ biến môi trường, không ghi ra tệp nào.
   Mỗi giọng × 4 cảm xúc (neutral, cheerful, empathetic, excited). Giọng nào từ chối một kiểu (Azure báo lỗi 400) thì ghi "không hỗ trợ" trong manifest để biết chắc,
   đặc biệt với tiếng Việt: tài liệu Microsoft không liệt kê kiểu giọng cho vi-VN-HoaiMy/NamMinh nên cần kiểm bằng tai. Giá tham khảo: ~15 USD/triệu ký tự, miễn phí 500.000 ký tự/tháng. */
const fs = require("fs"), path = require("path");

const KEY = process.env.AZURE_SPEECH_KEY, REGION = process.env.AZURE_SPEECH_REGION;
if (!KEY || !REGION) { console.error("Thiếu AZURE_SPEECH_KEY hoặc AZURE_SPEECH_REGION (xem hướng dẫn ở đầu tệp)."); process.exit(1); }
const OUT = path.join(__dirname, "..", "..", "landing", "ngoaingu", "review", "voices-azure");
fs.mkdirSync(OUT, { recursive: true });

/* kiểu giọng chuẩn của Azure (mstts:express-as). neutral = không đặt kiểu */
const EMOTIONS = [["neutral", ""], ["cheer", "cheerful"], ["sad", "empathetic"], ["excited", "excited"]];
const LABELS = { neutral: "Bình thường", cheer: "Vui (cheerful)", sad: "Đồng cảm (empathetic)", excited: "Hào hứng (excited)" };
const TEXT = {
  en: { neutral: "Would you like a hot coffee or an iced coffee?", cheer: "Congratulations, that's fantastic news!", sad: "Oh no, I'm so sorry to hear that. Take your time.", excited: "Wow, that sounds amazing! Tell me more!" },
  vi: { neutral: "Bạn muốn uống cà phê nóng hay cà phê đá?", cheer: "Chúc mừng bạn nhé, tuyệt vời quá!", sad: "Ôi, mình rất tiếc khi nghe điều đó. Bạn cứ từ từ nhé.", excited: "Chà, nghe tuyệt quá! Kể mình nghe thêm đi!" },
};
/* giọng thử: tên có thể thay đổi theo thời gian, script ghi lỗi nếu Azure không nhận */
const VOICES = [
  ["en-US-JennyNeural", "Jenny (nữ, nhiều kiểu giọng)", "Nữ", "Mỹ", "en"],
  ["en-US-AriaNeural", "Aria (nữ, nhiều kiểu giọng)", "Nữ", "Mỹ", "en"],
  ["en-US-GuyNeural", "Guy (nam)", "Nam", "Mỹ", "en"],
  ["en-US-AvaMultilingualNeural", "Ava Multilingual (nữ)", "Nữ", "Mỹ", "en"],
  ["en-US-Ava:DragonHDLatestNeural", "Ava HD (tự nhận cảm xúc từ chữ)", "Nữ", "Mỹ", "en"],
  ["en-US-Andrew:DragonHDLatestNeural", "Andrew HD (tự nhận cảm xúc từ chữ)", "Nam", "Mỹ", "en"],
  ["vi-VN-HoaiMyNeural", "Hoài My (nữ)", "Nữ", "Việt", "vi"],
  ["vi-VN-NamMinhNeural", "Nam Minh (nam)", "Nam", "Việt", "vi"],
  ["vi-VN-Linh:MAI-Voice-2-Flash", "Linh HD Flash (thử)", "Nữ", "Việt", "vi"],
];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const ssml = (voice, lang, style, text) => {
  const inner = style ? `<mstts:express-as style="${style}">${esc(text)}</mstts:express-as>` : esc(text);
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${lang === "vi" ? "vi-VN" : "en-US"}"><voice name="${voice}">${inner}</voice></speak>`;
};
async function synth(voice, lang, style, text) {
  const r = await fetch(`https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: { "Ocp-Apim-Subscription-Key": KEY, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3", "User-Agent": "np-voice-review" },
    body: ssml(voice, lang, style, text),
  });
  if (!r.ok) return { err: r.status + " " + (await r.text()).slice(0, 80).replace(/\s+/g, " ") };
  return { buf: Buffer.from(await r.arrayBuffer()) };
}
(async () => {
  const voices = [], chars = { n: 0 };
  for (const [id, name, gender, region, lang] of VOICES) {
    const v = { id: id.replace(/[^a-z0-9]+/gi, "-").toLowerCase(), name, gender, region, style: lang === "vi" ? "Tiếng Việt" : "Tiếng Anh", star: false, clips: {}, unsupported: [] };
    for (const [key, style] of EMOTIONS) {
      const text = TEXT[lang][key];
      chars.n += text.length;
      const res = await synth(id, lang, style, text);
      if (res.err) {
        // một số giọng không nhận "kiểu" → thử lại không đặt kiểu để vẫn có mẫu, nhưng GHI NHẬN là không hỗ trợ cảm xúc này
        v.unsupported.push(key + " (" + res.err + ")");
        if (key === "neutral") { console.log("  ✗", id, "— không dùng được:", res.err); break; }
        continue;
      }
      const fn = `${v.id}-${key}.mp3`;
      fs.writeFileSync(path.join(OUT, fn), res.buf);
      v.clips[key] = { file: fn, sec: Math.round((res.buf.length / 12000) * 100) / 100, synth: 0 };   // ước lượng: 96 kbps
    }
    console.log(Object.keys(v.clips).length ? "  ✓" : "  ✗", id, "| có mẫu:", Object.keys(v.clips).join(", ") || "(không)", v.unsupported.length ? "| KHÔNG hỗ trợ: " + v.unsupported.map((x) => x.split(" ")[0]).join(", ") : "");
    if (Object.keys(v.clips).length) voices.push(v);
  }
  fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify({
    title: "Nghe thử giọng Azure (có cảm xúc)",
    note: "Azure AI Speech: mỗi giọng đọc cùng ý với 4 sắc thái (bình thường, vui, đồng cảm, hào hứng) để nghe CẢM XÚC thật sự khác nhau thế nào. Giọng nào không hỗ trợ sắc thái nào sẽ không có trình phát đó. Giá tham khảo ~15 USD/triệu ký tự (≈0,015 USD/phút AI nói), miễn phí 500.000 ký tự/tháng. Chú ý tiếng Việt: kiểm bằng tai xem có khác thật không.",
    regionLabel: "Ngôn ngữ", en: TEXT.en.neutral, vi: TEXT.vi.neutral, clipLabels: LABELS, voices,
  }, null, 1));
  console.log("xong:", voices.length, "giọng, đã gửi ~" + chars.n + " ký tự →", OUT);
})();
