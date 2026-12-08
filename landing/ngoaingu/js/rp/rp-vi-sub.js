/* BẢN DỊCH TIẾNG VIỆT dưới câu AI nói (phụ đề karaoke + bong bóng "Hội thoại"). Không import gì → test bằng Node: scripts/ngoaingu/test-rp-visub.js.
   Nguồn: (1) kho tình huống / đường nhanh có sẵn cột tiếng Việt → put(en, vi); (2) còn lại hỏi server POST /api/roleplay/translate (một lượt, theo THỨ TỰ câu) SAU khi lượt thoại xong,
   nên không làm chậm chữ/giọng đầu tiên. Câu đã có chữ Việt (dấu) hoặc lượt kiểu "Câu Anh {vi}…{/vi}" (đã có lời Việt) thì không dịch.
   Công tắc: localStorage ng-rp-visub ("1"/"0"); chưa chọn thì mặc định bật khi giao diện Việt + trình độ A1–A2. Giao diện en: luôn tắt. */
const KEY = "ng-rp-visub", MAXN = 6;
const VIX = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
const CJK = /[぀-ヿ㐀-鿿가-힯]/;
let ctx = { ui: "en", level: "A2", lang: "en", remote: null };
const mem = new Map(), pend = new Set();
export const norm = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const store = (v) => {
  try { return typeof localStorage === "undefined" ? null : v === undefined ? localStorage.getItem(KEY) : localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { return null; }
};
export const enabled = () => {
  if (ctx.ui !== "vi") return false;
  const s = store();
  return s === "1" ? true : s === "0" ? false : ctx.level === "A1" || ctx.level === "A2";
};
const paint = () => {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("rp-visub-off", !enabled());
  document.dispatchEvent(new CustomEvent("rp-vi-toggle"));
};
export const setOn = (v) => (store(!!v), paint());
/* o: { ui, level, lang, remote(lang, sentences) → Promise<string[]> | null } */
export const begin = (o) => ((ctx = { ...ctx, ...o }), paint());
/* tách câu (giống splitSentences của rp-voice.js: câu < 4 ký tự gộp với câu sau) */
export function sentences(text) {
  const t = String(text || ""), out = [], re = /[.!?…]+["')\]”’]*(?=\s)|[。！？]+["')\]”’」』]*|\n+/g;
  let from = 0, m;
  while ((m = re.exec(t))) {
    const cut = m.index + m[0].length, piece = t.slice(from, cut).trim();
    if (piece.length < 4) continue;
    out.push(piece);
    from = cut;
  }
  if (t.slice(from).trim()) out.push(t.slice(from).trim());
  return out;
}
/* câu này có đáng dịch không: chưa là tiếng Việt, và có chữ của ngôn ngữ đang luyện */
export const needs = (s, lang) => !!s && !VIX.test(s) && ((lang || ctx.lang) === "en" ? /[a-z]{2,}/i.test(s) : CJK.test(s));
export function put(en, vi) {
  if (!en || !vi) return;
  mem.set(norm(en), vi);
  const a = sentences(en), b = sentences(vi);
  if (a.length > 1 && a.length === b.length) a.forEach((x, i) => mem.set(norm(x), b[i]));
}
export function get(text) {
  const v = mem.get(norm(text));
  if (v) return v;
  const p = sentences(text);
  if (p.length < 2) return "";
  const all = p.map((x) => mem.get(norm(x)));
  return all.every(Boolean) ? all.join(" ") : "";
}
const fire = () => typeof document !== "undefined" && document.dispatchEvent(new CustomEvent("rp-vi"));
/* xin bản dịch cho các câu của lượt vừa xong (plain: chữ đã bỏ thẻ; raw: còn thẻ {vi}). Trả Promise (không bao giờ ném lỗi). */
export async function request(plain, raw) {
  if (!enabled() || /\{\/vi\}\s*$/i.test(String(raw || ""))) return;
  const need = sentences(plain).filter((s) => needs(s) && !get(s) && !pend.has(norm(s))).slice(0, MAXN);
  if (!need.length || !ctx.remote) return;
  need.forEach((s) => pend.add(norm(s)));
  try {
    const r = await ctx.remote(ctx.lang, need);
    need.forEach((s, i) => r && r[i] && put(s, String(r[i])));
  } catch (e) { /* không có bản dịch thì thôi */ }
  need.forEach((s) => pend.delete(norm(s)));
  fire();
}
/* dòng dịch nhỏ dưới bong bóng AI (hiện sau khi có bản dịch) */
export async function bubble(b, plain, raw) {
  if (!b || !enabled()) return;
  await request(plain, raw);
  const vi = sentences(plain).map(get).filter(Boolean).join(" ");
  if (!vi || !b.isConnected || b.querySelector(".rp-vi")) return;
  const s = document.createElement("small");
  s.className = "rp-vi";
  s.textContent = vi;
  b.insertBefore(s, b.querySelector(".rp-hear"));
}
