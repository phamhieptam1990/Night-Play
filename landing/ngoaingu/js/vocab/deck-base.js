/* Chữ + tiện ích dùng chung của khối Bộ thẻ / "+ Ôn tập" (tự có chuỗi vi/en riêng để không đụng i18n/*.json của người khác). */
export const uiLang = () => (/^en/i.test(document.documentElement.lang || "") || (document.body && document.body.getAttribute("data-lang") === "en") ? "en" : "vi");
const D = {
  vi: {
    add: "+ Ôn tập", added: "Đã thêm", have: "Đã có", full: "Sổ từ đã đầy", bad: "Thiếu nội dung", addAria: "Thêm vào ôn tập: ",
    decks: "Bộ thẻ của tôi", back: "← Quay lại", newDeck: "Tạo bộ mới", deckName: "Tên bộ thẻ", create: "Tạo", noDecks: "Chưa có bộ thẻ nào. Tạo bộ đầu tiên, hoặc dán từ bảng tính.",
    cards: "{n} thẻ", due: "{n} đến hạn", noLang: "Không phân bộ", rename: "Đổi tên", del: "Xoá bộ", delAsk: "Xoá bộ \"{n}\" và {c} thẻ trong đó? Không hoàn tác được.",
    study: "Ôn bộ này", addCard: "Thêm thẻ", front: "Mặt trước", back2: "Mặt sau", ex: "Ví dụ (không bắt buộc)", note: "Ghi chú (không bắt buộc)", save: "Lưu", cancel: "Huỷ",
    edit: "Sửa", remove: "Xoá thẻ", empty: "Bộ này chưa có thẻ.", import: "Dán / nhập CSV", export: "Xuất CSV", lang: "Ngôn ngữ", dup: "Mặt trước này đã có trong sổ", saved: "Đã lưu",
    pasteH: "Dán từ Excel / Google Sheets", pasteHint: "Mỗi dòng một thẻ, 2–4 cột: mặt trước, mặt sau, ví dụ, ghi chú. Dòng đầu có thể là tiêu đề (front, back, example, note).",
    file: "Hoặc chọn tệp .csv / .tsv / .txt", preview: "Xem trước", ok: "Nhập {n} thẻ", okNone: "Không có thẻ hợp lệ để nhập", errs: "{n} dòng lỗi (bị bỏ qua)",
    dupFile: "{n} dòng trùng trong dữ liệu dán", dupHave: "{n} thẻ đã có trong sổ (bỏ qua)", fresh: "{n} thẻ mới", line: "Dòng {n}",
    "r.empty-front": "thiếu mặt trước", "r.empty-back": "thiếu mặt sau", "r.too-long": "quá dài", "r.one-col": "chỉ có một cột",
    done: "Đã nhập {a} thẻ.", trunc: "{n} thẻ chưa nhập được vì sổ từ gần đầy (giới hạn đồng bộ tài khoản).",
    near: "Sổ từ gần đầy ({k} KB / {m} KB). Hãy xoá bớt thẻ cũ để còn đồng bộ được.", usage: "Dung lượng sổ từ: {k} / {m} KB", all: "Tất cả", more: "+ Thêm",
    pasteBtn: "Xem trước", hearEx: "Nghe ví dụ", openDecks: "Bộ thẻ", loose: "Thẻ không thuộc bộ nào", picker: "Thêm vào bộ",
  },
  en: {
    add: "+ Review", added: "Added", have: "Already there", full: "Notebook is full", bad: "Missing text", addAria: "Add to review: ",
    decks: "My decks", back: "← Back", newDeck: "New deck", deckName: "Deck name", create: "Create", noDecks: "No decks yet. Create your first one, or paste words from a spreadsheet.",
    cards: "{n} cards", due: "{n} due", noLang: "No deck", rename: "Rename", del: "Delete deck", delAsk: "Delete deck \"{n}\" and its {c} cards? This cannot be undone.",
    study: "Review this deck", addCard: "Add card", front: "Front", back2: "Back", ex: "Example (optional)", note: "Note (optional)", save: "Save", cancel: "Cancel",
    edit: "Edit", remove: "Delete card", empty: "This deck has no cards yet.", import: "Paste / import CSV", export: "Export CSV", lang: "Language", dup: "This front is already in your notebook", saved: "Saved",
    pasteH: "Paste from Excel / Google Sheets", pasteHint: "One card per line, 2–4 columns: front, back, example, note. The first line may be a header (front, back, example, note).",
    file: "Or choose a .csv / .tsv / .txt file", preview: "Preview", ok: "Import {n} cards", okNone: "No valid cards to import", errs: "{n} bad lines (skipped)",
    dupFile: "{n} duplicate lines in pasted data", dupHave: "{n} cards already in your notebook (skipped)", fresh: "{n} new cards", line: "Line {n}",
    "r.empty-front": "missing front", "r.empty-back": "missing back", "r.too-long": "too long", "r.one-col": "only one column",
    done: "Imported {a} cards.", trunc: "{n} cards were not imported because your notebook is nearly full (account sync limit).",
    near: "Notebook nearly full ({k} KB / {m} KB). Delete old cards so sync keeps working.", usage: "Notebook size: {k} / {m} KB", all: "All", more: "+ Add",
    pasteBtn: "Preview", hearEx: "Hear example", openDecks: "Decks", loose: "Cards without a deck", picker: "Add to deck",
  },
};
export const tx = (k, v, ui) => String((D[ui || uiLang()] || D.vi)[k] != null ? (D[ui || uiLang()] || D.vi)[k] : k).replace(/\{(\w+)\}/g, (m, n) => (v && v[n] != null ? v[n] : ""));
export const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
/* css nạp theo nhu cầu (khỏi sửa tpl-*.html của từng trang) */
export function ensureCss() {
  if (document.querySelector('link[href$="vocab-deck.css"]')) return;
  const l = el("link");
  l.rel = "stylesheet";
  l.href = "/ngoaingu/css/vocab-deck.css";
  document.head.appendChild(l);
}
export const kb = (n) => (n < 10240 ? (n / 1024).toFixed(1) : String(Math.round(n / 1024)));
