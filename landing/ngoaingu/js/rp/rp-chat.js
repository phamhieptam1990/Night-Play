/* Hội thoại với AI nhập vai. opts: { lang, level, sit, t, ui, onDone(report|null, stats), onFail() } */
import * as Speech from "../learn/speech.js";
import { el } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { focusTo } from "../focus-to.js";
import { tuneInput } from "../kbd-attrs.js";
import { post, postStream } from "./rp-api.js";
const MAX = 8;
export function chat(root, o) {
  const { lang, level, sit, t, ui } = o,
    hist = [];
  let turns = 0,
    busy = false,
    stopMic = null,
    hintI = 0,
    ended = false;
  const bs = (sit.d || []).filter((x) => x[0] === "B");
  const log = el("div", "rp-log"),
    ctl = el("div", "rp-ctl"),
    head = el("div", "rp-head"),
    box = el("div", "rp-box");
  log.setAttribute("aria-live", "polite");
  box.append(head, log, ctl);
  root.replaceChildren(box);
  function drawHead() {
    const back = el("button", "rp-back", "←");
    back.type = "button";
    back.setAttribute("aria-label", t("rp.other"));
    back.onclick = () => {
      if (stopMic) stopMic();
      if (window.speechSynthesis) speechSynthesis.cancel();
      ended = true;
      o.onBack && o.onBack();
    };
    head.replaceChildren(
      back,
      icon(sit.ic, 36),
      el("b", "", ui === "vi" ? sit.t : sit.te),
      el("span", "rp-turn", t("rp.turn", { a: Math.min(turns + 1, MAX), b: MAX })),
    );
  }
  function bubble(who, text, extra) {
    const b = el("div", "rp-b " + who),
      m = el("div", "rp-t", text);
    m.lang = lang;
    b.appendChild(m);
    if (extra) b.appendChild(extra);
    if (who === "a") {
      const h = el("button", "rp-hear");
      h.type = "button";
      h.setAttribute("aria-label", t("hear"));
      h.appendChild(icon("speaker", 22));
      h.onclick = () => Speech.speak(m.textContent, lang);
      b.appendChild(h);
    }
    log.appendChild(b);
    focusTo(b, "nearest");
    return b;
  }
  const tipOf = (tip) => {
    const d = el("div", "rp-tip");
    d.append(el("small", "", t("rp.tip")), el("b", "", tip.better));
    d.querySelector("b").lang = lang;
    if (tip.why) d.appendChild(el("span", "", tip.why));
    return d;
  };
  function wait(on) {
    busy = on;
    let w = log.querySelector(".rp-wait");
    if (on && !w) {
      w = el("div", "rp-b a rp-wait", t("rp.typing"));
      log.appendChild(w);
      focusTo(w, "nearest");
    } else if (!on && w) w.remove();
    ctl.querySelectorAll("input,button").forEach((x) => (x.disabled = on));
  }
  async function ai(userBubble) {
    wait(true);
    let b = null,
      shown = "";
    try {
      const last = hist[hist.length - 1],
        mine = last && last.r === "b";
      const r = await postStream("turn", { scenarioId: sit.id, lang, level, history: mine ? hist.slice(0, -1) : hist, userText: mine ? last.t : undefined, turn: turns }, (d) => {
        if (!b) {   // chữ đầu tiên: bỏ "đang gõ", mở bong bóng; ô nhập vẫn khoá tới khi xong
          log.querySelector(".rp-wait")?.remove();
          b = bubble("a", "");
        }
        shown += d;
        b.querySelector(".rp-t").textContent = shown;
        focusTo(b, "nearest");
      });
      wait(false);
      if (!r || !r.reply) throw new Error("empty");
      if (!b) b = bubble("a", r.reply);
      else if (r.replace || r.reply !== shown) b.querySelector(".rp-t").textContent = r.reply;   // server thay bản an toàn / chuẩn hoá
      hist.push({ r: "a", t: r.reply });
      if (r.filtered && r.note_vi && ui === "vi") b.appendChild(el("small", "rp-note", r.note_vi));
      Speech.speak(r.reply, lang);
      if (r.tip && userBubble) userBubble.appendChild(tipOf(r.tip));
      if (r.done || turns >= MAX) finish();
      else composer();
    } catch (e) {
      if (b) b.remove();   // bỏ phần chữ dở dang, cho thử lại lượt
      wait(false);
      if (!hist.length) return o.onFail();
      retry(userBubble);
    }
  }
  function retry(userBubble) {
    ctl.replaceChildren();
    ctl.appendChild(el("p", "ng-note", t("rp.aiFail")));
    const r = el("button", "ng-btn go", t("rp.retryTurn")),
      f = el("button", "ng-btn", t("rp.end"));
    r.type = f.type = "button";
    r.onclick = () => ai(userBubble);
    f.onclick = finish;
    ctl.append(r, f);
  }
  async function finish() {
    if (ended) return;
    ended = true;
    if (stopMic) stopMic();
    ctl.replaceChildren(el("p", "ng-hint", t("rp.typing")));
    const mine = hist.filter((x) => x.r === "b").length;
    let rep = null;
    if (mine) {
      try {
        rep = await post("report", { scenarioId: sit.id, lang, level, history: hist });
      } catch (e) {}
    }
    o.onDone(rep, { lines: mine, said: hist.filter((x) => x.r === "b").map((x) => x.t) });
  }
  function submit(text) {
    text = text.trim();
    if (!text || busy) return;
    turns++;
    hist.push({ r: "b", t: text });
    drawHead();
    ai(bubble("b", text));
  }
  function composer() {
    ctl.replaceChildren();
    const f = el("form", "ng-form"),
      inp = el("input", "ng-input"),
      mic = el("button", "ng-round mic"),
      send = el("button", "ng-round send");
    inp.type = "text";
    inp.lang = lang;
    tuneInput(inp, "chat", lang);
    inp.maxLength = 200;
    inp.placeholder = t("typeHere");
    inp.setAttribute("aria-label", t("typeHere"));
    mic.type = "button";
    mic.setAttribute("aria-label", t("mic"));
    mic.appendChild(icon("mic", 28));
    mic.disabled = !Speech.canListen();
    send.type = "submit";
    send.setAttribute("aria-label", t("send"));
    send.appendChild(el("span", "", "➤"));
    f.append(inp, mic, send);
    let comp = false;
    inp.addEventListener("compositionstart", () => (comp = true));
    inp.addEventListener("compositionend", () => (comp = false));
    f.onsubmit = (e) => {
      e.preventDefault();
      if (!comp) submit(inp.value);
    };
    mic.onclick = () => {
      if (stopMic) return stopMic();
      mic.classList.add("rec");
      stopMic = Speech.listen(lang, {
        onText: (x) => {
          stopMic = null;
          submit(x);
        },
        onEnd: () => {
          stopMic = null;
          mic.classList.remove("rec");
        },
        onError: (c) => (st.textContent = c === "denied" ? t("micDenied") : t("nospeech")),
      });
    };
    const st = el("p", "rp-st");
    st.setAttribute("role", "status");
    const row = el("div", "rp-row"),
      hint = el("button", "ng-link", t("rp.hint")),
      fin = el("button", "ng-link", t("rp.end")),
      hb = el("div", "rp-hintbox");
    hint.type = fin.type = "button";
    hb.hidden = true;
    hint.disabled = !bs.length;
    hint.onclick = () => {
      const b = bs[Math.min(hintI, bs.length - 1)];
      hb.replaceChildren(el("small", "", t("rp.hintTitle")), el("b", "", b[1]));
      hb.lastChild.lang = lang;
      if (ui === "vi" && b[2]) hb.appendChild(el("span", "", b[2]));
      hb.hidden = !hb.hidden;
      if (!hb.hidden) focusTo(hb, "nearest");
    };
    fin.hidden = turns < 2;
    fin.onclick = finish;
    row.append(hint, fin);
    ctl.append(f, st, row, hb);
    hintI = turns;
    if (!matchMedia("(pointer:coarse)").matches) setTimeout(() => inp.focus({ preventScroll: true }), 0);
  }
  drawHead();
  ai(null);
}
