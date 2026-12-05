/* Bạn nhập vai (họ Mực Tí, phong cách mềm) cho khung chat Học thử. CHỜ DUYỆT.
   API: window.RpMascot = { mount(el, scenarioId), set(state) }  state: idle | listen | think | speak.
   SVG sinh bởi scripts/ngoaingu/gen-rp-mascot.js → /ngoaingu/assets/rp/<id>.svg. An toàn khi gọi set() trước mount(). */
(function () {
  "use strict";
  var STATES = ["idle", "listen", "think", "speak"];
  var BASE = "/ngoaingu/assets/rp/";
  var cache = {};
  var mounted = [];
  var state = "idle";
  var seq = 0;

  function load(id) {
    if (!cache[id]) {
      cache[id] = fetch(BASE + id + ".svg").then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      });
    }
    return cache[id];
  }
  function apply(el) {
    el.setAttribute("data-state", state);
    el.classList.toggle("speaking", state === "speak");
  }
  function fallback(el) {
    el.setAttribute("data-fallback", "1");
    el.innerHTML = '<img src="/ngoaingu/assets/mascot.svg" alt="" width="120" height="120">';
  }
  function put(el, id, tried) {
    return load(id).then(function (txt) {
      if (el.getAttribute("data-rp") !== id) return; // đã mount id khác
      if (!/^\s*<svg[\s>]/.test(txt)) throw new Error("bad");
      el.removeAttribute("data-fallback");
      // id gradient phải riêng từng bản nhúng (nhiều bản cùng trang sẽ lấy nhầm gradient của bản đầu)
      seq++;
      el.innerHTML = txt.replace(/rpg-/g, "rpg" + seq + "-");
    }).catch(function () {
      delete cache[id];
      if (!tried && id !== "buddy") return put(el, "buddy", true);
      fallback(el);
    });
  }
  /* nền theo bối cảnh: data-scene lên phần tử cha + chèn SVG nền inline (để CSS rp-bg.css chạy hoạt ảnh); lỗi thì bỏ qua */
  function bg(el, id) {
    var host = el.parentElement;
    if (!host) return;
    host.setAttribute("data-scene", id);
    host.classList.add("rp-bg-host");
    var old = host.querySelector(":scope > .rp-bg");
    if (old && old.getAttribute("data-bg") === id) return;
    if (old) old.remove();
    var box = document.createElement("div");
    box.className = "rp-bg";
    box.setAttribute("data-bg", id);
    box.setAttribute("aria-hidden", "true");
    host.insertBefore(box, host.firstChild);
    load("bg-" + id).then(function (txt) {
      if (!/^\s*<svg[\s>]/.test(txt)) throw new Error("bad");
      box.innerHTML = txt;
    }).catch(function () {
      delete cache["bg-" + id];
      box.remove();
    });
  }
  function mount(el, scenarioId) {
    if (!el || !el.classList) return;
    var id = /^[a-z0-9-]{1,32}$/.test(scenarioId || "") ? scenarioId : "buddy";
    el.classList.add("rpm-wrap");
    el.setAttribute("data-rp", id);
    if (mounted.indexOf(el) < 0) mounted.push(el);
    apply(el);
    try { bg(el, id); } catch (e) {}
    return put(el, id, false);
  }
  function set(next) {
    if (STATES.indexOf(next) < 0) next = "idle";
    state = next;
    mounted = mounted.filter(function (el) { return el.isConnected; });
    mounted.forEach(apply);
  }
  /* cảm xúc của AI (server ép về danh sách này): đổi nét mặt/dáng linh vật bằng CSS (rp-mood.css); neutral = bình thường */
  var MOODS = ["neutral", "happy", "excited", "curious", "sympathetic", "proud", "surprised", "playful"];
  function setMood(m) {
    var v = MOODS.indexOf(m) < 0 ? "neutral" : m;
    mounted = mounted.filter(function (el) { return el.isConnected; });
    mounted.forEach(function (el) { el.setAttribute("data-mood", v); });
  }
  /* gật đầu tức thì khi người học vừa nói xong (trước khi AI trả lời) */
  function nod() {
    mounted = mounted.filter(function (el) { return el.isConnected; });
    mounted.forEach(function (el) {
      el.classList.remove("nod");
      void el.offsetWidth;
      el.classList.add("nod");
      setTimeout(function () { el.classList.remove("nod"); }, 700);
    });
  }
  window.RpMascot = { mount: mount, set: set, setMood: setMood, nod: nod, states: STATES.slice(), moods: MOODS.slice() };
})();
