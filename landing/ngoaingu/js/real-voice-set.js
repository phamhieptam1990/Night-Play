/* Công tắc 'Giọng thật cho nút loa' (mặc định BẬT): localStorage ng-real-voice = "0" (tắt) | khác/trống (bật). js/learn/speak-best.js đọc khoá này.
   API: ngRealVoice() → true/false, ngRealVoice(true|false) đặt; ngRealVoice.text = chuỗi vi/en. Sự kiện "ng-real-voice".
   Máy tính: thêm hàng Bật|Tắt vào popup "Aa" (.fs-pop, dùng lại kiểu .cb-row). Mobile: hàng trong sheet Tôi (js/m-me-set.js gọi ngRealVoice.text).
   Nạp tự động từ js/colorblind.js. */
(function () {
  var KEY = "ng-real-voice", en = !/^vi/i.test(document.documentElement.lang || "vi");
  var T = en ? { t: "Real voice for speaker buttons", on: "On", off: "Off", d: "Natural voice from our server when available; otherwise your device voice." }
    : { t: "Giọng thật cho nút loa", on: "Bật", off: "Tắt", d: "Ưu tiên giọng thật từ máy chủ; không có thì dùng giọng máy." };
  function get() { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } }
  window.ngRealVoice = function (v) {
    if (v === undefined) return get();
    try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {}
    window.dispatchEvent(new Event("ng-real-voice")); return !!v;
  };
  ngRealVoice.text = T;
  window.addEventListener("storage", function (e) { if (e.key === KEY) window.dispatchEvent(new Event("ng-real-voice")); });
  function build() {
    var pop = document.querySelector(".fs-pop"); if (!pop || pop.querySelector(".rv-row")) return;
    var w = document.createElement("div"); w.className = "cb-row rv-row"; w.setAttribute("role", "radiogroup"); w.setAttribute("aria-label", T.t);
    w.innerHTML = "<b></b>"; w.firstChild.textContent = T.t;
    [[true, T.on], [false, T.off]].forEach(function (o) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.dataset.v = o[0]; b.textContent = o[1];
      b.addEventListener("click", function (e) { e.stopPropagation(); ngRealVoice(o[0]); });
      w.appendChild(b);
    });
    function paint() { [].forEach.call(w.querySelectorAll("button"), function (b) { b.setAttribute("aria-checked", String(b.dataset.v === String(get()))); }); }
    window.addEventListener("ng-real-voice", paint); paint(); pop.appendChild(w);
  }
  document.addEventListener("DOMContentLoaded", function () { setTimeout(build, 40); });
})();
