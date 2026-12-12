/* Chế độ DỊCH ĐOẠN của Từ điển (trang Từ vựng + màn Tra từ điển nổi trên điện thoại): ô viết (dùng lại editor của trang Công cụ: gạch chân lỗi, sửa một chạm),
   chiều dịch tự nhận (tiếng Việt ↔ ngôn ngữ đang học) + nút ⇄, nút Dịch / Kiểm lỗi (LanguageTool, chỉ en/ja), thẻ bản dịch (🔊 Nghe, Sao chép, phiên âm Hàn).
   Mở từ vocab-search.js (nút "Dịch đoạn" trong ô tìm, hoặc gõ/dán cả câu). Vẽ vào C.view; rời chế độ khi view thay nội dung khác. CSS: css/para-trans.css. */
import { el, tools } from "../tools/t-i18n.js";
import { editor } from "../tools/t-editor.js";
import { check } from "../tools/t-lt.js";
import { toggle as speakToggle, stop as speakStop } from "./para-speak.js";
import { MAX, detect, studyLang, translate } from "./para-api.js";
const TX = {
  vi: { title: "Dịch đoạn", back: "Về tra từ", swap: "Đảo chiều dịch", target: "Đổi ngôn ngữ đích", go: "Dịch", busy: "Đang dịch…", check: "Kiểm lỗi",
    ph: "Dán hoặc gõ một đoạn văn (tiếng Việt, Anh, Nhật, Hàn)…", out: "Bản dịch", wait: "Bản dịch sẽ hiện ở đây.", hear: "Nghe", copy: "Sao chép", copied: "Đã sao chép",
    chars: "{n}/{m} ký tự", auto: "tự nhận", read: "Phiên âm", hearSrc: "Nghe đoạn gốc", hearOut: "Nghe bản dịch", stopV: "Dừng đọc", noVoice: "Máy chưa có giọng đọc cho ngôn ngữ này.",
    offline: "Máy dịch đang tạm nghỉ (máy chủ chưa bật). Thử lại sau ít phút nhé.", rate: "Bạn dịch nhiều quá, nghỉ một lát rồi thử lại nhé.",
    long: "Đoạn văn dài quá {m} ký tự, hãy dịch từng phần.", empty: "Hãy dán hoặc gõ một đoạn văn trước đã.", blocked: "Đoạn văn này có nội dung không phù hợp nên không dịch được.",
    net: "Không kết nối được. Đoạn văn của bạn vẫn còn đây.", ltOnly: "Kiểm lỗi chỉ có cho tiếng Anh và tiếng Nhật.",
    note: "LibreTranslate, máy chủ Học Vui · không lưu bài",
    photo: "Ảnh", photoL: "Chụp hoặc chọn ảnh có chữ", ocrS: "Đang đọc chữ trong ảnh…", ocrB: "Đang đọc chữ ngay trên trình duyệt (lần đầu tải vài MB)…",
    ocrE: "Không thấy chữ nào trong ảnh. Thử chụp gần và rõ hơn nhé.", ocrF: "Chưa đọc được ảnh này. Thử ảnh khác nhé.", engB: "Đọc chữ trên trình duyệt",
    engC: "Dịch trên trình duyệt", engG: "Dịch qua Google (máy chủ Học Vui đang bận)" },
  en: { title: "Translate text", back: "Back to word lookup", swap: "Swap direction", target: "Change target language", go: "Translate", busy: "Translating…", check: "Check",
    ph: "Paste or type a paragraph (Vietnamese, English, Japanese, Korean)…", out: "Translation", wait: "The translation will appear here.", hear: "Listen", copy: "Copy",
    copied: "Copied", chars: "{n}/{m} characters", auto: "auto", read: "Reading", hearSrc: "Listen to the original", hearOut: "Listen to the translation", stopV: "Stop reading", noVoice: "No voice for this language on this device.",
    offline: "The translator is resting (server is off). Try again in a few minutes.", rate: "Too many translations, take a short break and try again.",
    long: "Over {m} characters, translate it part by part.", empty: "Paste or type a paragraph first.", blocked: "This text has unsuitable content, so it cannot be translated.",
    net: "No connection. Your text is still here.", ltOnly: "Checking is only available for English and Japanese.",
    note: "LibreTranslate, Hoc Vui server · not stored",
    photo: "Photo", photoL: "Take or choose a photo with text", ocrS: "Reading the text in the photo…", ocrB: "Reading the text in your browser (first time downloads a few MB)…",
    ocrE: "No text found in the photo. Try a closer, sharper shot.", ocrF: "Could not read this photo. Try another one.", engB: "Text read in your browser",
    engC: "Translated in your browser", engG: "Translated via Google (Hoc Vui server is busy)" },
};
const NAME = { vi: { vi: "Tiếng Việt", en: "Tiếng Anh", ja: "Tiếng Nhật", ko: "Tiếng Hàn" }, en: { vi: "Vietnamese", en: "English", ja: "Japanese", ko: "Korean" } };
const svg = (d, w) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
const SWAP = svg('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>', 2.2), X = svg('<path d="M6 6l12 12M18 6 6 18"/>', 2.4);
const SPK = svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>');
const CAM = svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>');
const TRN = svg('<path d="M3 5h9M7.5 3v2M5 5c.8 3.2 3 5.6 6 7M10 5c-.8 3.5-3.2 6.4-6.5 8"/><path d="m12.5 21 4-10 4 10M14 17.5h5"/>');
const CHK = svg('<path d="M4 15l3.5-9L11 15M5.3 12h4.4"/><path d="m13 15 3 3 5-6"/>');
const CPY = svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>');
const btn = (cls, txt, svg) => { const b = el("button", cls); b.type = "button"; if (svg) b.innerHTML = svg; if (txt) b.append(el("span", "", txt)); return b; };
function loadCss() {
  ["tools-write.css", "para-trans.css"].forEach((f) => {
    const h = "/ngoaingu/css/" + f;
    if (!document.querySelector('link[href="' + h + '"]')) document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: h }));
  });
}
/* C: ngữ cảnh tra từ (S, ui, view, inp, refresh). Trả { open(text) } */
export function paraMode(C) {
  loadCss();
  const ui = C.ui === "en" ? "en" : "vi", tx = TX[ui], nm = NAME[ui], base = tools(ui);
  const f = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v && v[k] != null ? v[k] : ""));
  const tt = (k, v) => (k === "chars" ? f(tx.chars, { n: v && v.n, m: MAX }) : base(k, v));
  const st = { from: "en", to: "vi", auto: true, res: null, busy: false };
  const root = el("section", "tp"), head = el("div", "tp-head"), dir = el("button", "tp-dir"), swap = btn("tp-ic tp-swap", "", SWAP), close = btn("tp-ic tp-x", "", X);
  const h = el("h2", "tp-h", tx.title);
  swap.setAttribute("aria-label", tx.swap); swap.title = tx.swap; close.setAttribute("aria-label", tx.back); close.title = tx.back;
  dir.type = "button"; dir.title = tx.target;
  head.append(h, dir, swap, close);
  const ed = editor({ tt, placeholder: tx.ph, label: tx.ph, draftKey: "ng-tp-draft", jp: true, onChange: changed });
  ed.ta.maxLength = MAX; ed.root.classList.add("tp-ed");
  const acts = el("div", "tp-acts"), go = btn("tp-go", tx.go, TRN), chk = btn("tp-chk", tx.check, CHK);
  const cam = btn("tp-chk tp-cam", tx.photo, CAM), file = el("input");
  file.type = "file"; file.accept = "image/*"; file.hidden = true; cam.setAttribute("aria-label", tx.photoL); cam.title = tx.photoL;   /* không đặt capture: điện thoại cho chọn Chụp ảnh hoặc Thư viện */
  const said = btn("tp-chk tp-cam tp-say", tx.hear, SPK);   /* 🔊 đọc đoạn gốc theo ngôn ngữ nguồn */
  said.setAttribute("aria-label", tx.hearSrc); said.title = tx.hearSrc; said.setAttribute("aria-pressed", "false");
  acts.append(cam, file, said, chk, go);
  const msg = el("p", "tp-msg"); msg.setAttribute("role", "status"); msg.hidden = true;
  const out = el("div", "tp-out"), outH = el("p", "tp-out-h"), outT = el("p", "tp-out-t"), outR = el("p", "tp-out-r"), outA = el("div", "tp-out-a");
  const hear = btn("tp-sm tp-say", tx.hear, SPK), copy = btn("tp-sm", tx.copy, CPY);
  const eng = el("p", "tp-eng");
  outA.append(hear, copy); out.append(outH, outT, outR, eng, outA);
  const note = el("p", "tp-note", tx.note);
  root.append(head, ed.root, acts, msg, out, note);
  const say = (k, v) => { msg.textContent = k ? f(tx[k] || base(k, v), { m: MAX, ...v }) : ""; msg.hidden = !k; };
  function paintDir() {
    dir.replaceChildren(el("b", "", nm[st.from]), el("i", "", " → "), el("b", "", nm[st.to]));
    if (st.auto && ed.text.trim()) dir.append(el("small", "", " · " + tx.auto));
    dir.setAttribute("aria-label", nm[st.from] + " → " + nm[st.to] + ". " + tx.target);
    chk.hidden = !(st.from === "en" || st.from === "ja");
    ed.ta.lang = st.from;
  }
  function paintOut() {
    const r = st.res;
    out.classList.toggle("empty", !r);
    outH.textContent = tx.out + (r ? " · " + nm[r.to] : "");
    outT.textContent = r ? r.text : tx.wait;
    outT.lang = r ? r.to : ui;
    outR.textContent = r && r.reading ? tx.read + ": " + r.reading : "";
    outR.hidden = !(r && r.reading);
    outA.hidden = !r;
    const en = [st.ocr === "browser" ? tx.engB : "", r && r.engine === "chrome" ? tx.engC : r && r.engine === "google" ? tx.engG : ""].filter(Boolean).join(" · ");
    eng.textContent = en; eng.hidden = !en;
  }
  function autoDir() {
    const s = detect(ed.text);
    if (!st.auto || !s) return;
    st.from = s; st.to = s === "vi" ? studyLang(C.S) : "vi";
  }
  function changed(e) {
    if (!ed.text.trim()) st.auto = true;
    autoDir(); paintDir();
    if (!e || !e.quiet) { say(""); st.ocr = ""; if (st.res) { st.res = null; paintOut(); } }   /* sửa đoạn văn: bản dịch cũ không còn khớp */
  }
  async function run() {
    if (st.busy) return;
    const text = ed.text;
    if (!text.trim()) return say("empty");
    autoDir();   /* dò lại lúc bấm Dịch (bộ gõ iPhone có thể chưa báo sự kiện gõ) */
    const sd = detect(text);   /* có dấu hiệu chắc (dấu tiếng Việt, chữ Nhật/Hàn) mà khác chiều đang chọn (kể cả đã bấm ⇄): theo chữ thật */
    if (sd && sd !== "en" && sd !== st.from) { st.from = sd; if (st.to === sd || sd !== "vi") st.to = sd === "vi" ? studyLang(C.S) : "vi"; }
    paintDir();
    st.busy = true; go.disabled = true; go.lastChild.textContent = tx.busy; root.setAttribute("aria-busy", "true");
    const r = await translate(st.from, st.to, text);
    st.busy = false; go.disabled = false; go.lastChild.textContent = tx.go; root.removeAttribute("aria-busy");
    if (r.err) return say(r.err);
    say(""); st.res = { to: st.to, text: r.text, reading: r.reading, engine: r.engine }; paintOut();
  }
  async function lint() {
    if (!(st.from === "en" || st.from === "ja")) return say("ltOnly");
    chk.disabled = true; chk.lastChild.textContent = base("checking");
    const r = await check(ed.text, st.from);
    chk.disabled = false; chk.lastChild.textContent = tx.check;
    if (r.err) return say(r.err === "long" ? "tooLong" : r.err);
    if (r.pending) return say("offlineOnly");
    ed.setMatches(r.matches);
    say(r.matches.length ? "found" : "clean", { n: r.matches.length });
  }
  cam.addEventListener("click", () => file.click());
  file.addEventListener("change", async () => {
    const f0 = file.files && file.files[0];
    file.value = "";
    if (!f0) return;
    const { readImage } = await import("./para-ocr.js");
    cam.disabled = true;
    const r = await readImage(f0, studyLang(C.S), (k) => say(k === "browser" ? "ocrB" : "ocrS"));
    cam.disabled = false;
    if (r.err) return say(r.err === "empty" ? "ocrE" : "ocrF");
    ed.setText(r.text); st.auto = true; autoDir(); paintDir(); st.ocr = r.engine; run();   /* setText → changed() đã xoá st.ocr cũ */
  });
  go.addEventListener("click", run); chk.addEventListener("click", lint);
  ed.ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
  swap.addEventListener("click", () => {
    st.auto = false;
    [st.from, st.to] = [st.to, st.from];
    paintDir();
    if (ed.text.trim()) run();
  });
  dir.addEventListener("click", () => {   /* đổi ngôn ngữ không phải tiếng Việt: Anh → Nhật → Hàn */
    const k = st.from === "vi" ? "to" : "from", ring = ["en", "ja", "ko"];
    st[k] = ring[(ring.indexOf(st[k]) + 1) % 3]; st.auto = false;
    paintDir();
  });
  hear.setAttribute("aria-label", tx.hearOut); hear.setAttribute("aria-pressed", "false");
  said.addEventListener("click", () => {
    if (!ed.text.trim()) return say("empty");
    speakToggle(said, ed.text, st.from, { play: tx.hearSrc, stop: tx.stopV }, () => say("noVoice"));
  });
  hear.addEventListener("click", () => {
    const r = st.res;
    if (!r) return;
    speakToggle(hear, r.text, r.to, { play: tx.hearOut, stop: tx.stopV }, () => say("noVoice"));
  });
  copy.addEventListener("click", async () => {
    const r = st.res;
    if (!r) return;
    try { await navigator.clipboard.writeText(r.text); } catch (e) {
      const s = getSelection(), g = document.createRange(); g.selectNodeContents(outT); s.removeAllRanges(); s.addRange(g); document.execCommand("copy");
    }
    copy.lastChild.textContent = tx.copied; setTimeout(() => (copy.lastChild.textContent = tx.copy), 1600);
  });
  close.addEventListener("click", () => { speakStop(); C.S.para = false; C.refresh(); C.inp && C.inp.focus({ preventScroll: true }); });
  /* rời chế độ khi vùng kết quả hiện thứ khác (tra từ, chủ đề…) */
  new MutationObserver(() => { if (!C.view.contains(root)) { C.S.para = false; speakStop(); } }).observe(C.view, { childList: true });
  return {
    open(text) {
      C.S.para = true; C.S.q = "";
      if (C.hideSug) C.hideSug();
      if (text && text.trim()) { ed.setText(text.slice(0, MAX)); st.auto = true; st.res = null; }
      changed(); paintOut();
      C.view.replaceChildren(root);
      ed.ta.focus({ preventScroll: true });
      if (text && text.trim()) run();
    },
  };
}
