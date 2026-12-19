/* Widget "story": kể chuyện từng bước có CẢNH lớn (lớp SVG xếp chồng + linh vật Bit đổi nét mặt), bong bóng thoại, chạm Tiếp hoặc chọn 1 trong 2-3 lựa chọn.
   Chọn làm cảnh đổi (vật hiện/mất, đèn xanh/đỏ, nhân vật phản ứng) và thanh uy tín; có nhánh (to) và kết thúc (end).
   params: { scene:"detective|testlab|desk", meter?:{label,max?:3,start?,loseTo?}, beats:[{id?,who?,say,mood?,show?:[],hide?:[],end?:"win"|"lose",
     to?, choices?:[{t,ok?,why?,to?,mood?,show?,hide?,d?}]}] }  — to = chỉ số hoặc id beat. Chọn sai không có to: ở lại beat để chọn lại.
   Sự kiện: beat {i,id}, choice {i,ok,beat,mistakes}, value {v,max}, done {ending,score,mistakes}, reset {n}. Ảnh: gen-tinhoc-story-img.js. CSS: th-w-story.css */
(function () {
  var T = window.TH,
    h = T.h,
    IMG = "/tinhoc/engine/img/scene/story-";
  var LAYERS = {
    detective: ["glow", "p-syn", "p-run", "p-log", "stamp-ok", "stamp-bad"],
    testlab: ["tests", "bug", "hl", "fixed", "lamp-g", "lamp-r"],
    desk: ["scr-ok", "scr-bad", "note", "bulb"],
  };
  var MOODS = ["idle", "happy", "sad", "think"];
  T.widget("story", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {};
    var scene = LAYERS[p.scene] ? p.scene : "detective";
    var beats = p.beats || [];
    var M = p.meter || null,
      mMax = M ? M.max || 3 : 0;
    var i = 0,
      vis = {},
      mood = "idle",
      meter = 0,
      mistakes = 0,
      phase = "beat",
      tried = {},
      pending = null,
      resets = 0,
      ended = false;
    /* ---------- dựng khung ---------- */
    function layer(name, cls) {
      return h("img", { class: "sy-ly " + cls, src: IMG + scene + "/" + name + ".svg", alt: "", draggable: "false" });
    }
    var props = {},
      chars = {};
    var stage = h("div", { class: "sy-stage", role: "group", "aria-label": "Cảnh truyện" }, layer("bg", "bg"));
    LAYERS[scene].forEach(function (n) {
      props[n] = layer(n, "pr");
      stage.append(props[n]);
    });
    MOODS.forEach(function (m) {
      chars[m] = layer("bit-" + m, "ch");
      stage.append(chars[m]);
    });
    var metTitle = h("span", { class: "sy-mlab" }, M ? M.label || "Uy tín" : "");
    var pips = h("span", { class: "sy-pips", role: "img" });
    var count = h("span", { class: "sy-count" });
    var bar = h("div", { class: "sy-bar" }, M ? h("span", { class: "sy-meter" }, metTitle, pips) : null, count);
    var who = h("span", { class: "sy-who" });
    var text = h("div", { class: "sy-text" });
    var act = h("span", { class: "sy-act" });
    var bubble = h("div", { class: "sy-bubble", role: "status", "aria-live": "polite" }, h("div", { class: "sy-bq" }, who, text), act);
    var choiceBox = h("div", { class: "sy-choices", role: "group", "aria-label": "Chọn một cách làm" });
    stage.append(bar);
    var root = h("div", { class: "thw sy sy-" + scene }, stage, bubble, choiceBox);
    host.append(root);
    /* ---------- hiển thị ---------- */
    function idx(to) {
      if (typeof to === "number") return to;
      for (var k = 0; k < beats.length; k++) if (beats[k].id === to) return k;
      return -1;
    }
    function drawMeter(lost) {
      if (!M) return;
      pips.textContent = "";
      for (var k = 0; k < mMax; k++) {
        var on = k < meter,
          s = T.icon(on ? "heartfill" : "heart", 18);
        s.setAttribute("class", "sy-pip" + (on ? "" : " off") + (lost && k === meter ? " lose" : ""));
        pips.append(s);
      }
      pips.setAttribute("aria-label", metTitle.textContent + ": " + meter + " trên " + mMax);
    }
    function drawScene() {
      for (var n in props) props[n].classList.toggle("on", !!vis[n]);
      MOODS.forEach(function (m) {
        chars[m].classList.toggle("on", m === mood);
      });
    }
    function setMood(m) {
      if (!m || m === mood) return;
      mood = m;
      var c = chars[m];
      c.classList.remove("hop");
      void c.offsetWidth;
      c.classList.add("hop");
    }
    function apply(o) {
      if (!o) return;
      (o.show || []).forEach(function (n) {
        vis[n] = true;
      });
      (o.hide || []).forEach(function (n) {
        delete vis[n];
      });
      setMood(o.mood);
      drawScene();
    }
    function button(icon, label, cls, fn) {
      return h("button", { class: "th-btn " + cls + " th-ib sy-btn", type: "button", "aria-label": label, title: label, on: { click: fn } }, T.icon(icon, 22));
    }
    function say(b, line, tone) {
      who.textContent = b && b.who ? b.who : "";
      who.hidden = !who.textContent;
      text.textContent = "";
      text.append.apply(text, T.kw(line || ""));
      bubble.className = "sy-bubble" + (tone ? " " + tone : "");
    }
    function showBeat() {
      var b = beats[i];
      phase = "beat";
      tried = {};
      act.textContent = "";
      choiceBox.textContent = "";
      choiceBox.hidden = true;
      apply(b);
      say(b, b.say, "");
      count.textContent = i + 1 + "/" + beats.length;
      drawMeter();
      emit("beat", { i: i, id: b.id || null });
      if (b.choices && b.choices.length) {
        drawChoices(b);
      } else if (b.end) {
        finish(b);
      } else {
        act.append(button("next", "Tiếp", "", function () { go(b.to == null ? i + 1 : b.to); }));
      }
    }
    function drawChoices(b) {
      choiceBox.hidden = false;
      choiceBox.setAttribute("data-n", b.choices.length);
      b.choices.forEach(function (c, k) {
        var key = h("button", { class: "thw-key sy-ch", type: "button", on: { click: function () { pick(b, c, k, key); } } }, h("span", { class: "sy-cm" }), h("span", { class: "sy-ct" }, T.kw(c.t)));
        choiceBox.append(key);
      });
    }
    function mark(btn, ok) {
      btn.classList.add(ok ? "ok" : "bad");
      var m = btn.querySelector(".sy-cm");
      m.textContent = "";
      m.append(T.icon(ok ? "check" : "cross", 16));
    }
    function pick(b, c, k, btn) {
      if (phase !== "beat" || tried[k]) return;
      var ok = c.ok === true;
      phase = "react";
      mark(btn, ok);
      if (ok) {
        if (api.ok) api.ok();
      } else {
        tried[k] = true;
        btn.disabled = true;
        mistakes++;
        if (api.no) api.no();
      }
      var d = c.d != null ? c.d : ok ? 0 : -1;
      var before = meter;
      if (M) meter = Math.max(0, Math.min(mMax, meter + d));
      choiceBox.hidden = true;
      apply(c);
      setMood(c.mood || (ok ? "happy" : "sad"));
      drawScene();
      say(b, c.why || (ok ? "Đúng rồi!" : "Chưa đúng, thử lại nhé."), ok ? "ok" : "bad");
      drawMeter(meter < before);
      emit("choice", { i: i, ok: ok, beat: b.id || null, mistakes: mistakes });
      if (M) emit("value", { v: meter, max: mMax });
      var dest = ok ? (c.to == null ? i + 1 : c.to) : c.to;
      if (M && meter <= 0 && M.loseTo != null) dest = M.loseTo;
      pending = dest;
      act.textContent = "";
      act.append(button("next", "Tiếp", "", function () { resume(); }));
      if (!ok && dest == null) bubble.classList.add("retry");
    }
    function resume() {
      if (pending == null) {
        phase = "beat";
        act.textContent = "";
        choiceBox.hidden = false;
        var b = beats[i];
        say(b, b.say, "");
        setMood(b.mood || "idle");
        return;
      }
      var d = pending;
      pending = null;
      go(d);
    }
    function go(to) {
      var n = idx(to);
      if (n < 0 || n >= beats.length) return finish({ end: "win" });
      i = n;
      showBeat();
    }
    function finish(b) {
      if (ended) return;
      ended = true;
      phase = "end";
      var win = b.end !== "lose";
      act.textContent = "";
      act.append(button("reset", "Chơi lại", "sec", restart));
      bubble.classList.add(win ? "ok" : "bad", "fin");
      root.classList.add(win ? "won" : "lost");
      emit("done", { ending: win ? "win" : "lose", score: meter, mistakes: mistakes });
    }
    function restart() {
      resets++;
      i = 0;
      vis = {};
      mood = "idle";
      meter = M ? (M.start == null ? mMax : M.start) : 0;
      mistakes = 0;
      pending = null;
      ended = false;
      root.classList.remove("won", "lost");
      setMood("idle");
      drawScene();
      showBeat();
      if (M) emit("value", { v: meter, max: mMax });
      emit("reset", { n: resets });
    }
    meter = M ? (M.start == null ? mMax : M.start) : 0;
    mood = "idle";
    drawScene();
    showBeat();
    return {
      destroy: function () {
        if (root.parentNode) root.parentNode.removeChild(root);
      },
    };
  });
})();
