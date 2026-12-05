/* Hội thoại với AI nhập vai. opts: { lang, level, sit, t, ui, onDone(report|null, stats), onFail(err), notice } */
import { el } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { focusTo } from "../focus-to.js";
import { tuneInput } from "../kbd-attrs.js";
import { post, postStream } from "./rp-api.js";
import { createVoice, canCall, splitSentences } from "./rp-voice.js";
import { buildCall } from "./rp-call.js";
import { createSound } from "./rp-sndui.js";
import { isMuted, unlockAudio } from "./rp-sound.js";
import { startGate, gatePassed } from "./rp-gate.js";
import { tapped } from "./rp-welcome.js";
import { lockView } from "./rp-lock.js";
import { ack } from "./rp-react.js";
import { createIdle } from "./rp-idle.js";
import { openMemory } from "./rp-memui.js";
import { planChip, openPlan } from "./rp-plan.js";
import { stars } from "./rp-stars.js";
import { expectLang, sttChip } from "./rp-stt-lang.js";
const MAX = 8;
export function chat(root, o) {
  const { lang, level, sit, t, ui } = o,
    api = o.api || { post, postStream },   // o.api: chế độ cơ bản (rp-local.js) chạy kịch bản kho ngay trong màn gọi

    hist = [];
  let cMic = null,   // nút micro trong khung gõ chữ (dựng lại mỗi lượt)
    turns = 0,
    busy = false,
    hintI = 0,
    stEl = null,
    ended = false;
  const bs = (sit.d || []).filter((x) => x[0] === "B");
  /* hạn mức phút/ngày: cộng 5 giây một lần khi màn gọi đang hiện; hết giờ thì báo, đợi linh vật nói xong rồi kết thúc (ra báo cáo) */
  const lim = o.limit,
    planLim = o.plan || o.limit;   // o.plan: chế độ cơ bản chỉ hiện chip + tờ gói, không đếm giờ
  let upT = 0;
  const chip = planLim ? planChip({ t, lim: planLim, onOpen: () => openPlan({ t, ui, lim: planLim }) }) : null;   // chip gói AI ở thanh đầu (đồng hồ + số phút còn)
  const tick = lim && setInterval(() => {
    if (ended || document.hidden) return;
    if (chip) chip.update();
    if (lim.add(5) > 0 || upT) return;
    say("rp.timeUp");
    if (chip) chip.update();
    openPlan({ t, ui, lim, auto: true });   // hết giờ: tờ gói tự mở đúng lúc người học cần
    upT = setInterval(() => !ended && !busy && !sp.busy && (clearInterval(upT), finish()), 700);
  }, 5000);
  const stopTick = () => (clearInterval(tick), clearInterval(upT));
  const unlock = lockView();   // không cuộn / không zoom trong màn gọi
  const hasMic = canCall(),
    ui2 = buildCall(ui, hasMic, lang),
    log = el("div", "rp-log"),
    ctl = el("div", "rp-ctl"),
    head = el("div", "rp-head"),
    box = el("div", "rp-box rp-call"),
    slot = ui2.slot;
  box.dataset.sc = /^[a-z0-9-]{1,32}$/.test(sit.sc || sit.id) ? sit.sc || sit.id : "buddy";   // bảng gradient nền theo bối cảnh (rp-call-skin.css)
  log.setAttribute("aria-live", "polite");
  ui2.host.append(log);
  box.append(head, ui2.stage, ui2.card, stars());   // stars(): sao lấp lánh rơi làm nền (position:fixed, không chiếm ô lưới)
  ui2.host.append(ctl);   // ô gõ luôn trong ngăn kéo "Hội thoại": dock luôn 3 cột một hàng (kể cả không có nhận dạng giọng)
  const scId = /^[a-z0-9-]{1,32}$/.test(sit.sc || sit.id) ? sit.sc || sit.id : "buddy",
    empty = el("div", "rp-empty");
  ui2.sheet.style.setProperty("--av", "url(/ngoaingu/assets/rp/" + scId + ".svg)");   // avatar linh vật trong bong bóng AI
  ui2.sheetSub.textContent = ui === "vi" ? sit.t : sit.te;
  empty.append(el("i", "rp-empty-av"), el("span", "", t("rp.chatEmpty")));
  log.appendChild(empty);
  box.append(ui2.scrim, ui2.sheet);
  root.replaceChildren(box);
  /* linh vật (rp-mascot.js nạp riêng): chưa nạp thì bỏ qua. think = chờ AI, speak = đang đọc, listen = micro mở, idle = còn lại */
  let cur = "idle";
  const mas = (s) => {
    cur = busy && s === "idle" ? "think" : s;
    window.RpMascot?.set?.(cur);
    ui2.state(cur, voice.inCall);
  };
  try {
    window.RpMascot?.mount?.(slot, sit.sc || sit.id);
  } catch (e) {}
  const say = (k, raw) => {
    const txt = k ? t(k) + (raw ? " (" + raw + ")" : "") : "";   // raw: mã lỗi gốc của trình duyệt, giúp chẩn đoán
    if (stEl) stEl.textContent = txt;
    ui2.note(txt);
  };
  let sttOverride = "";   // người học ép EN/VI bằng nút trên thẻ micro (chỉ trong phiên)
  const lastAi = () => (hist.filter((x) => x.r === "a").pop() || {}).t || "";
  const recLang = () => expectLang({ ui, level, last: lastAi(), override: sttOverride });   // ngôn ngữ nhận dạng giọng nói: theo câu cuối của AI (chế độ song ngữ)
  const voice = createVoice({
    lang,
    recLang,
    canOpen: () => !busy && !ended && !!ctl.querySelector(".ng-form"),
    onSubmit: (x) => submit(x),
    onReview: (x) => {   // nghe chưa chắc: đưa vào ô gõ cho người học sửa rồi tự bấm Gửi
      const i = ctl.querySelector(".ng-input");
      if (i) (i.value = x), ui2.open(true);
      say("rp.checkText");
      mas("idle");
    },
    onNotice: (k, raw) => say(k, raw),   // lý do micro không dùng được hiện ngay trên màn chính (không tự mở ngăn hội thoại: người học đang muốn NÓI)
    muted: isMuted,
    onBlocked: () => snd.show(),   // trình duyệt chặn tự phát tiếng: popup nhỏ, không chặn màn
    sub: ui2.sub,
    onInterim: (x, fl) => ui2.me(x, fl, true),
    onMascot: mas,
    onCall: (on) => {
      ui2.mic.classList.toggle("rec", on);
      ui2.mic.setAttribute("aria-pressed", String(on));
      if (cMic) (cMic.classList.toggle("rec", on), cMic.setAttribute("aria-pressed", String(on)));
      if (!on) ui2.me("");
      ui2.state(cur, on);
      if (stEl && (on || stEl.textContent === t("rp.callOn"))) stEl.textContent = on ? t("rp.callOn") : "";   // thoát gọi do lỗi: giữ thông báo lỗi
      if (on) ui2.note("");
    },
  });
  const sp = voice.speaker,
    snd = createSound(t, sp, box, o.onPick, ui2.stage, [
      ...(lim ? [{ info: true, label: t("rp.timeLeft", { n: Math.ceil(lim.remaining() / 60) }) }] : []),
      ...(planLim ? [{ ic: "g-speed", label: t("rp.upgrade"), fn: () => openPlan({ t, ui, lim: planLim }) }] : []),
      { ic: "g-bulb", label: t("rp.mem"), fn: () => openMemory({ t }) },
      { ic: "g-chat", label: ui2.x.list, fn: () => ui2.open(ui2.sheet.hidden) },
      { ic: "g-stop", label: ui2.x.end, cls: "end", fn: () => ui2.end() },
    ]);
  /* chạm BẤT KỲ ĐÂU lần đầu: mở khoá âm thanh, đọc lại câu AI đang chờ nếu giọng đã bị chặn */
  let opened = false;
  box.addEventListener(
    "click",
    (e) => {
      if (opened || e.target.closest("[data-nounlock]")) return;
      opened = true;
      unlockAudio();
      const was = voice.unlock();
      snd.hide();
      const last = hist.filter((x) => x.r === "a").pop();
      if (was && last && !isMuted()) setTimeout(() => !ended && sp.say(last.t), 120);
    },
    true,
  );
  const mood = (m) => window.RpMascot?.setMood?.(m);   // cảm xúc AI → nét mặt/dáng linh vật (rp-mood.css)
  let reacted = false;   // đã nói tiếng đệm tức thì ở lượt này (báo server để AI không mở đầu bằng tiếng đệm nữa)
  const idle = createIdle({   // im > 9 s: linh vật nhẹ nhàng hỏi một câu có sẵn (tối đa 2 lần)
    say: (line) => (mood("curious"), sp.say(line)),
    active: () => !busy && !ended && !sp.busy && !voice.inCall && !document.hidden && !ctl.querySelector(".ng-input")?.value,
  });
  const tapMic = () => (hasMic ? voice.tap() : (say("noMic"), ui2.open(true)));   // bấm micro hoặc thẻ: đang nói -> gửi cho linh vật; không có micro: mở ô gõ
  ui2.mic.onclick = (e) => (e.stopPropagation(), tapMic());
  ui2.card.onclick = tapMic;
  const sttBtn = ui === "vi" && hasMic ? sttChip({ label: t("rp.sttLang"), get: recLang, set: (l) => (sttOverride = l) }) : null;   // nút EN/VI: ép ngôn ngữ nhận dạng giọng nói
  if (sttBtn) ui2.card.appendChild(sttBtn);
  ui2.end = () => (turns ? finish() : (voice.destroy(), (ended = true), o.onBack && o.onBack()));
  function drawHead() {
    const back = el("button", "rp-back", "←");
    back.type = "button";
    back.setAttribute("aria-label", t("rp.leave"));
    back.onclick = () => {
      voice.destroy();
      ended = true;
      o.onBack && o.onBack();
    };
    head.replaceChildren(
      back,
      el("b", "", ui === "vi" ? sit.t : sit.te),
      ...(chip ? [chip] : []),
      snd.btn,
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
      h.onclick = () => (voice.pause(), sp.say(m.textContent));
      b.appendChild(h);
    }
    log.querySelector(".rp-empty")?.remove();
    log.appendChild(b);
    focusTo(b, "nearest");
    return b;
  }
  const tipOf = (tip) => {
    const d = el("div", "rp-tip");
    const sm = el("small");
    sm.append(icon("g-bulb", 16), t("rp.tip"));
    d.append(sm, el("b", "", tip.better));
    d.querySelector("b").lang = lang;
    if (tip.why) d.appendChild(el("span", "", tip.why));
    return d;
  };
  function wait(on) {
    busy = on;
    let w = log.querySelector(".rp-wait");
    if (on && !w) {
      log.querySelector(".rp-empty")?.remove();
      w = el("div", "rp-b a rp-wait", t("rp.typing"));
      log.appendChild(w);
      focusTo(w, "nearest");
    } else if (!on && w) w.remove();
    ctl.querySelectorAll("input,button").forEach((x) => (x.disabled = on));
    mas(on ? "think" : "idle");
  }
  async function ai(userBubble) {
    wait(true);
    sp.open();
    let b = null,
      shown = "";
    ui2.sub.clear();
    try {
      const last = hist[hist.length - 1],
        mine = last && last.r === "b";
      const r = await api.postStream("turn", { scenarioId: sit.id, lang, level, ui, history: mine ? hist.slice(0, -1) : hist, userText: mine ? last.t : undefined, turn: turns, ...(reacted ? { reacted: true } : {}), ...(o.switched ? { switched: true } : {}) }, (d) => {
        if (ended) return;   // đã đổi tình huống / thoát giữa chừng
        if (!b) {   // chữ đầu tiên: bỏ "đang gõ", mở bong bóng; ô nhập vẫn khoá tới khi xong
          log.querySelector(".rp-wait")?.remove();
          b = bubble("a", "");
        }
        shown += d;
        ui2.sub.appendText(d, { lang, first: (x) => splitSentences(x, true).sents[0] || x });   // giọng chậm: hiện trước đúng câu đầu sẽ đọc
        sp.feed(d);
        b.querySelector(".rp-t").textContent = shown;
        focusTo(b, "nearest");
      });
      wait(false);
      if (ended) return;
      if (!r || !r.reply) throw new Error("empty");
      ui2.sub.setText(r.reply, { replace: r.replace || !r.reply.startsWith(shown) });
      if (!b) b = bubble("a", r.reply);
      else if (r.replace || r.reply !== shown) b.querySelector(".rp-t").textContent = r.reply;   // server thay bản an toàn / chuẩn hoá
      hist.push({ r: "a", t: r.reply });
      mood(r.mood);
      if (sttBtn) sttBtn.paint();   // câu cuối của AI đổi → ngôn ngữ nhận dạng dự kiến đổi
      if (r.filtered && r.note_vi && ui === "vi") b.appendChild(el("small", "rp-note", r.note_vi));
      sp.finish(r.reply, r.replace);   // bản an toàn thay thế (hoặc khác phần đã đọc): dừng giọng đang đọc, đọc bản mới
      if (r.tip && userBubble) userBubble.appendChild(tipOf(r.tip));
      if (r.switch && o.onSwitch) {   // AI quyết định đổi vai/bối cảnh: đợi đọc xong rồi chuyển trong cùng màn gọi
        const go = () => (ended ? 0 : sp.busy ? setTimeout(go, 400) : o.onSwitch(r.switch));
        setTimeout(go, 700);
        return;
      }
      if (r.done || turns >= MAX) finish();
      else (composer(), voice.resume(), idle.arm());
    } catch (e) {
      if (b) b.remove();   // bỏ phần chữ dở dang, cho thử lại lượt
      sp.stop();
      wait(false);
      if (e && e.code === "time_limit") (say("rp.noAiMinutes"), planLim && openPlan({ t, ui, lim: planLim, auto: true }));   // server báo hết lượt trong ngày: nói rõ + mở tờ gói
      if (!hist.length) return voice.destroy(), o.onFail(e);
      retry(userBubble);
    }
  }
  function retry(userBubble) {
    ctl.replaceChildren();
    ui2.open(true);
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
    voice.exit();
    ctl.replaceChildren(el("p", "ng-hint", t("rp.typing")));
    const mine = hist.filter((x) => x.r === "b").length;
    let rep = null;
    if (mine) {
      try {
        rep = await api.post("report", { scenarioId: sit.id, lang, level, ui, history: hist });
      } catch (e) {}
    }
    voice.destroy();
    stopTick();
    unlock();
    o.onDone(rep, { lines: mine, said: hist.filter((x) => x.r === "b").map((x) => x.t) });
  }
  function submit(text) {
    text = text.trim();
    if (!text || busy) return;
    sp.stop();
    voice.pause();
    idle.cancel();
    window.RpMascot?.nod?.();   // gật đầu ngay + tiếng đệm ngắn trước khi AI trả lời (cảm giác trả lời liền)
    mood("neutral");
    reacted = ack(text, { muted: isMuted() });
    turns++;
    hist.push({ r: "b", t: text });
    ui2.me(text, text.length, false);
    ui2.note("");
    ui2.turn();   // sang lượt: hiệu ứng thay cho viên "Lượt x/8" (số lượt vẫn đếm để kết thúc ở lượt 8)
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
    mic.appendChild(icon("g-mic", 22));
    mic.hidden = !hasMic;   // micro NGAY trong khung trò chuyện (cạnh nút gửi); bấm → đóng ngăn kéo và vào chế độ gọi (hands-free) để thấy linh vật + chữ đang nói
    mic.onclick = () => (ui2.open(false), tapMic());
    cMic = mic;
    mic.setAttribute("aria-pressed", String(voice.inCall));
    mic.title = t("rp.call");
    mic.classList.toggle("rec", voice.inCall);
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
    inp.addEventListener("input", () => (voice.userActive(), idle.cancel()));
    const st = el("p", "rp-st");
    st.setAttribute("role", "status");
    stEl = st;
    if (voice.inCall) st.textContent = t("rp.callOn");
    const row = el("div", "rp-row"),
      hint = el("button", "rp-pill", t("rp.hint")),
      fin = el("button", "rp-pill end", t("rp.end")),
      hb = el("div", "rp-hintbox");
    hint.type = fin.type = "button";
    hint.prepend(icon("g-bulb", 20));
    fin.prepend(icon("g-stop", 18));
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
    if (!matchMedia("(pointer:coarse)").matches && (!hasMic || !ui2.sheet.hidden)) setTimeout(() => inp.focus({ preventScroll: true }), 0);
  }
  drawHead();
  if (o.notice) ui2.note(o.notice);   // vì sao đang ở chế độ cơ bản (hết phút AI / quá tải…)
  /* cuộc gọi đầu của lượt vào trang: chưa bấm gì thì hiện cổng bắt đầu (linh vật chưa nói); đổi tình huống giữa cuộc gọi (o.switched) hoặc vừa bấm nút chơi ở màn chào thì vào luôn */
  if (tapped || o.switched || gatePassed()) ai(null);
  else startGate(box, t, () => (unlockAudio(), voice.unlock(), snd.hide(), (opened = true), ai(null)));
  return { stop: () => ((ended = true), idle.cancel(), stopTick(), voice.destroy(), unlock()) };
}
