/* Thẻ từ: từ gốc + nút nghe, cách đọc (EN: IPA; JA: kana + romaji; KO: romanization), loại từ, nghĩa theo ngôn ngữ giao diện,
   ví dụ, bản tương đương EN/JA/KO (bấm để nghe), luyện nói có thanh % khớp, lưu sổ từ, nhãn nguồn. */
import * as Speech from "../learn/speech.js";
import { speakBest } from "../learn/speak-best.js";
import { bindSpeak } from "../ui/speak-btn.js";
import "./say-active.js";   // nạp css/vc-speaking.css (kiểu trạng thái đang đọc của thẻ từ)
import * as NB from "./notebook.js";
import { score } from "../learn/scoring.js";
import { romaji } from "../learn/lang-rules/ja.js";
import { icon } from "../icons.js";
import { autoVi } from "./dict.js";
import { switchTo } from "./pivot.js";
import { attachMore, ipaOf } from "./more.js";
import { formsRow } from "./verb-forms.js";
import { hlWord, hlViet } from "./hl.js";
import { youglishRow } from "./youglish.js";
import { examRow } from "./exam-layer.js";
import { isMobile } from "./more-pop.js";
import { attachMenu } from "./card-menu.js";
import { enrichCard } from "./card-synant.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const NAMES = { en: "English", ja: "日本語", ko: "한국어" };
const SHORT = { en: "EN", ja: "JA", ko: "KO" };
export function reading(e) {
  if (e.lang === "ja") return e.r && e.r !== e.w ? e.r + " · " + romaji(e.r) : romaji(e.w);
  if (e.lang === "ko") return e.r;
  return e.r ? (/^[/[]/.test(e.r) ? e.r : "/" + e.r + "/") : "";
}
const uniq = (s) => [...new Set(String(s || "").split("; "))].join("; ");
const noVoice = (note, t) => () => { note.textContent = t("noVoice"); note.hidden = false; };
export function say(e, t, note) {   // đọc không có nút (danh sách gọn): giọng thật nếu có, không thì giọng máy
  const miss = noVoice(note, t);
  if (!speakBest(e.w, e.lang, { onNoVoice: miss })) miss();
}
function round(cls, ico, label) {
  const b = el("button", "vc-round " + cls);
  b.appendChild(typeof ico === "string" ? el("span", "", ico) : ico);
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.title = label;
  return b;
}
export function card(e, ctx, opts) {
  const { t, ui } = ctx;
  const c = el("article", "vc" + (opts && opts.cls ? " " + opts.cls : ""));
  const note = el("p", "vc-note");
  note.hidden = true;
  note.setAttribute("role", "status");
  /* hàng đầu: nhãn ngôn ngữ + loại từ, nút lưu bên phải */
  const top = el("div", "vc-top"),
    tags = el("div", "vc-tags");
  const posEl = e.pos ? el("span", "vc-pos", t("pos." + e.pos) !== "pos." + e.pos ? t("pos." + e.pos) : e.pos) : null;
  const save = round("save" + (NB.has(e) ? " on" : ""), icon(NB.has(e) ? "heart" : "heart-off", 28), t("v.save"));
  save.setAttribute("aria-pressed", NB.has(e));
  save.onclick = () => {
    const on = NB.toggle(e);
    save.classList.toggle("on", on);
    save.replaceChildren(icon(on ? "heart" : "heart-off", 28));
    save.setAttribute("aria-pressed", on);
    if (ctx.onChange) ctx.onChange();
  };
  top.append(save);
  const head = el("div", "vc-head");
  /* chuyển thẻ qua lại giữa các ngôn ngữ (Anh/Nhật/Hàn) */
  const vars = (opts && opts.vars) || { [e.lang]: e },
    langs = [e.lang].concat(Object.keys(e.tr || {}));
  if (langs.length > 1 && !(opts && opts.cls === "slide")) {
    const bar = el("div", "vt-tabs vc-lt");
    bar.setAttribute("role", "tablist");
    ["en", "ja", "ko"].forEach((l) => {
      if (langs.indexOf(l) < 0) return;
      const b = el("button", "vt-tab" + (l === e.lang ? " on" : ""), NAMES[l]);
      b.type = "button";
      b.lang = l;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", l === e.lang);
      b.onclick = () => {
        vars[l] = vars[l] || switchTo(e, l);
        c.replaceWith(card(vars[l], ctx, Object.assign({}, opts, { vars })));
      };
      bar.appendChild(b);
    });
    c.appendChild(bar);
  } else tags.appendChild(el("span", "vc-lang", NAMES[e.lang]));
  /* từ + nút nghe + cách đọc */
  const wr = el("div", "vc-wrap"),
    w = el("h3", "vc-w", e.w);
  w.lang = e.lang;
  const hear = round("hear", icon("speaker", 30), t("v.hear"));
  hear.setAttribute("aria-pressed", "false");
  bindSpeak(hear, () => e.w, e.lang, { onNoVoice: noVoice(note, t) });
  top.append(hear);
  const rd = reading(e);
  const rdEl = el("div", "vc-r", rd);
  rdEl.hidden = !rd;
  wr.append(tags, w, rdEl);
  if (posEl) wr.appendChild(posEl);
  head.append(wr, top);
  c.appendChild(head);
  /* tiếng Anh chưa có IPA trong gói offline: bổ sung từ API (có cache) */
  if (!rd && e.lang === "en" && /^[a-z' -]+$/i.test(e.w))
    ipaOf(e.w.toLowerCase()).then((p) => {
      if (p) {
        e.r = p;
        rdEl.textContent = reading(e);
        rdEl.hidden = false;
      }
    });
  /* nghĩa */
  const gl = uniq(e.gloss),
    main = ui === "vi" && e.vi ? e.vi : gl || e.vi || "";
  if (main) c.appendChild(el("div", "vc-m", main));
  if (ui === "vi" && e.vi && gl) c.appendChild(el("div", "vc-gl", gl));
  const fr = formsRow(e, t); /* động từ tiếng Anh: hàng "Các dạng" (nguyên thể / quá khứ / phân từ II / V-ing) */
  if (fr) c.appendChild(fr);
  if (ui === "vi" && !e.vi && e.gloss && opts && opts.auto) {
    const au = el("div", "vc-auto");
    au.hidden = true;
    c.appendChild(au);
    autoVi(e.gloss).then((v) => {
      if (v) {
        au.textContent = "≈ " + v + " · " + t("v.auto");
        au.hidden = false;
      }
    });
  }
  if (e.ex && !(e.exlang && e.exlang !== "en" && ui !== "vi")) {
    const x = el("p", "vc-ex", e.ex);
    x.lang = e.exlang || "en";
    hlWord(x, e.w, x.lang);
    c.appendChild(x);
    if (e.exvi && ui === "vi") {
      const v = el("p", "vc-exvi", e.exvi);
      v.lang = "vi";
      hlViet(v, e.vi);
      c.appendChild(v);
    }
  }
  /* nút ⋯: tối đa 10 câu ví dụ có dịch (chỉ hiện khi từ có đủ câu) */
  c.appendChild(attachMore(e, top, t));
  /* bản tương đương ở ngôn ngữ khác: mỗi ngôn ngữ một ô, bấm để nghe */
  const tr = e.tr ? Object.keys(e.tr) : [];
  if (tr.length) {
    const box = el("div", "vc-trs");
    tr.forEach((l) => {
      const b = el("button", "vc-tile");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", NAMES[l] + ": " + e.tr[l].w + " — " + t("v.hear"));
      b.appendChild(el("small", "", SHORT[l]));
      const ww = el("b", "", e.tr[l].w);
      ww.lang = l;
      b.appendChild(ww);
      if (e.tr[l].r) b.appendChild(el("span", "", e.tr[l].r));
      b.appendChild(icon("speaker", 22));
      bindSpeak(b, () => e.tr[l].w, l, { onNoVoice: noVoice(note, t) });
      box.appendChild(b);
    });
    c.appendChild(box);
    if (e.pivot) c.appendChild(el("p", "vc-pv", t("v.pivot")));
  }
  /* cách viết: mở/đóng bảng hoạt hình thứ tự nét (nạp lười) */
  const wbtn = el("button", "vc-write", t("v.write")),
    wbox = el("div", "vc-wbox");
  wbtn.type = "button";
  wbtn.setAttribute("aria-expanded", "false");
  wbtn.onclick = async () => {
    if (isMobile()) return (await import("./card-pop.js")).writePop(e, t, wbtn);   /* mobile: popup đáy */
    const open = wbtn.getAttribute("aria-expanded") === "true";
    wbtn.setAttribute("aria-expanded", !open);
    wbtn.textContent = open ? t("v.write") : t("v.writeHide");
    wbox.replaceChildren();
    if (!open) wbox.appendChild(await (await import("./write.js")).writePanel(e, t));
  };
  c.append(wbtn, wbox);
  /* luyện nói: một nút rộng, kết quả hiện thanh % khớp */
  const mic = el("button", "vc-mic");
  mic.type = "button";
  mic.appendChild(icon("mic", 26));
  mic.appendChild(el("span", "", t("v.speak")));
  const meter = el("div", "vc-meter"),
    mi = el("i");
  meter.hidden = true;
  meter.appendChild(mi);
  if (!Speech.canListen()) {
    mic.hidden = true;
  }
  mic.onclick = () => {
    if (isMobile()) return import("./card-pop.js").then((m) => m.speakPop(e, t, mic, reading(e)));
    note.hidden = false;
    note.className = "vc-note";
    note.textContent = t("listening");
    mic.disabled = true;
    mic.classList.add("rec");
    Speech.listen(e.lang, {
      onText: (x) => {
        const s = score(x, { a: e.w, r: e.lang === "ja" ? e.r : "", alt: [] }, e.lang, "voice");
        meter.hidden = false;
        mi.style.width = s.best + "%";
        meter.className = "vc-meter " + (s.best >= 80 ? "ok" : s.best >= 50 ? "mid" : "low");
        note.textContent = t("v.heard", { x }) + " · " + t("v.match", { n: s.best });
        note.className = "vc-note " + (s.best >= 80 ? "ok" : "mid");
      },
      onError: (k) => {
        note.textContent = k === "denied" ? t("micDenied") : t("nospeech");
      },
      onEnd: () => {
        mic.classList.remove("rec");
        mic.disabled = false;   /* cho nói lại */
      },
    });
  };
  c.append(mic, meter, note);
  const real = youglishRow(e, t);
  if (real) c.appendChild(real);
  const exam = examRow(e, t, ui);
  if (exam) c.appendChild(exam);
  enrichCard(c, e, t);   /* EN: ảnh minh hoạ + chip đồng/trái nghĩa */
  attachMenu(c, top, t);   /* điện thoại: ⋯ Thêm gom 4 nút dưới thẻ (css/vc-menu.css) */
  if (e.src && e.src !== "topic") c.appendChild(el("div", "vc-src", t("v.src." + e.src)));
  return c;
}
