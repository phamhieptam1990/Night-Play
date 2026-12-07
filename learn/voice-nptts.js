/* Cầu nối: các game gọi thẳng NPTTS.speak (Quán Kem, Khu Chợ, Vườn Thú) cũng phát được tệp giọng thu sẵn.
   Có tệp (hoặc ghép được số + khung câu) → phát bằng Voice; không thì để NPTTS.speak đọc bằng giọng máy như cũ.
   Nạp SAU shared/tts.js và learn/voice.js (+ voice-parts.js). */
(function (root) {
  if (!root.NPTTS || !root.Voice || root.NPTTS.__voiceBridge) return;
  var orig = root.NPTTS.speak, V = root.Voice;
  root.NPTTS.speak = function (text, o) {
    if (V.mode && V.mode() === "sys") return orig.apply(this, arguments);   /* người dùng chọn giọng máy */
    try {
      var lang = o && o.lang === "en" ? "en" : "vi", idx = V.index && V.index();
      if (idx && text && idx[lang + "/" + V.key(lang, text)]) { V.say(text, "", lang, { fail: function () {} }); return true; }
      if (V.tryParts && text && V.tryParts(text, lang, {})) return true;
    } catch (e) {}
    return orig.apply(this, arguments);
  };
  root.NPTTS.__voiceBridge = true;
})(typeof window !== "undefined" ? window : this);
