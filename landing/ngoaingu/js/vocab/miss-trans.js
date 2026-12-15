/* Thẻ "Dịch máy" khi tra từ KHÔNG có trong từ điển (vocab-results.js, trang Từ vựng + Tra từ điển nổi): dịch từ/cụm đã tra bằng cùng chuỗi của Dịch đoạn
   (para-api.js: LibreTranslate của Học Vui → Chrome trên máy → Google), chiều dịch tự nhận theo ngôn ngữ đang học; 🔊 cho chữ gốc và bản dịch (para-speak.js).
   Chỉ chạy khi kết quả tra đã chốt (bấm Tra / Enter), không chạy lúc đang gõ. CSS: css/para-trans.css (.tm-*). */
const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const TX = {
  vi: { h: "Dịch máy", note: "Bản dịch máy, chưa có trong từ điển", mean: "Có phải:", busy: "Đang dịch…", fail: "Chưa dịch được lúc này.", src: "Nghe chữ gốc", out: "Nghe bản dịch",
    stop: "Dừng đọc", engC: "Dịch trên trình duyệt", engG: "Dịch qua Google", L: { vi: "Tiếng Việt", en: "Tiếng Anh", ja: "Tiếng Nhật", ko: "Tiếng Hàn" } },
  en: { h: "Machine translation", note: "Machine translation, not in the dictionary yet", mean: "Did you mean:", busy: "Translating…", fail: "Cannot translate right now.", src: "Listen to the original",
    out: "Listen to the translation", stop: "Stop reading", engC: "Translated in your browser", engG: "Translated via Google",
    L: { vi: "Vietnamese", en: "English", ja: "Japanese", ko: "Korean" } },
};
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
/* C: ngữ cảnh tra từ (S, ui), q: chữ đã tra. Trả phần tử thẻ; nội dung điền khi có bản dịch (thẻ tự gỡ nếu không dịch được) */
export function missCard(C, q) {
  const tx = TX[C.ui === "en" ? "en" : "vi"], card = mk("section", "tm");
  const head = mk("p", "tm-h", tx.h), body = mk("p", "tm-busy", tx.busy);
  card.setAttribute("aria-live", "polite");
  card.append(head, body);
  (async () => {
    const [A, Sp] = await Promise.all([import("./para-api.js"), import("./para-speak.js")]);
    const from = A.detect(q) || "en", to = from === "vi" ? A.studyLang(C.S) : "vi";
    head.textContent = tx.h + " · " + tx.L[from] + " → " + tx.L[to];
    const r = await A.translate(from, to, q);
    if (!card.isConnected) return;
    if (!r.ok) { body.textContent = tx.fail; return; }
    const row = (text, lang, lb, cls) => {
      const p = mk("div", "tm-row " + cls), t = mk("span", "tm-t", text), b = mk("button", "tm-say");
      t.lang = lang; b.type = "button"; b.innerHTML = SPK; b.setAttribute("aria-label", lb); b.title = lb; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => Sp.toggle(b, text, lang, { play: lb, stop: tx.stop }));
      p.append(t, b);
      return p;
    };
    const eng = r.engine === "chrome" ? tx.engC : r.engine === "google" ? tx.engG : "";
    body.replaceWith(row(q, from, tx.src, "tm-src"), row(r.text, to, tx.out, "tm-out"), mk("p", "tm-note", tx.note + (eng ? " · " + eng : "")));
    /* bản dịch máy VI→EN trùng một từ có trong từ điển → gợi ý bấm ra thẻ đầy đủ */
    if (from === "vi" && to === "en" && /^[a-z][a-z' -]{0,30}$/i.test(r.text.trim())) {
      const w = r.text.trim().toLowerCase(), D = await import("./dict.js"), hit = await D.lookup(w, "en");
      if (card.isConnected && hit.list.some((e) => e.lang === "en" && e.w.toLowerCase() === w) && C.run) {
        const b = mk("button", "vs-chip tm-mean", tx.mean + " " + w + "?");
        b.type = "button";
        b.onclick = () => { C.inp.value = w; C.run(w); };
        card.appendChild(b);
      }
    }
  })().catch(() => { body.textContent = tx.fail; });
  return card;
}
