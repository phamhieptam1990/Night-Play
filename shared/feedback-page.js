/* Trang góp ý riêng (/gop-y/, /en/feedback/): form đầy đủ gửi POST /api/feedback (cùng máy chủ với nút nổi shared/feedback.js). Ngôn ngữ theo <html lang>. */
(function () {
  var en = /^en/i.test(document.documentElement.lang || ""), $ = function (i) { return document.getElementById(i); };
  var T = en ? { short: "Please write at least 5 characters.", fail: "Could not send. Please try again later.", rate: "Too many messages, please try again later.", ok: "Thank you! We got your message 💜", again: "Send another" }
    : { short: "Bạn viết ít nhất 5 ký tự nhé.", fail: "Chưa gửi được, bạn thử lại sau nhé.", rate: "Gửi hơi nhiều lần rồi, bạn thử lại sau nhé.", ok: "Cảm ơn bạn! Tụi mình đã nhận được 💜", again: "Gửi thêm góp ý" };
  var kind = "idea", kb = document.querySelectorAll(".fp-kinds button"), msg = $("fp-msg"), go = $("fp-go"), form = $("fp-form");
  kb.forEach(function (b) { b.onclick = function () { kind = b.dataset.k; kb.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }; });
  $("fp-text").addEventListener("input", function () { $("fp-count").textContent = this.value.length + "/2000"; });
  go.onclick = function () {
    var text = $("fp-text").value;
    if (text.trim().length < 5) { msg.textContent = T.short; return; }
    go.disabled = true; msg.textContent = "";
    fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: kind, message: text, contact: $("fp-contact").value, hp: $("fp-hp").value, page: location.pathname, lang: en ? "en" : "vi" }) })
      .then(function (r) { if (r.status === 429) throw new Error("rate"); if (!r.ok) throw new Error("fail"); form.hidden = true; $("fp-done").hidden = false; })
      .catch(function (e) { go.disabled = false; msg.textContent = e.message === "rate" ? T.rate : T.fail; });
  };
  $("fp-again").onclick = function () { $("fp-text").value = ""; $("fp-count").textContent = "0/2000"; go.disabled = false; $("fp-done").hidden = true; form.hidden = false; };
})();
