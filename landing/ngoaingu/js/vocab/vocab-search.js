/* Ô tìm kiếm của mục Từ vựng: nhập, gợi ý, micro, ✕. C = ngữ cảnh dùng chung từ vocab-ui.js (S, t, run, refresh). */
import * as Dict from "./dict.js";
import { icon } from "../icons.js";
import { tuneInput } from "../kbd-attrs.js";
import * as Speech from "../learn/speech.js";
import { el } from "./vocab-dom.js";
/* xếp gợi ý: khớp đúng > bắt đầu bằng > chứa; cùng hạng thì từ ngắn trước (mục đầu = khớp nhất, ngay sát ô tìm khi danh sách mọc lên từ đáy) */
export function rankSug(list, q) {
  const k = q.trim().toLowerCase(),
    rk = (s) => {
      const w = s.w.toLowerCase(), r = (s.r || "").toLowerCase();
      return w === k || r === k ? 0 : w.startsWith(k) || r.startsWith(k) ? 1 : w.includes(k) ? 2 : 3;
    };
  return list.map((s, i) => [s, i]).sort((a, b) => rk(a[0]) - rk(b[0]) || a[0].w.length - b[0].w.length || a[1] - b[1]).map((a) => a[0]);
}
/* câu/đoạn gõ tay (đồng bộ, để đổi nút "Tra từ" → "Dịch" ngay khi gõ): ≥4 từ, hoặc ≥2 từ kết thúc bằng dấu câu, hoặc nhiều dòng/dài/nhiều chữ Nhật-Hàn */
export function isSentence(s) {
  const x = String(s || "").trim();
  if (!x) return false;
  const w = x.split(/\s+/).length, cjk = (x.match(/[぀-ヿ一-鿿가-힣]/g) || []).length;
  return /\n/.test(x) || x.length >= 40 || w >= 4 || (w >= 2 && /[.!?。！？]$/.test(x)) || cjk >= 12 || (cjk >= 5 && /[。！？]$/.test(x));
}
export function createSearch(C) {
  const { S, t } = C;
  let timer = 0,
    comp = false,
    seq = 0;
  const box = el("div", "vs-box"),
    form = el("form", "vs-form"),
    inp = el("input", "vs-input"),
    clr = el("button", "vs-clear", "✕"),
    list = el("ul", "vs-sug");
  inp.type = "search";
  inp.placeholder = t("v.ph");
  inp.setAttribute("aria-label", t("v.ph"));
  tuneInput(inp, "search");
  inp.setAttribute("role", "combobox");
  inp.setAttribute("aria-expanded", "false");
  inp.setAttribute("aria-controls", "vsSug");
  list.id = "vsSug";
  list.setAttribute("role", "listbox");
  list.hidden = true;
  clr.type = "button";
  clr.hidden = true;
  clr.setAttribute("aria-label", t("v.clear"));
  const go = el("button", "vs-go", t("v.search"));
  go.type = "submit";
  /* placeholder: bản đầy đủ, màn hẹp bị cắt thì dùng bản ngắn (đo bằng canvas theo font thật của ô) */
  const fitPh = () => {
    const full = t("v.ph"), cs = getComputedStyle(inp), w = inp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (!(w > 0)) return;
    const cx = fitPh.c || (fitPh.c = document.createElement("canvas").getContext("2d"));
    cx.font = (cs.fontStyle || "") + " " + (cs.fontWeight || 400) + " " + cs.fontSize + " " + cs.fontFamily;
    const fits = (x) => cx.measureText(x).width <= w - 4, p = fits(full) ? full : fits(t("v.phs")) ? t("v.phs") : t("v.search");
    if (inp.placeholder !== p && !stopMicBusy()) inp.placeholder = p;
  };
  const stopMicBusy = () => inp.dataset.phLock === "1";
  const sync = () => {   /* nút chính: câu/đoạn → "Dịch", từ đơn → "Tra từ" */
    const sen = isSentence(inp.value);
    go.textContent = t(sen ? "v.translate" : "v.search");
    go.classList.toggle("vs-trans", sen);
    pb.classList.toggle("vs-hot", sen);
  };
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(fitPh).observe(inp);
  setTimeout(fitPh, 0);
  /* tra bằng giọng nói: bấm micro, nói một từ, tự tra (tiếng theo bộ lọc; "Tất cả" dùng tiếng Anh) */
  const mic = el("button", "vs-mic");
  mic.type = "button";
  mic.setAttribute("aria-label", t("mic"));
  mic.title = t("mic");
  mic.appendChild(icon("mic", 24));
  mic.hidden = !Speech.canListen();
  let stopMic = null;
  mic.onclick = () => {
    if (stopMic) {
      stopMic();
      return;
    }
    const keep = inp.placeholder;
    inp.dataset.phLock = "1";
    mic.classList.add("rec");
    stopMic = Speech.listen(S.filter === "all" ? "en" : S.filter, {
      onText: (x) => {
        inp.value = x.replace(/[.。!?？！]+$/, "").trim();
        clr.hidden = !inp.value;
        run(inp.value);
      },
      onEnd: () => {
        stopMic = null;
        mic.classList.remove("rec");
      },
      onError: (c) => {
        inp.placeholder = c === "denied" ? t("micDenied") : t("nospeech");
        setTimeout(() => { inp.placeholder = keep; delete inp.dataset.phLock; fitPh(); }, 3500);
      },
    });
  };
  /* DỊCH ĐOẠN (para-trans.js, nạp khi cần): nút trong ô tìm, hoặc gõ/dán cả câu → chuyển sang chế độ dịch đoạn */
  const vi = C.ui !== "en", pb = el("button", "vs-para");
  pb.type = "button";
  pb.setAttribute("aria-label", vi ? "Dịch đoạn văn" : "Translate text");
  pb.title = pb.getAttribute("aria-label");
  pb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 5h9M7.5 3v2M5 5c.8 3.2 3 5.6 6 7M10 5c-.8 3.5-3.2 6.4-6.5 8"/><path d="m12.5 21 4-10 4 10M14 17.5h5"/></svg>';
  let para = null;
  if (!document.querySelector('link[href="/ngoaingu/css/para-trans.css"]'))   /* module dùng chung tự nạp CSS của nút (trang Từ vựng + Tra từ điển nổi) */
    document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/ngoaingu/css/para-trans.css" }));
  const toPara = async (text) => {
    para = para || import("./para-trans.js").then((m) => m.paraMode(C));
    (await para).open(text || "");
    inp.value = ""; clr.hidden = true; sync();
  };
  const long = (s) => import("./para-api.js").then((m) => m.isParagraph(s));
  pb.addEventListener("mousedown", (e) => e.preventDefault());
  pb.onclick = () => toPara(inp.value.trim() && inp.value);
  inp.addEventListener("paste", (e) => {
    const x = (e.clipboardData && e.clipboardData.getData("text")) || "";
    long(x).then((y) => y && toPara(x));   /* ô tìm một dòng vẫn nhận chữ dán; toPara chuyển sang ô dịch đoạn rồi xoá ô tìm */
  });
  form.append(inp, clr, mic, pb, go);
  box.append(form, list);
  function hideSug() {
    list.hidden = true;
    inp.setAttribute("aria-expanded", "false");
    S.act = -1;
  }
  function showSug() {
    list.replaceChildren();
    if (!S.sug.length) return hideSug();
    S.sug.forEach((s, i) => {
      const li = el("li", "vs-opt" + (i === S.act ? " act" : ""));
      li.setAttribute("role", "option");
      li.id = "vso" + i;
      const w = el("b", "", s.w);
      w.lang = s.lang;
      li.appendChild(w);
      li.appendChild(el("span", "", (s.r ? s.r + " · " : "") + s.gloss));
      li.appendChild(el("em", "", s.lang.toUpperCase()));
      li.onmousedown = (e) => {
        e.preventDefault();
        inp.value = s.w;
        C.run(s.w);
      };
      list.appendChild(li);
    });
    list.hidden = false;
    inp.setAttribute("aria-expanded", "true");
  }
  async function typed() {
    const my = ++seq,
      q = inp.value.trim();
    clr.hidden = !q;
    if (!q) {
      S.sug = [];
      hideSug();
      return;
    }
    const got = await Dict.suggest(q, S.filter);
    if (my === seq) {
      S.sug = rankSug(got, q);
      showSug();
    }
  }
  inp.addEventListener("compositionstart", () => {
    comp = true;
  });
  inp.addEventListener("compositionend", () => {
    comp = false;
    sync();
    clearTimeout(timer);
    timer = setTimeout(typed, 150);
  });
  inp.addEventListener("input", () => {
    sync();
    if (comp) return;
    clearTimeout(timer);
    timer = setTimeout(typed, 150);
  });
  inp.setAttribute("enterkeyhint", "search");
  const shut = () => { if (matchMedia("(max-width: 600px)").matches) { inp.blur(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } };   /* điện thoại: tra xong đóng bàn phím cho màn rộng ra */
  inp.addEventListener("keydown", (e) => {
    if (comp || e.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!S.sug.length) return;
      e.preventDefault();
      const up = getComputedStyle(list).flexDirection === "column-reverse";   /* danh sách mọc lên từ đáy: ↑ = mục xa ô tìm hơn */
      S.act = (S.act + ((e.key === "ArrowDown") !== up ? 1 : -1) + S.sug.length) % S.sug.length;
      showSug();
      const a = list.children[S.act];
      if (a && a.scrollIntoView) a.scrollIntoView({ block: "nearest" });
      inp.setAttribute("aria-activedescendant", "vso" + S.act);
    } else if (e.key === "Enter" && S.act >= 0) {
      e.preventDefault();
      inp.value = S.sug[S.act].w;
      C.run(inp.value);
      shut();
    } else if (e.key === "Escape") hideSug();
  });
  inp.addEventListener("blur", () => setTimeout(hideSug, 120));
  clr.onclick = () => {
    inp.value = "";
    sync();
    clr.hidden = true;
    S.q = "";
    hideSug();
    C.refresh();
    inp.focus();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (comp) return;
    clearTimeout(timer);
    seq++;   /* bỏ gợi ý đang chờ: bấm tra rồi thì không bật lại danh sách đè lên kết quả */
    hideSug();
    if (isSentence(inp.value) || (await long(inp.value))) return toPara(inp.value);
    C.run(inp.value);
    shut();
  };
  /* hỏi từ nơi khác (?q= trên URL, chip mẫu): câu/đoạn → dịch đoạn, từ → tra */
  const ask = async (q) => ((isSentence(q) || (await long(q))) ? toPara(q) : (inp.value = q, clr.hidden = false, sync(), C.run(q)));
  return { box, inp, clr, hideSug, ask, sync };
}
