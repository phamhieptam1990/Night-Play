/* Sinh audio nghe thử giọng (popup "Kiểu giọng"): gọi máy chủ giọng local (127.0.0.1:8787) cho từng giọng đã duyệt, đổi sang m4a nhỏ bằng afconvert (macOS).
   Ra: landing/ngoaingu/assets/voice/<lang>/<slug>.m4a. Cần bật "start tts" trước; nếu máy chủ giọng đặt TTS_KEY thì truyền cùng biến này. Chạy: node scripts/ngoaingu/gen-voice-samples.mjs */
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EN_VOICES, VI_VOICES, JA_VOICES, KO_VOICES } from "../../landing/ngoaingu/js/rp/rp-voice-list.js";
import { slug } from "../../landing/ngoaingu/js/rp/rp-voice-list.js";
const TXT = {
  en: "Hi! I'm your English buddy. Let's practice speaking together today.",
  vi: "Xin chào! Mình là bạn đồng hành của bạn. Hôm nay mình cùng luyện nói nhé.",
  ja: "こんにちは！今日は一緒に日本語を練習しましょう。",
  ko: "안녕하세요! 오늘 같이 한국어를 연습해요.",
};
const SETS = { en: EN_VOICES, vi: VI_VOICES, ja: JA_VOICES, ko: KO_VOICES };
const out = new URL("../../landing/ngoaingu/assets/voice/", import.meta.url).pathname;
for (const [lang, list] of Object.entries(SETS)) {
  mkdirSync(join(out, lang), { recursive: true });
  for (const v of list) {
    const r = await fetch("http://127.0.0.1:8787/tts.wav", { method: "POST", headers: { "content-type": "application/json", ...(process.env.TTS_KEY ? { "x-tts-key": process.env.TTS_KEY } : {}) }, body: JSON.stringify({ text: TXT[lang], lang, voice: v[0], speed: 1 }) });
    if (!r.ok) { console.log("LỖI", lang, v[0], r.status); continue; }
    const wav = join(tmpdir(), "vs-" + lang + "-" + slug(v[0]) + ".wav"), dst = join(out, lang, slug(v[0]) + ".m4a");
    writeFileSync(wav, Buffer.from(await r.arrayBuffer()));
    execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "48000", wav, dst]);
    rmSync(wav);
    console.log("ok", lang, v[0], "→", dst.split("assets/")[1]);
  }
}
