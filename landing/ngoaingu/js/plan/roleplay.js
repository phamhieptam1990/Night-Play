/* Tình huống thực tế nhập vai: đối tác (A) nói trước, đến lượt bạn (B) thì nói hoặc gõ câu trả lời; chấm ước lượng so với câu mẫu. */
import * as Speech from "../learn/speech.js";
import { speakBest } from "../learn/speak-best.js";
import { score } from "../learn/scoring.js";
import { icon } from "../icons.js";
import { bindSpeak } from "../ui/speak-btn.js";
import { hold, release } from "../hold-height.js";
import { focusTo } from "../focus-to.js";
import { tuneInput } from "../kbd-attrs.js";
import { romaji } from "../learn/lang-rules/ja.js";
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
/* opts.autoStart: chạy ngay (không nút Bắt đầu); box.stop() tắt mic. opts.swap: đổi vai (bạn đóng bên A, đối tác nói các câu của B); opts.hard: ẩn nghĩa tiếng Việt để nghe và nói không nhìn gợi ý */
export function roleplay(lines, t, ui, lang, onDone, opts) {
  opts = opts || {};
  if (opts.swap) lines = lines.map((x) => [x[0] === "A" ? "B" : "A"].concat(x.slice(1)));
  const box = el("div", "rp-box"),
    log = el("div", "rp-log"),
    ctl = el("div", "rp-ctl");
  log.setAttribute("aria-live", "polite");
  box.append(log, ctl);
  let i = 0,
    total = 0,
    nB = 0,
    stopMic = null;
  const bubble = (who, en, vi, extra) => {
    const b = el("div", "rp-b " + who),
      m = el("div", "rp-t", en);
    m.lang = lang;
    b.appendChild(m);
    if (vi) b.appendChild(el("small", "", vi));
    if (extra) b.appendChild(extra);
    if (who === "a") {
      const h = el("button", "rp-hear");
      h.type = "button";
      h.setAttribute("aria-label", t("hear"));
      h.appendChild(icon("speaker", 22));
      bindSpeak(h, en, lang);
      b.appendChild(h);
    }
    log.appendChild(b);
    focusTo(b, "nearest");
    return b;
  };
  function next() {
    hold(ctl); /* ctl rỗng trong lúc AI nói: giữ chiều cao để trang không co và tự cuộn lên đầu */
    ctl.replaceChildren();
    if (i >= lines.length) {
      const avg = nB ? Math.round(total / nB) : 0;
      ctl.appendChild(el("p", "pb-msg ok", t("p.rp.done", { n: avg })));
      release(ctl);
      onDone(avg);
      return;
    }
    const [who, en, vi, rd] = lines[i];
    if (who === "A") {
      bubble("a", en, ui === "vi" && !opts.hard ? vi : "");
      speakBest(en, lang);
      i++;
      setTimeout(next, 250);
    } else turn(en, vi, rd);
  }
  function turn(model, vi, rd) {
    ctl.replaceChildren();
    const you = el("p", "rp-you");
    you.appendChild(el("span", "rp-yl", t("p.rp.you")));
    if (ui === "vi" && !opts.hard && vi) you.appendChild(el("span", "rp-yv", vi));
    ctl.appendChild(you);
    const hint = el("button", "ng-link", t("p.rp.hint"));
    hint.type = "button";
    const hb = el("div", "rp-hintbox");
    hb.hidden = true;
    const hm = el("b", "", model);
    hm.lang = lang;
    hb.appendChild(hm);
    if (lang === "ja" && rd) hb.appendChild(el("div", "rp-rd", rd + " · " + romaji(rd)));
    hint.onclick = () => {
      hb.hidden = !hb.hidden;
      if (!hb.hidden) focusTo(hb, "nearest");
    };
    const f = el("form", "ng-form"),
      inp = el("input", "ng-input");
    inp.type = "text";
    inp.lang = lang;
    tuneInput(inp, "chat", lang);
    inp.placeholder = t("typeHere");
    inp.setAttribute("aria-label", t("typeHere"));
    const mic = el("button", "ng-round mic"),
      send = el("button", "ng-round send");
    mic.type = "button";
    mic.setAttribute("aria-label", t("mic"));
    mic.appendChild(icon("mic", 28));
    mic.hidden = !Speech.canListen();
    send.type = "submit";
    send.setAttribute("aria-label", t("send"));
    send.appendChild(el("span", "", "➤"));
    f.append(inp, mic, send);
    const st = el("p", "rp-st");
    st.setAttribute("role", "status");
    const skip = el("button", "ng-link", t("p.rp.skip"));
    skip.type = "button";
    ctl.append(f, st, el("div", "rp-row", ""));
    ctl.lastChild.append(hint, skip);
    ctl.appendChild(hb);
    release(ctl);
    focusTo(ctl, "nearest"); /* lượt của bạn: thấy luôn ô nhập */
    function submit(text, mode) {
      const r = score(text, { a: model, r: rd || "", alt: [] }, lang, mode),
        s = r.best || 0;
      total += s;
      nB++;
      const chip = el("span", "rp-score " + (s >= 80 ? "ok" : s >= 50 ? "mid" : "low"), t("p.score", { n: s }));
      bubble("b", text, "", chip);
      if (s < 80) bubble("m", model, "", null).classList.add("model");
      i++;
      next();
    }
    let comp = false;
    inp.addEventListener("compositionstart", () => (comp = true));
    inp.addEventListener("compositionend", () => (comp = false));
    f.onsubmit = (e) => {
      e.preventDefault();
      if (comp) return;
      const v = inp.value.trim();
      if (v) submit(v, "type");
    };
    mic.onclick = () => {
      if (stopMic) {
        stopMic();
        return;
      }
      st.textContent = t("listening");
      mic.classList.add("rec");
      stopMic = Speech.listen(lang, {
        onText: (x) => {
          stopMic = null;
          submit(x, "voice");
        },
        onEnd: () => {
          stopMic = null;
          mic.classList.remove("rec");
        },
        onError: (c) => {
          stopMic = null;
          st.textContent = c === "denied" ? t("micDenied") : t("nospeech");
        },
      });
    };
    skip.onclick = () => {
      i++;
      nB++;
      bubble("m", model, "", null).classList.add("model");
      next();
    };
    setTimeout(() => {
      if (!matchMedia("(pointer:coarse)").matches) inp.focus({ preventScroll: true });
    }, 0);
  }
  box.stop = () => {
    if (stopMic) stopMic(); /* tắt mic đang nghe (popup đóng) */
  };
  if (opts.autoStart) {
    next(); /* popup Kho tình huống: vào hội thoại ngay, không có nút Bắt đầu */
    return box;
  }
  const go = el("button", "ng-btn go", t("p.rp.start"));
  go.type = "button";
  go.onclick = () => {
    next();
    focusTo(box.closest(".pl-card") || box, "start"); /* bấm Bắt đầu: đưa thẻ khung chat lên đầu khung nhìn */
  };
  ctl.appendChild(go);
  return box;
}
