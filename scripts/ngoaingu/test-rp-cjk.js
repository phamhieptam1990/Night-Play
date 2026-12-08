/* Chữ Nhật/Hàn trong câu Việt phải đọc bằng giọng tiếng đang luyện (rp-tags.js splitCjk / voiceSegs). Chạy: node scripts/ngoaingu/test-rp-cjk.js */
(async () => {
  const { voiceSegs } = await import("../../landing/ngoaingu/js/rp/rp-tags.js");
  const { segments } = await import("../../landing/ngoaingu/js/rp/rp-lang-seg.js");
  let bad = 0;
  const eq = (name, text, target, want) => {
    const got = voiceSegs(text, { stack: [], seen: false }, target, segments).map((s) => s.lang + ":" + s.text.trim());
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) bad++;
    console.log((ok ? "  ✓ " : "  ✗ ") + name + (ok ? "" : "\n     được " + JSON.stringify(got) + "\n     cần  " + JSON.stringify(want)));
  };
  eq("từ Nhật trong thẻ {vi}", "{vi}こんにちは là xin chào.{/vi}", "ja", ["ja:こんにちは", "vi:là xin chào."]);
  eq("từ Nhật dính chữ Việt", "「こんにちは」là xin chào nhé.", "ja", ["ja:「こんにちは」", "vi:là xin chào nhé."]);
  eq("từ Nhật giữa câu Việt", "{vi}Từ「ありがとう」nghĩa là cảm ơn.{/vi}", "ja", ["vi:Từ", "ja:「ありがとう」", "vi:nghĩa là cảm ơn."]);
  eq("tiếng Việt trong ngoặc sau câu Nhật", "こんにちは(xin chào)!", "ja", ["ja:こんにちは(", "vi:xin chào)!"]);
  eq("câu Nhật có dấu cách giữ một đoạn", "{vi}Bạn thử nói nhé:{/vi} コーヒーを ください。", "ja", ["vi:Bạn thử nói nhé:", "ja:コーヒーを ください。"]);
  eq("Hàn trong thẻ {vi}", "{vi}안녕하세요 là xin chào.{/vi}", "ko", ["ko:안녕하세요", "vi:là xin chào."]);
  eq("tiếng Anh không đổi", "{vi}Itinerary là lịch trình.{/vi}", "en", ["vi:Itinerary là lịch trình."]);
  const s = voiceSegs("{vi}Từ「ありがとう」nghĩa là cảm ơn.{/vi}", { stack: [], seen: false }, "ja", segments), plain = "Từ「ありがとう」nghĩa là cảm ơn.";
  const atOk = s.every((g) => plain.slice(g.at, g.at + g.text.length) === g.text);
  if (!atOk) bad++;
  console.log((atOk ? "  ✓ " : "  ✗ ") + "vị trí at khớp chữ đã bỏ thẻ (phụ đề karaoke)");
  console.log(bad ? "✗ " + bad + " lỗi" : "✓ tất cả đạt");
  process.exit(bad ? 1 : 0);
})();
