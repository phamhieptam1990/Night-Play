/* Khoá + cấu hình giọng sinh sẵn: MỘT NGUỒN dùng chung cho node (bộ sinh/test) và trình duyệt (voice-pre.js).
   Tệp: audio/voice/<lang>/<voice-slug>/<hash16>.mp3   (hash16 = djb2 + fnv1a của "<lang>|<norm(text)>", KHÔNG chứa giọng → đổi/thêm giọng chỉ thêm thư mục)
   Index: audio/voice/index.<lang>.<voice-slug>.json = {"v":1,"n":số,"h":"<nối các token 8 hex>"}  (token = nửa fnv1a của hash16).
   Giọng mặc định cho từng ngôn ngữ nằm ở DEFAULT_VOICE dưới đây (VOICES = cặp đã chốt; voiceFor(lang, giọngBéChọn) = giọng bé chọn nếu nằm trong cặp, không thì mặc định); đổi giọng = đổi ở đây. */
(function (root, f) { var m = f(); if (typeof module === "object" && module.exports) module.exports = m; root.VoicePreKey = m; })(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  /* cặp giọng chủ site chốt 2026-12-16: phần tử ĐẦU = mặc định (nữ), phần tử sau = nam. Giọng linh vật KHÔNG quyết định clip sinh sẵn. */
  var VOICES = { en: ["af_sarah", "am_michael"], vi: ["Trúc Ly", "Minh Quân"], ja: ["jf_alpha"], ko: ["KR"] };
  var DEFAULT_VOICE = { en: VOICES.en[0], vi: VOICES.vi[0], ja: VOICES.ja[0], ko: VOICES.ko[0] };
  function norm(t) { return String(t).toLowerCase().replace(/<[^>]+>/g, " ").replace(/[^\p{L}\p{N}\s'’-]/gu, " ").replace(/\s+/g, " ").trim(); }
  function hash(lang, text) {
    var s = lang + "|" + norm(text), a = 5381, b = 0x811c9dc5, i, c;
    for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); a = ((a << 5) + a + c) >>> 0; b = Math.imul(b ^ c, 16777619) >>> 0; }
    return ("00000000" + a.toString(16)).slice(-8) + ("00000000" + b.toString(16)).slice(-8);
  }
  function slug(voice) { return String(voice).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function voiceFor(lang, chosen) { return chosen && (VOICES[lang] || []).indexOf(chosen) >= 0 ? chosen : DEFAULT_VOICE[lang] || DEFAULT_VOICE.en; }
  function file(lang, voice, text) { return lang + "/" + slug(voice || voiceFor(lang)) + "/" + hash(lang, text) + ".mp3"; }
  function token(lang, text) { return hash(lang, text).slice(8); }
  function indexName(lang, voice) { return "index." + lang + "." + slug(voice || voiceFor(lang)) + ".json"; }
  var INDEX_VER = "1";   /* TĂNG mỗi lần đẩy index mới lên R2 (Cloudflare giữ index 1 năm); chỉ nằm ở URL trình duyệt, KHÔNG ở tên tệp */
  function indexUrl(lang, voice) { return indexName(lang, voice) + "?v=" + INDEX_VER; }
  return { INDEX_VER: INDEX_VER, indexUrl: indexUrl, VOICES: VOICES, DEFAULT_VOICE: DEFAULT_VOICE, norm: norm, hash: hash, slug: slug, voiceFor: voiceFor, file: file, token: token, indexName: indexName, MAXLEN: 280 };
});
