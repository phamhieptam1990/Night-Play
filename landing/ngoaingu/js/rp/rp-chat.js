/* Hội thoại với AI nhập vai. opts: { lang, level, sit, t, ui, onDone(report|null, stats), onFail(err), notice } */
import { el } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { createPaint } from "./rp-paint.js"; import { stop as ttsStop } from "./rp-tts-play.js";
import { tipOf } from "./rp-tipbox.js";
import { focusTo } from "../focus-to.js";
import { tuneInput } from "../kbd-attrs.js";
import { post, postStream, postLite } from "./rp-api.js";
import { createVoice, canCall, splitSentences } from "./rp-voice.js";
import { buildCall } from "./rp-call.js";
import { createTick } from "./rp-tick.js";
import { createSound } from "./rp-sndui.js";
import { isMuted, unlockAudio } from "./rp-sound.js";
import { startGate, gatePassed } from "./rp-gate.js";
import { tapped } from "./rp-welcome.js";
import { lockView } from "./rp-lock.js";
import { ack, filler, waitMood, TONES } from "./rp-react.js";
import { strip, createStripper } from "./rp-tags.js";
import { createIdle, NUDGES, NUDGES_VI } from "./rp-idle.js";
import { openMemory } from "./rp-memui.js";
import { backButton } from "./rp-backbtn.js";
import { createUnsent } from "./rp-unsent.js";
import { settingsRows } from "./rp-menu-rows.js";
import { row as langRow } from "./rp-langrow.js";
import { planLine, openPlan, loginThen } from "./rp-plan.js";
import { stars } from "./rp-stars.js";
import { expectLang, sttChip } from "./rp-stt-lang.js";
import * as Speech from "../learn/speech.js";
import { setHint } from "../stt/cloud.js";
import { PERSONAS } from "./rp-persona.js"; import { more } from "./rp-more.js"; import { chatBtn, stopBtn } from "./rp-card-chat.js"; import * as Vi from "./rp-vi-sub.js";
const MAX = 60;   // trần chống spam; giới hạn thật là phút (o.limit)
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
  const tline = planLim ? planLine({ t, lim: planLim, onOpen: () => openPlan({ t, ui, lim: planLim }) }) : null;   // dòng nhỏ dưới tên linh vật: số phút AI còn (bấm mở tờ gói)
  const tick = lim && createTick({
    lim, stopped: () => ended, onTick: () => tline && tline.update(),   // đồng hồ dừng khi mở menu/popup/ngăn Hội thoại (rp-tick.js)
    onUp() {
      say("rp.timeUp");
      if (tline) tline.update();
      openPlan({ t, ui, lim, auto: true });   // hết giờ: tờ gói tự mở đúng lúc người học cần
      upT = setInterval(() => !ended && !busy && !sp.busy && (clearInterval(upT), finish()), 700);
    },
  });
  const stopTick = () => (tick && tick.stop(), clearInterval(upT));
  const unlock = lockView();   // không cuộn / không zoom trong màn gọi
  const hasMic = canCall(),
    ui2 = buildCall(ui, hasMic, lang),
    log = el("div", "rp-log"),
    ctl = el("div", "rp-ctl"),
    head = el("div", "rp-head"),
    box = el("div", "rp-box rp-call"),
    slot = ui2.slot;
  box.dataset.sc = /^[a-z0-9-]{1,32}$/.test(sit.sc || sit.id) ? sit.sc || sit.id : "buddy";   // bảng gradient nền theo bối cảnh (rp-call-skin.css)
  const personaName = (PERSONAS.find((p) => p[0] === box.dataset.sc) || PERSONAS[0])[3];   // tên hiện dưới chân linh vật; gửi server để AI xưng ĐÚNG tên này
  log.setAttribute("aria-live", "polite");
  ui2.host.append(log);
  box.append(head, ui2.stage, ui2.card, stars());   // stars(): sao lấp lánh rơi làm nền (position:fixed, không chiếm ô lưới)
  if (hasMic) ui2.host.append(ctl);   // có mic: ô gõ nằm trong ngăn kéo "Hội thoại"
  else (box.classList.add("no-mic"), box.append(ctl));   // không có mic: ô gõ + nút gửi ra ngoài màn cho tiện (thẻ micro ẩn, CSS .no-mic)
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
  let tSend = 0, voiceMood = "", sending = false, waited = false, stallT = 0;   // sending: đã bấm gửi (chờ chép chữ); waited: đã nói câu đệm lúc bấm gửi → khỏi nói tiếng đệm lần nữa ở submit; stallT: hẹn giờ câu "chờ lâu"
  let lastHeard = "";   // chữ nhận dạng gần nhất (để hiện lại nếu gửi không thành)
  const un = createUnsent({ card: ui2.card, me: ui2.me, say: (k) => say(k), release: () => ((sending = false), (waited = false)), settle: () => mas("idle"),
    setInput: (x) => { const i = ctl.querySelector(".ng-input"); if (i && x) i.value = x; } });   // gửi không thành → thẻ hiện lại + chữ + dòng báo (rp-unsent.js)
  const mas = (s) => {
    if (s === "listen") (sending = false), un.clear();
    cur = s === "idle" ? (sp.busy ? "speak" : busy || sending ? "think" : "idle") : s;   // "nghỉ" mà giọng còn đang đọc/còn câu chờ (luồng chữ xong trước giọng) = vẫn "speak" → thẻ mic KHÔNG hiện giữa chừng rồi ẩn lại; sending: vừa bấm gửi, đang chép chữ
    window.RpMascot?.set?.(cur);
    ui2.state(cur, voice.inCall);
  };
  try {
    window.RpMascot?.mount?.(slot, sit.sc || sit.id);
    /* tên bạn Mực Tí (theo tính cách đang dùng = bảng màu box.dataset.sc) dưới chân linh vật; bối cảnh không có trong danh sách → Bubi */
    if (slot.parentElement && !slot.parentElement.querySelector(".rp-name")) slot.parentElement.appendChild(el("span", "rp-name", personaName));
  } catch (e) {}
  const say = (k, raw) => {
    const txt = k ? t(k) + (raw ? " (" + raw + ")" : "") : "", sh = k === "noMic" ? t("noMicShort") : "";   // raw: mã lỗi gốc của trình duyệt; noMic: gọn, bấm mới xổ đủ
    more(stEl, sh || txt, sh && txt);
    ui2.note(sh || txt, sh && txt);
  };
  let sttOverride = "";   // người học ép EN/VI bằng nút trên thẻ micro (chỉ trong phiên)
  const lastAi = () => (hist.filter((x) => x.r === "a").pop() || {}).t || "";
  setHint(() => lastAi().replace(/\{\/?(vi|en|ja|ko)\}/g, "").replace(/\s+/g, " ").trim());   // Whisper: câu cuối của AI làm ngữ cảnh nhận dạng
  const recLang = () => expectLang({ ui, level, last: lastAi(), override: sttOverride, target: lang });   // ngôn ngữ nhận dạng giọng nói: theo câu cuối của AI (chế độ song ngữ)
  const voice = createVoice({
    lang,
    recLang, tone: () => TONES[voiceMood] || {},   // giọng biểu cảm theo mood của lượt trả lời đang đọc
    canOpen: () => !busy && !ended && !!ctl.querySelector(".ng-form"),
    onSubmit: (x) => submit(x, true),   // true: lời nói qua micro → AI sửa lỗi nghe nhầm (heard_fix) rồi ghi lại vào hộp thoại
    onReview: (x) => (un.fail(x), say("rp.checkText")),   // nghe chưa chắc: hiện chữ trên thẻ + đưa vào ô gõ; bấm micro để gửi, hoặc sửa trong Hội thoại
    onNotice: (k, raw) => (sending && un.fail(lastHeard), say(k, raw)),   // lỗi mic lúc đang gửi: hiện lại thẻ trước, rồi nêu lý do   // lý do micro không dùng được hiện ngay trên màn chính (không tự mở ngăn hội thoại: người học đang muốn NÓI)
    muted: isMuted,
    onBlocked: () => snd.show(),   // trình duyệt chặn tự phát tiếng: popup nhỏ, không chặn màn
    sub: ui2.sub,
    onInterim: (x, fl) => ((lastHeard = x), ui2.me(x, fl, true)),   // chữ HIỆN DẦN lúc người học nói (thẻ người học); bấm mic để gửi thì dừng stream
    onMascot: mas,
    onIdle: () => !ended && !busy && idle.arm(),   // đếm 9 s im lặng chỉ SAU KHI AI đọc xong (trước đây đếm từ lúc nhận xong chữ nên câu mở đầu dài bị nhắc chen vào lúc mic vừa hiện)
    onSend: () => {   // người học bấm micro để gửi: mờ micro ngay (gỡ khi nghe lượt mới, rp-call.js state), linh vật biểu cảm + nói một câu đệm ngẫu nhiên trong lúc chép chữ / AI nghĩ
      ui2.card.classList.add("sent"), ui2.sub.clear();   // ẨN NGAY thẻ mic + lời AI cũ (phụ đề): màn chỉ còn linh vật đang nghĩ + câu đệm
      un.arm(() => sending && !busy, () => lastHeard);   // 5 s mà chưa gửi đi được → hiện lại thẻ + chữ
      tSend = performance.now();   // đo độ trễ bấm gửi → AI bắt đầu trả lời (mục tiêu < 2 s), in ở console
      sending = true;
      waited = filler("wait", { muted: isMuted(), vi: viBeg && Math.random() < 0.5 });
      mood(waitMood());
      mas("think");
    },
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
      ...(planLim ? [{ ic: "g-speed", label: t("rp.upgrade"), fn: () => openPlan({ t, ui, lim: planLim }) }] : []),
      ...(o.onLang ? [{ node: langRow(t, lang, o.onLang) }] : []),   // đổi ngôn ngữ đang luyện (EN/JA/KO)
      ...settingsRows(t, lang, () => openPlan({ t, ui, lim: planLim }), ui),   // cỡ chữ, giọng nói, tự gửi khi dừng nói (lưu trên máy)
      { ic: "g-bulb", label: t("rp.mem"), fn: () => openMemory({ t, sc: box.dataset.sc }) },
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
  const viBeg = ui === "vi" && (level === "A1" || level === "A2"); Vi.begin({ ui, level, lang, remote: api.local ? null : (l, ss) => postLite("translate", { lang: l, sentences: ss }).then((r) => r && r.t) });   // người mới + giao diện Việt: câu đệm/nhắc có cả tiếng Việt
  const idle = createIdle({ lines: viBeg ? [...NUDGES_VI, ...NUDGES] : NUDGES,   // im > 9 s: linh vật nhẹ nhàng hỏi một câu có sẵn (tối đa 2 lần)
    say: (line) => (mood("curious"), sp.say(line)),
    active: () => !busy && !ended && !sp.busy && !voice.inCall && !document.hidden && !ctl.querySelector(".ng-input")?.value,
  });
  const tapMic = () => (unlockAudio(), un.text ? submit(un.take(), true) : hasMic ? voice.tap() : (say("noMic"), ctl.querySelector(".ng-input")?.focus()));   // bấm micro hoặc thẻ: đang nói -> gửi cho linh vật; không có micro: mở ô gõ
  ui2.mic.onclick = (e) => (e.stopPropagation(), tapMic()), (ui2.card.onclick = tapMic);
  const sttBtn = ui === "vi" && hasMic && Speech.hasNative() ?    sttChip({ label: t("rp.sttLang"), get: recLang, set: (l) => (sttOverride = l),
    cloud: Speech.cloudOn, onFallback: (why) => say("rp.sttFallback", why) }) : null;   // Groq: ẩn EN/VI; bị chuyển sang Web Speech: báo rõ lý do   // nút EN/VI: ép ngôn ngữ nhận dạng giọng nói
  if (sttBtn) ui2.card.appendChild(sttBtn);
  ui2.card.append(...(hasMic ? [chatBtn(ui2.x.list, () => ui2.open(true))] : []), stopBtn(ui2.x.end, () => ui2.end()));   // Hội thoại (trái) + Dừng (dưới phải)
  ui2.end = () => (turns ? finish() : (voice.destroy(), (ended = true), o.onBack && o.onBack()));
  function drawHead() {
    /* thanh đầu: [← quay lại] [tên linh vật + số phút AI còn] [⋯ menu]. ← = "Kết thúc" (có lượt nói thì ra báo cáo). */
    const back = backButton(t("rp.backAria"), () => ui2.end());
    const ttl = el("div", "rp-ttl");
    ttl.append(el("b", "", personaName), ...(tline ? [tline] : []));
    head.replaceChildren(back, ttl, snd.btn);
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
      h.onclick = () => (voice.pause(), sp.say(b.dataset.raw || m.textContent));   // dataset.raw: bản còn thẻ ngôn ngữ để đọc lại đúng giọng
      b.appendChild(h);
    }
    log.querySelector(".rp-empty")?.remove();
    log.appendChild(b);
    focusTo(b, "nearest");
    return b;
  }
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
    clearTimeout(stallT);
    stallT = setTimeout(() => {   // chờ AI > 5 s mà chưa có chữ nào: linh vật nói thêm một câu + đổi biểu cảm (khác câu trước)
      if (!ended && busy) (filler("stall", { muted: isMuted(), vi: viBeg && Math.random() < 0.5 }), mood(waitMood()));
    }, 5000);
    sp.open();
    voiceMood = "";
    const strp = createStripper();   // thẻ ngôn ngữ {vi}…{/vi} chỉ để chọn giọng: chữ hiển thị luôn bỏ thẻ
    let b = null,
      shown = "";
    const paint = createPaint((x) => b && ((b.querySelector(".rp-t").textContent = x), focusTo(b, "nearest")));   // gom vẽ bong bóng + cuộn theo khung hình (giọng + phụ đề vẫn nhận chữ ngay)
    ui2.sub.clear();
    try {
      const last = hist[hist.length - 1],
        mine = last && last.r === "b";
      const r = await api.postStream("turn", { scenarioId: sit.id, lang, level, ui, persona: personaName, history: mine ? hist.slice(0, -1) : hist, userText: mine ? last.t : undefined, turn: turns, ...(mine && last.v ? { voice: true } : {}), ...(reacted ? { reacted: true } : {}), ...(o.switched ? { switched: true } : {}) }, (d) => {
        if (ended) return;   // đã đổi tình huống / thoát giữa chừng
        clearTimeout(stallT);
      if (!b) {   // chữ đầu tiên: bỏ "đang gõ", mở bong bóng; ô nhập vẫn khoá tới khi xong
          log.querySelector(".rp-wait")?.remove();
          b = bubble("a", "");
        }
        if (tSend && !shown) console.log("[chat] bấm gửi → AI bắt đầu trả lời: " + Math.round(performance.now() - tSend) + " ms"), (tSend = 0);
        const clean = strp.push(d);
        shown += clean;
        ui2.sub.appendText(clean, { lang, first: (x) => splitSentences(x, true).sents[0] || x });   // giọng chậm: hiện trước đúng câu đầu sẽ đọc
        sp.feed(d);
        paint.set(shown);
      }, (m) => ((voiceMood = m), mood(m)));   // mood tới trước câu chữ: nét mặt + giọng biểu cảm ngay từ chữ đầu
      paint.flush();
      wait(false);
      if (ended) return;
      if (!r || !r.reply) throw new Error("empty");
      const plain = strip(r.reply);   // bản hiển thị / lưu lịch sử: bỏ thẻ ngôn ngữ
      if (b) b.dataset.raw = r.reply;
      ui2.sub.setText(plain, { replace: r.replace || !plain.startsWith(shown) });
      if (!b) (b = bubble("a", plain)), (b.dataset.raw = r.reply);
      else if (r.replace || plain !== shown) b.querySelector(".rp-t").textContent = plain;   // server thay bản an toàn / chuẩn hoá
      if (r.heard && mine) {   // AI đã sửa lỗi nghe nhầm: ghi bản đúng vào hộp thoại + lịch sử + thẻ của người học
        last.t = r.heard;
        const m = userBubble && userBubble.querySelector(".rp-t");
        if (m) m.textContent = r.heard;
        ui2.me(r.heard, r.heard.length, false);
      }
      hist.push({ r: "a", t: plain }); if (!r.filtered) Vi.bubble(b, plain, r.reply);   // bản dịch Việt dưới câu (tới sau)
      mood(r.mood);
      if (sttBtn) sttBtn.paint();   // câu cuối của AI đổi → ngôn ngữ nhận dạng dự kiến đổi
      if (r.filtered && r.note_vi && ui === "vi") b.appendChild(el("small", "rp-note", r.note_vi));
      sp.finish(r.reply, r.replace);   // bản an toàn thay thế (hoặc khác phần đã đọc): dừng giọng đang đọc, đọc bản mới
      if (r.tip && userBubble) userBubble.appendChild(tipOf(t, lang, r.tip));
      if (r.switch && o.onSwitch) {   // AI quyết định đổi vai/bối cảnh: đợi đọc xong rồi chuyển trong cùng màn gọi
        const go = () => (ended ? 0 : sp.busy ? setTimeout(go, 400) : o.onSwitch(r.switch));
        setTimeout(go, 700);
        return;
      }
      if (r.done || turns >= MAX) finish();
      else (composer(), voice.resume());
    } catch (e) {
      clearTimeout(stallT);
      paint.drop();
      if (b) b.remove();   // bỏ phần chữ dở dang, cho thử lại lượt
      sp.stop();
      wait(false);
      if (e && e.code === "time_limit") (say("rp.noAiMinutes"), planLim && openPlan({ t, ui, lim: planLim, auto: true }));   // server báo hết lượt trong ngày: nói rõ + mở tờ gói
      if (e && e.code === "blocked") return say("rp.noAiBlocked");   // admin chặn tài khoản: nói rõ, không thử lại
      if (e && e.code === "login") return loginThen({ t, ui, run: () => ai(userBubble), later: () => retry(userBubble, "rp.loginNeed") });   // hết 3 lượt thử: đăng nhập rồi gửi lại ĐÚNG lượt vừa nói
      if (!hist.length) return voice.destroy(), o.onFail(e);
      retry(userBubble);
    }
  }
  function retry(userBubble, key) {
    ctl.replaceChildren();
    ui2.open(true);
    ctl.appendChild(el("p", "ng-note", t(key || "rp.aiFail")));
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
    ttsStop(true);   // kết thúc cuộc gọi: cắt cả câu đệm đang phát
    stopTick();
    unlock();
    o.onDone(rep, { lines: mine, said: hist.filter((x) => x.r === "b").map((x) => x.t) });
  }
  function submit(text, viaVoice) {   // viaVoice (không đặt tên "voice": sẽ che đối tượng voice của khung chat)
    text = text.trim();
    if (!text) return;
    if (busy) return un.fail(text);   // AI còn đang trả lời: không bỏ rơi câu nói, hiện lại để gửi sau
    un.clear();
    if (sp.busy) sp.stop();   // chỉ dừng khi AI còn đang đọc: không có thì KHÔNG gọi (stop cắt cả câu đệm vừa phát lúc bấm gửi)
    voice.pause();
    idle.cancel();
    window.RpMascot?.nod?.();   // gật đầu ngay + tiếng đệm ngắn trước khi AI trả lời (cảm giác trả lời liền)
    mood("neutral");
    sending = false;
    reacted = waited || ack(text, { muted: isMuted() });   // đã nói câu đệm lúc bấm gửi thì không nói thêm tiếng đệm
    waited = false;
    turns++;
    hist.push({ r: "b", t: text, ...(viaVoice ? { v: 1 } : {}) });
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
  return { stop: () => ((ended = true), idle.cancel(), stopTick(), voice.destroy(), ttsStop(true), unlock()) };
}
