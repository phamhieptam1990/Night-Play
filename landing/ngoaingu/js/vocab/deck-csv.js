/* Thuần dữ liệu (không DOM): đọc/ghi bảng tab/CSV cho bộ thẻ tự tạo. Test: scripts/ngoaingu/test-review-decks.js.
   Hàng = [mặt trước, mặt sau, ví dụ?, ghi chú?]. Dán từ Excel/Google Sheets ra TAB; tệp CSV dùng , hoặc ; (Excel VN). */
export const LIM = { front: 120, back: 300, ex: 300, note: 300 };
export const BOM = "﻿";
/* chọn dấu phân cách theo dòng đầu (ngoài ngoặc kép): tab > ; > , */
export function detectDelim(text) {
  let q = false,
    c = { "\t": 0, ";": 0, ",": 0 };
  for (const ch of text) {
    if (ch === '"') q = !q;
    else if (!q && (ch === "\n" || ch === "\r")) break;
    else if (!q && ch in c) c[ch]++;
  }
  return c["\t"] ? "\t" : c[";"] > c[","] ? ";" : ",";
}
/* RFC 4180: ngoặc kép bao ô, "" là một dấu ", xuống dòng trong ô được giữ; \r\n \n \r đều là hết hàng */
export function parseTable(text, delim) {
  text = String(text == null ? "" : text).replace(/^﻿/, "");
  delim = delim || detectDelim(text);
  const rows = [];
  let row = [],
    cur = "",
    q = false,
    started = false;
  const endCell = () => (row.push(cur), (cur = ""));
  const endRow = () => (endCell(), rows.push(row), (row = []), (started = false));
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') (cur += '"'), i++;
        else q = false;
      } else cur += ch;
    } else if (ch === '"' && cur === "") (q = true), (started = true);
    else if (ch === delim) (endCell(), (started = true));
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      endRow();
    } else (cur += ch), (started = true);
  }
  if (started || cur !== "" || row.length) endRow();
  return rows;
}
const HEAD = {
  front: ["front", "word", "term", "mat truoc", "mặt trước", "từ", "tu", "question", "câu hỏi"],
  back: ["back", "meaning", "definition", "mat sau", "mặt sau", "nghĩa", "nghia", "answer", "đáp án", "dịch"],
  ex: ["example", "ex", "ví dụ", "vi du", "câu ví dụ", "sentence"],
  note: ["note", "notes", "ghi chú", "ghi chu", "memo"],
};
const norm = (s) => String(s || "").trim().toLowerCase();
/* hàng đầu là tiêu đề? trả bản đồ cột {front:i,...} hoặc null */
export function detectHeader(row) {
  const m = {};
  row.forEach((c, i) => {
    for (const k in HEAD) if (HEAD[k].includes(norm(c)) && m[k] == null) m[k] = i;
  });
  return m.front != null && m.back != null ? m : null;
}
const clean = (s) => String(s == null ? "" : s).replace(/ /g, " ").trim();
/* rows → { cards:[{front,back,ex,note,line}], errors:[{line,reason,text}], header:bool }
   reason: "empty-front" | "empty-back" | "too-long" | "one-col" */
export function mapRows(rows) {
  const cards = [],
    errors = [];
  let map = null,
    start = 0;
  if (rows.length && (map = detectHeader(rows[0]))) start = 1;
  map = map || { front: 0, back: 1, ex: 2, note: 3 };
  for (let i = start; i < rows.length; i++) {
    const r = rows[i],
      line = i + 1;
    if (r.every((c) => !clean(c))) continue; // hàng trống: bỏ qua im lặng
    const g = (k) => clean(r[map[k]]);
    const c = { front: g("front"), back: g("back"), ex: g("ex"), note: g("note"), line };
    const text = r.join(" | ").slice(0, 60);
    if (!c.front) errors.push({ line, reason: "empty-front", text });
    else if (!c.back) errors.push({ line, reason: r.length < 2 ? "one-col" : "empty-back", text });
    else if (Object.keys(LIM).some((k) => c[k].length > LIM[k])) errors.push({ line, reason: "too-long", text });
    else cards.push(c);
  }
  return { cards, errors, header: start === 1 };
}
export const parseCards = (text, delim) => mapRows(parseTable(text, delim));
export const keyOf = (s) => clean(s).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
/* loại trùng: trong chính dữ liệu dán (giữ dòng đầu) và với `have` (Set khoá keyOf(front)) đã có */
export function dedupe(cards, have) {
  const seen = new Set(have || []),
    fresh = [],
    dupFile = [],
    dupHave = [];
  for (const c of cards) {
    const k = keyOf(c.front);
    if (have && have.has(k)) dupHave.push(c);
    else if (seen.has(k)) dupFile.push(c);
    else (seen.add(k), fresh.push(c));
  }
  return { fresh, dupFile, dupHave };
}
const cell = (s, d) => {
  s = String(s == null ? "" : s);
  return /["\r\n,;\t]/.test(s) || s !== s.trim() ? '"' + s.replace(/"/g, '""') + '"' : s;
};
/* xuất CSV (dấu phẩy, CRLF, có BOM UTF-8 để Excel đọc đúng tiếng Nhật/Hàn/Việt). cards: [{front,back,ex,note}] */
export function toCsv(cards, bom = true) {
  const head = ["front", "back", "example", "note"],
    lines = [head.join(",")].concat(cards.map((c) => [c.front, c.back, c.ex, c.note].map(cell).join(",")));
  return (bom ? BOM : "") + lines.join("\r\n") + "\r\n";
}
