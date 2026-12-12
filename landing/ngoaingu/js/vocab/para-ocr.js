/* CHỤP ẢNH → CHỮ cho Dịch đoạn (para-trans.js). Ảnh thu nhỏ trên máy (≤1600px, JPEG) rồi:
   1) POST /api/ng/ocr — PaddleOCR tự chạy trên máy chủ Học Vui (server/ng-ocr.js), chờ tối đa 8 s;
   2) máy chủ bận (503/429)/lỗi/tắt/quá giờ → Tesseract.js NGAY TRÊN TRÌNH DUYỆT (/shared/vendor/tesseract/, nạp lười; chỉ tải gói chữ của ngôn ngữ đang học + tiếng Việt).
   Trả {ok, text, engine:"server"|"browser"} | {err:"image"|"empty"|"fail"}. Không bao giờ ném lỗi, không lưu ảnh. */
const V = "/shared/vendor/tesseract/";
const TESS = { en: "eng", ja: "jpn", ko: "kor", vi: "vie" };
/* ảnh → data URL JPEG cạnh dài ≤1600px (xoay đúng chiều theo EXIF nhờ createImageBitmap) */
export async function shrink(file) {
  try {
    const bm = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.min(1, 1600 / Math.max(bm.width, bm.height)), c = document.createElement("canvas");
    c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
    c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.85);
  } catch (e) { return ""; }
}
async function server(img, lang) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 8000);
  try {
    const r = await fetch("/api/ng/ocr", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: img, lang }), signal: ac.signal });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.ok) return { ok: true, text: String(j.text || ""), lang: j.lang || "", engine: "server" };
    return null;
  } catch (e) { return null; } finally { clearTimeout(tm); }
}
let tessLoad = null;
const loadTess = () => tessLoad || (tessLoad = new Promise((ok, no) => {
  if (window.Tesseract) return ok(window.Tesseract);
  const s = document.createElement("script");
  s.src = V + "tesseract.min.js"; s.onload = () => ok(window.Tesseract); s.onerror = () => { tessLoad = null; no(new Error("tess")); };
  document.head.append(s);
}));
async function browser(img, lang) {
  try {
    const T = await loadTess();
    const langs = [...new Set([TESS[lang] || "eng", "vie"])].join("+");
    const w = await T.createWorker(langs, 1, { workerPath: V + "worker.min.js", corePath: V + "core", langPath: V + "lang", gzip: true, workerBlobURL: false });
    const { data } = await w.recognize(img);
    await w.terminate();
    let text = String((data && data.text) || "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (lang === "ja" || lang === "ko") text = text.replace(/(?<=[぀-ヿ一-鿿가-힣]) (?=[぀-ヿ一-鿿가-힣])/g, lang === "ja" ? "" : " ");
    return { ok: true, text, engine: "browser" };
  } catch (e) { return null; }
}
/* PaddleOCR chưa có mô hình tiếng Việt (mô hình latin làm mất dấu: "Hom nay troi mua"): chữ Latin không dấu mà nhiều âm tiết Việt → đọc lại bằng Tesseract (vie) */
const VI_SYL = /\b(toi|ban|nha|cua|va|khong|nguoi|trong|mot|cac|duoc|nay|hom|troi|rat|nhung|cho|voi|nhu|lam|di|den|thi|la|me|bo|con)\b/gi;
const VI_STRONG = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;   /* chữ chỉ tiếng Việt có (é, ó… thì tiếng Pháp/Tây Ban Nha cũng có) */
const noMarkVi = (t) => !VI_STRONG.test(t) && (t.match(VI_SYL) || []).length >= 3;
/* file ảnh + ngôn ngữ đang học (gợi ý mô hình) + báo tiến độ onStep("server"|"browser") */
export async function readImage(file, lang, onStep) {
  const img = await shrink(file);
  if (!img) return { err: "image" };
  onStep && onStep("server");
  let r = await server(img, lang);
  if (!r) { onStep && onStep("browser"); r = await browser(img, lang); }
  else if (noMarkVi(r.text)) { onStep && onStep("browser"); const v = await browser(img, "vi"); if (v && VI_STRONG.test(v.text)) r = v; }
  if (!r) return { err: "fail" };
  return r.text.trim() ? { ...r, text: r.text.slice(0, 1000) } : { err: "empty" };
}
