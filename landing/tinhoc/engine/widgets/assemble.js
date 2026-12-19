/* Widget "assemble": lắp linh kiện vào bản vẽ máy mổ xẻ (scene phone|router), hoặc dàn khối vào khung trang (scene page|poster, mode layout).
   Chạm linh kiện rồi chạm ô trống (hoặc chạm ô rồi linh kiện). Đúng: khớp vào + LED; sai: rung + gợi ý (không phạt, không giờ). Đủ ô thì máy "bật".
   params: { prompt?, scene?, mode?:"layout", slots?:[{id,x,y,w,h,label,icon}] (x,y,w,h = % khung), parts:[{id,label,icon?,slot,why?,hint?}], decoys?:[{id,label,icon?,hint?}], done? }
   Ảnh: engine/img/scene/<scene>/{body,<id linh kiện>}.svg (scripts/ngoaingu/gen-tinhoc-asm-img.js). Sự kiện: place {part,slot,ok}, value {v,total}, done {mistakes}, reset {n}. CSS: th-w-asm.css */
(function () {
  var T = window.TH,
    h = T.h,
    IMG = "/tinhoc/engine/img/scene/";
  var SC = {
    phone: { on: "Điện thoại đã bật!", slots: [
      { id: "bat", x: 8, y: 10, w: 50, h: 40, label: "Nguồn", icon: "bolt" }, { id: "cam", x: 70, y: 8, w: 22, h: 32, label: "Ảnh", icon: "camera" },
      { id: "spk", x: 70, y: 48, w: 22, h: 28, label: "Âm", icon: "vol" }, { id: "sim", x: 8, y: 58, w: 26, h: 32, label: "Mạng", icon: "wifi" } ] },
    router: { on: "Bộ định tuyến đã bật!", slots: [
      { id: "ant", x: 8, y: 8, w: 24, h: 36, label: "Sóng", icon: "wifi" }, { id: "led", x: 68, y: 8, w: 24, h: 36, label: "Báo", icon: "bulb" },
      { id: "wan", x: 8, y: 58, w: 26, h: 34, label: "Vào", icon: "world" }, { id: "lan", x: 66, y: 58, w: 26, h: 34, label: "Ra", icon: "desktop" } ] },
    page: { on: "Tờ rơi đã dàn xong!", slots: [
      { id: "head", x: 5, y: 5, w: 90, h: 27, label: "Đầu trang", icon: "textsize" }, { id: "pic", x: 5, y: 36, w: 42, h: 60, label: "Hình lớn", icon: "photo" },
      { id: "txt", x: 52, y: 36, w: 43, h: 30, label: "Nội dung", icon: "file" }, { id: "logo", x: 52, y: 70, w: 43, h: 27, label: "Nhận diện", icon: "flag" } ] },
  };
  SC.poster = SC.page;
  var plain = function (s) { return String(s).replace(/\*\*/g, ""); };
  T.widget("assemble", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {};
    var scene = SC[p.scene] ? p.scene : "phone",
      art = scene === "poster" ? "page" : scene;
    var slots = p.slots || SC[scene].slots,
      parts = (p.parts || []).concat(p.decoys || []),
      total = (p.parts || []).length;
    var filled = {},
      used = {},
      sel = null,
      mistakes = 0,
      resets = 0,
      done = false,
      gone = false,
      timers = [];
    function later(fn, ms) {
      var id = setTimeout(function () { if (!gone) fn(); }, ms);
      timers.push(id);
    }
    function byId(list, id) {
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    }
    function pic(pt, cls) {
      var im = h("img", { class: cls, src: IMG + art + "/" + pt.id + ".svg", alt: "", draggable: "false" });
      im.onerror = function () { im.replaceWith(T.icon(pt.icon || "cube", 26)); };
      return im;
    }
    /* ---------- dựng ---------- */
    var leds = h("span", { class: "as-leds", role: "img" });
    var say = h("div", { class: "as-say", role: "status", "aria-live": "polite" });
    function setSay(a, b) {
      say.textContent = "";
      say.className = "as-say" + (a ? "" : " q");
      var parts2 = a ? [h("b", { text: a + " " })].concat(b || []) : p.prompt ? T.kw(p.prompt) : [];
      parts2.forEach(function (n) { say.append(n); });
    }
    var resetB = h("button", { class: "th-btn sec th-ib as-reset", type: "button", hidden: true, "aria-label": "Lắp lại", title: "Lắp lại", on: { click: reset } },
      T.icon("reset", 18), h("span", { class: "th-lbl", text: "Lại" }));
    var top = h("div", { class: "as-top" }, say, leds, resetB);
    var slotEls = {};
    var stage = h("div", { class: "as-stage", "data-scene": scene }, h("img", { class: "as-body", src: IMG + art + "/body.svg", alt: "", draggable: "false" }));
    slots.forEach(function (s) {
      var b = h("button", { class: "thw-slot as-slot", type: "button", style: "left:" + s.x + "%;top:" + s.y + "%;width:" + s.w + "%;height:" + s.h + "%", on: { click: function () { tapSlot(s); } } });
      slotEls[s.id] = b;
      stage.append(b);
    });
    var powerB = h("span", { class: "as-pwr", "aria-hidden": "true" }, T.icon("bolt", 20));
    stage.append(powerB);
    var dock = h("div", { class: "thw-dock as-dock", role: "group", "aria-label": "Linh kiện" });
    var partEls = {};
    parts.forEach(function (pt) {
      var b = h("button", { class: "thw-key as-part", type: "button", "aria-checked": "false", role: "checkbox", on: { click: function () { tapPart(pt); } } },
        pic(pt, "as-pi"), h("span", { class: "as-pl" }, T.kw(pt.label)));
      b.setAttribute("aria-label", plain(pt.label));
      partEls[pt.id] = b;
      dock.append(b);
    });
    host.append(h("div", { class: "thw as" + (p.mode === "layout" ? " as-layout" : "") }, top, stage, dock));
    /* ---------- vẽ trạng thái ---------- */
    function drawSlot(s) {
      var b = slotEls[s.id],
        pid = filled[s.id],
        pt = pid && byId(parts, pid);
      b.textContent = "";
      b.classList.toggle("ok", !!pt);
      b.classList.toggle("as-s", s.w < 30);
      b.classList.toggle("as-tiny", s.h < 32); /* ô thấp: chỉ nhãn (không icon) để khỏi chồng */
      b.classList.toggle("over", !!sel && sel.kind === "slot" && sel.id === s.id);
      if (pt) {
        b.append(pic(pt, "as-fit"), h("span", { class: "thw-led as-sled" }), h("span", { class: "as-lab" }, plain(pt.label)));
        b.setAttribute("aria-label", "Ô " + s.label + ": đã lắp " + plain(pt.label));
      } else {
        b.append(T.icon(s.icon || "plus", 20), h("span", { class: "as-lab" }, s.label));
        b.setAttribute("aria-label", "Ô " + s.label + ", còn trống");
      }
    }
    function drawParts() {
      parts.forEach(function (pt) {
        var b = partEls[pt.id];
        b.hidden = !!used[pt.id];
        b.setAttribute("aria-checked", sel && sel.kind === "part" && sel.id === pt.id ? "true" : "false");
      });
    }
    function drawLeds() {
      var n = Object.keys(filled).length;
      leds.textContent = "";
      for (var i = 0; i < total; i++) leds.append(h("span", { class: "as-led" + (i < n ? " on" : "") }));
      leds.setAttribute("aria-label", "Đã lắp " + n + " trên " + total + " linh kiện");
    }
    function drawAll() {
      slots.forEach(drawSlot);
      drawParts();
      drawLeds();
    }
    /* ---------- luật chơi ---------- */
    function tapPart(pt) {
      if (done || used[pt.id]) return;
      if (sel && sel.kind === "slot") return place(pt, byId(slots, sel.id));
      sel = sel && sel.kind === "part" && sel.id === pt.id ? null : { kind: "part", id: pt.id };
      setSay(sel ? "Giờ chạm ô muốn lắp." : "");
      drawAll();
    }
    function tapSlot(s) {
      if (done || filled[s.id]) return;
      if (sel && sel.kind === "part") return place(byId(parts, sel.id), s);
      sel = sel && sel.kind === "slot" && sel.id === s.id ? null : { kind: "slot", id: s.id };
      setSay(sel ? "Giờ chạm linh kiện hợp ô này." : "");
      drawAll();
    }
    function flash(el, cls) {
      el.classList.add(cls);
      later(function () { el.classList.remove(cls); }, 650);
    }
    function place(pt, s) {
      var ok = pt.slot === s.id;
      sel = null;
      emit("place", { part: pt.id, slot: s.id, ok: ok });
      if (!ok) {
        mistakes++;
        flash(slotEls[s.id], "bad");
        flash(partEls[pt.id], "bad");
        setSay("Chưa khớp.", T.kw(pt.hint || "Ô này cần linh kiện khác, thử lại nhé."));
        if (api.no) api.no();
        return drawAll();
      }
      filled[s.id] = pt.id;
      used[pt.id] = true;
      var n = Object.keys(filled).length;
      setSay("Khớp rồi!", T.kw(pt.why || "**" + plain(pt.label) + "** nằm đúng chỗ."));
      if (api.ok) api.ok();
      drawAll();
      flash(slotEls[s.id], "pop");
      emit("value", { v: n, total: total });
      if (n >= total) later(finish, 450);
    }
    function finish() {
      done = true;
      stage.classList.add("on");
      resetB.hidden = false;
      setSay(p.done || SC[scene].on, mistakes ? "Sai " + mistakes + " lần." : "Không sai lần nào.");
      if (api.say) api.say("Em lắp đúng hết rồi!");
      emit("done", { mistakes: mistakes });
    }
    function reset() {
      resets++;
      filled = {};
      used = {};
      sel = null;
      done = false;
      mistakes = 0;
      stage.classList.remove("on");
      resetB.hidden = true;
      setSay("");
      emit("reset", { n: resets });
      drawAll();
    }
    setSay("");
    drawAll();
    return {
      destroy: function () {
        gone = true;
        timers.forEach(clearTimeout);
        timers = [];
        host.textContent = "";
      },
    };
  });
})();
