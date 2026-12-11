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
        setTimeout(() => (inp.placeholder = keep), 3500);
      },
    });
  };
  form.append(inp, clr, mic, go);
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
    clearTimeout(timer);
    timer = setTimeout(typed, 150);
  });
  inp.addEventListener("input", () => {
    if (comp) return;
    clearTimeout(timer);
    timer = setTimeout(typed, 150);
  });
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
    } else if (e.key === "Escape") hideSug();
  });
  inp.addEventListener("blur", () => setTimeout(hideSug, 120));
  clr.onclick = () => {
    inp.value = "";
    clr.hidden = true;
    S.q = "";
    hideSug();
    C.refresh();
    inp.focus();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (comp) return;
    C.run(inp.value);
  };
  return { box, inp, clr, hideSug };
}
