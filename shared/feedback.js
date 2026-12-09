/* Hộp phản hồi: nút nổi tròn nhỏ (hover mở rộng ra chữ "Góp ý") → hộp thoại gửi POST /api/feedback (lưu DB + email cho admin). Ngôn ngữ theo <html lang>. Không chạy trong iframe. */
(function () {
  if (window.top !== window || document.getElementById("np-fb-btn")) return;
  var en = /^en/i.test(document.documentElement.lang || "");
  var T = en ? { btn: "Feedback", h: "Send us feedback", sub: "We read every message.", hi: "Hi! What would you like to tell us? Pick a topic below, then type your message 💜", kl: "What is it about?", kinds: [["idea", "💡", "Idea"], ["bug", "🐞", "Bug"], ["praise", "💜", "Praise"], ["other", "💬", "Other"]],
      ml: "Your message", ph: "Tell us what you think…", cl: "Contact (optional)", ct: "Email or Zalo so we can reply", send: "Send feedback", again: "Send another", sending: "Sending…", note: "Anonymous unless you leave contact details.", close: "Close",
      okh: "Thank you!", okp: "Thank you! We got your message and will read it soon 💜", short: "Please write at least 5 characters.", fail: "Could not send. Please try again later.", rate: "Too many messages, please try again later." }
    : { btn: "Góp ý", h: "Gửi góp ý cho tụi mình", sub: "Tụi mình đọc từng tin nhắn.", hi: "Chào bạn! Bạn muốn nhắn gì cho tụi mình? Chọn chủ đề bên dưới rồi gõ nội dung nhé 💜", kl: "Bạn muốn nói về", kinds: [["idea", "💡", "Ý tưởng"], ["bug", "🐞", "Báo lỗi"], ["praise", "💜", "Khen"], ["other", "💬", "Khác"]],
      ml: "Nội dung", ph: "Bạn muốn nhắn gì cho tụi mình?", cl: "Liên hệ (tuỳ chọn)", ct: "Email hoặc Zalo để tụi mình trả lời", send: "Gửi góp ý", again: "Gửi thêm góp ý", sending: "Đang gửi…", note: "Ẩn danh nếu bạn không để lại liên hệ.", close: "Đóng",
      okh: "Cảm ơn bạn!", okp: "Cảm ơn bạn! Tụi mình đã nhận được và sẽ đọc sớm nhất 💜", short: "Bạn viết ít nhất 5 ký tự nhé.", fail: "Chưa gửi được, bạn thử lại sau nhé.", rate: "Gửi hơi nhiều lần rồi, bạn thử lại sau nhé." };
  var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/shared/feedback.css"; document.head.appendChild(css);
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var btn = el("button", "np-fb-btn"); btn.id = "np-fb-btn"; btn.type = "button"; btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-label", T.btn);
  btn.appendChild(el("b", "", "💬")); btn.appendChild(el("span", "", T.btn));
  var ov = el("div", "np-fb-ov"), box = el("div", "np-fb-box"); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", T.h); ov.appendChild(box);
  var kind, ta, ct, hp, msg, go, cnt, log;
  var XI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.3 10.1 15 12 3.3 13.9z"/></svg>';
  function bubble(me, text) { var r = el("div", "np-fb-row" + (me ? " me" : "")); if (!me) r.appendChild(el("span", "np-fb-av", "🐙")); r.appendChild(el("div", "np-fb-b", text)); log.appendChild(r); if (log.children.length > 1) log.scrollTop = log.scrollHeight; }
  function header() {
    var x = el("button", "np-fb-x"); x.innerHTML = XI; x.type = "button"; x.setAttribute("aria-label", T.close); x.onclick = close;
    var head = el("div", "np-fb-head"), tt = el("div"); tt.append(el("h2", "", T.h), el("p", "", T.sub)); head.append(tt, x); return head;
  }
  function build() {
    box.textContent = ""; kind = "idea";
    log = el("div", "np-fb-log"); log.setAttribute("aria-live", "polite"); bubble(false, T.hi);
    var chips = el("div", "np-fb-chips"), kb = [];
    T.kinds.forEach(function (k) { var b = el("button", "", k[1] + " " + k[2]); b.type = "button"; b.setAttribute("aria-pressed", k[0] === kind); b.onclick = function () { kind = k[0]; kb.forEach(function (y) { y.setAttribute("aria-pressed", y === b); }); ta.focus(); }; kb.push(b); chips.appendChild(b); });
    ta = el("textarea"); ta.rows = 1; ta.placeholder = T.ph; ta.maxLength = 2000; ta.setAttribute("aria-label", T.ml);
    ta.oninput = function () { ta.style.height = "auto"; ta.style.height = Math.min(120, ta.scrollHeight) + "px"; };
    ta.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } };
    go = el("button", "np-fb-send"); go.type = "button"; go.setAttribute("aria-label", T.send); go.innerHTML = SEND; go.onclick = send;
    var pill = el("div", "np-fb-pill"); pill.append(ta, go);
    ct = el("input"); ct.type = "text"; ct.maxLength = 120; ct.placeholder = T.ct; ct.setAttribute("aria-label", T.cl); ct.autocomplete = "email";
    var pill2 = el("div", "np-fb-pill sm"); pill2.appendChild(ct);
    hp = el("input", "np-fb-hp"); hp.type = "text"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true");
    msg = el("div", "np-fb-msg"); msg.setAttribute("role", "status");
    var inn = el("div", "np-fb-in"); inn.append(msg, pill, pill2, hp, el("p", "np-fb-note", T.note));
    box.append(header(), log, chips, inn);
  }
  function done(text) {
    bubble(true, text); bubble(false, T.okp);
    box.querySelector(".np-fb-chips").remove(); box.querySelector(".np-fb-in").remove();
    var c = el("button", "np-fb-pillbtn", document.getElementById("np-fb-inline") ? T.again : T.close); c.type = "button"; c.onclick = close; var d = el("div", "np-fb-done"); d.appendChild(c); box.appendChild(d); c.focus();
  }
  function open() { if (!ta || !ta.isConnected) build(); ov.classList.add("on"); msg.textContent = ""; setTimeout(function () { ta.focus(); }, 60); }
  var close = function () { var sent = !ta || !ta.isConnected; ov.classList.remove("on"); if (sent) build(); btn.focus(); };
  function send() {
    var text = ta.value.trim();
    if (text.length < 5) { msg.textContent = T.short; ta.focus(); return; }
    go.disabled = true; msg.textContent = "";
    fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: kind, message: text, contact: ct.value, hp: hp.value, page: location.pathname, lang: en ? "en" : "vi" }) })
      .then(function (r) { if (r.status === 429) throw new Error("rate"); if (!r.ok) throw new Error("fail"); done(text); })
      .catch(function (e) { go.disabled = false; msg.textContent = e.message === "rate" ? T.rate : T.fail; });
  }
  var host = document.getElementById("np-fb-inline");   /* trang /gop-y/: hộp nằm sẵn trong trang, không có nút nổi / lớp phủ */
  btn.onclick = open;
  ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ov.classList.contains("on")) close(); });
  if (host) { box.classList.add("inline"); close = function () { build(); ta.focus(); }; build(); host.appendChild(box); return; }
  build(); document.body.append(btn, ov);
  /* độ rộng khi mở rộng = icon + chữ + đệm hai bên đều nhau (đo theo chữ thật, vi/en khác độ dài) */
  var fit = function () { var sp = btn.querySelector("span"), prev = sp.style.maxWidth; sp.style.maxWidth = "none"; var w = sp.scrollWidth; sp.style.maxWidth = prev; if (w) btn.style.setProperty("--fbw", (36 - 3 + w + 14) + "px"); };
  fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
