/* Widget "catch": bắt/lọc vật trượt trên băng chuyền (hoặc rơi, hoặc tiến về cổng khiên). Vật = thẻ icon + chữ ngắn.
   Chạm hộp/khiên để phân loại vật đang chạy (hoặc chạm vật trước rồi chạm hộp). Không có hạn giờ: vật chạy chậm, lặp vòng, có nút Tạm dừng
   và chế độ Tự do (đứng yên). Sai mất 1/3 tim; hết tim thì chạy lại vòng.
   params: { prompt?, mode:"belt"|"rain"|"gate", lanes:[{id,label,icon?}], items:[{id,label,icon?,lane,why?}], speed?:28 (px/giây, 0 = tự do), lives?:3 }
   sự kiện: catch {item,lane,ok}, value {v,total}, done {mistakes}, reset {n}. Ảnh: engine/img/scene/{belt,shield}/ (gen-tinhoc-catch-img.js). CSS: th-w-catch.css */
(function () {
  var T = window.TH,
    h = T.h,
    IMG = "/tinhoc/engine/img/scene/";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  T.widget("catch", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {};
    var mode = p.mode === "rain" || p.mode === "gate" ? p.mode : "belt";
    var lanes = p.lanes || [],
      all = p.items || [],
      maxLives = p.lives || 3,
      baseSpeed = p.speed == null ? 28 : p.speed;
    var queue = [],
      qi = 0,
      lives = maxLives,
      mistakes = 0,
      rounds = 0,
      pos = 0,
      selected = false,
      locked = false,
      paused = false,
      free = REDUCED || baseSpeed === 0,
      gone = false,
      raf = 0,
      last = 0,
      xr = 0.5,
      timers = [];
    function later(fn, ms) {
      var id = setTimeout(function () {
        timers = timers.filter(function (t) {
          return t !== id;
        });
        if (!gone) fn();
      }, ms);
      timers.push(id);
    }
    function shuffle(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)),
          t = a[i];
        a[i] = a[j];
        a[j] = t;
      }
      return a;
    }
    /* ---------- dựng giao diện ---------- */
    var hearts = h("span", { class: "thw-heart ct-hearts", role: "img" });
    var prog = h("span", { class: "ct-prog" });
    var pauseB = h("button", { class: "th-btn sec th-ib ct-ctl", type: "button", on: { click: togglePause } });
    var speedB = h("button", { class: "th-btn sec th-ib ct-ctl", type: "button", on: { click: toggleFree } });
    var ctl = h("div", { class: "ct-ctls" }, pauseB, speedB);
    if (REDUCED) ctl.removeChild(speedB);
    var top = h("div", { class: "ct-top" }, p.prompt ? h("div", { class: "ct-q" }, T.kw(p.prompt)) : null, hearts, ctl);
    var itemB = h("button", { class: "thw-key ct-item", type: "button", on: { click: pickItem } });
    var stage = h("div", { class: "ct-stage cm-" + mode });
    if (mode === "belt") {
      stage.append(
        h("div", { class: "ct-band", style: "background-image:url(" + IMG + "belt/belt-tile.svg)" }),
        h("img", { class: "ct-roll l", src: IMG + "belt/roller.svg", alt: "", draggable: "false" }),
        h("img", { class: "ct-roll r", src: IMG + "belt/roller.svg", alt: "", draggable: "false" }),
      );
    } else if (mode === "gate") {
      stage.append(h("img", { class: "ct-gate", src: IMG + "shield/shield-0.svg", alt: "", draggable: "false" }));
    } else {
      stage.append(h("div", { class: "ct-ground" }));
    }
    var say = h("div", { class: "ct-say", role: "status", "aria-live": "polite" });
    stage.append(prog, say, itemB);
    var laneBox = h("div", { class: "ct-lanes", "data-n": lanes.length });
    var laneEls = lanes.map(function (ln, i) {
      var art = IMG + (mode === "belt" || mode === "rain" ? "belt/bin-" : "shield/shield-") + (i % 4) + ".svg";
      var b = h(
        "button",
        { class: "thw-slot ct-lane", type: "button", "aria-label": ln.label, on: { click: function () { judge(ln, b); } } },
        h("span", { class: "ct-art" }, h("img", { src: art, alt: "", draggable: "false" }), ln.icon ? T.icon(ln.icon, 18) : null),
        h("span", { class: "ct-lab" }, ln.label),
      );
      laneBox.append(b);
      return b;
    });
    host.append(h("div", { class: "thw ct" }, top, stage, laneBox));
    /* ---------- trạng thái ---------- */
    function drawHearts(lost) {
      hearts.textContent = "";
      for (var i = 0; i < maxLives; i++) {
        var on = i < lives,
          s = T.icon(on ? "heartfill" : "heart", 22);
        if (!on) s.setAttribute("class", "off" + (lost && i === lives ? " lose" : ""));
        hearts.append(s);
      }
      hearts.setAttribute("aria-label", "Còn " + lives + " trên " + maxLives + " tim");
    }
    function drawCtl() {
      pauseB.textContent = "";
      pauseB.append(T.icon(paused ? "play" : "pause", 18), h("span", { class: "th-lbl", text: paused ? "Tiếp" : "Dừng" }));
      var pl = paused ? "Tiếp tục chạy" : "Tạm dừng";
      pauseB.setAttribute("aria-label", pl);
      pauseB.title = pl;
      speedB.textContent = "";
      speedB.append(T.icon(free ? "focus" : "step", 18), h("span", { class: "th-lbl", text: free ? "Tự do" : "Chậm" }));
      var sl = free ? "Đang ở chế độ tự do (đứng yên). Chạm để cho chạy chậm" : "Đang chạy chậm. Chạm để chuyển sang tự do (đứng yên)";
      speedB.setAttribute("aria-label", sl);
      speedB.title = sl;
      stage.classList.toggle("still", free || paused);
    }
    function drawItem() {
      var it = queue[qi];
      itemB.textContent = "";
      itemB.removeAttribute("aria-checked");
      itemB.className = "thw-key ct-item";
      if (!it) {
        itemB.hidden = true;
        return;
      }
      itemB.hidden = false;
      itemB.append(T.icon(it.icon || "file", 22), h("span", { class: "ct-it" }, T.kw(it.label)));
      itemB.setAttribute("aria-label", "Vật cần phân loại: " + String(it.label).replace(/\*\*/g, "") + ". Chạm rồi chạm hộp đúng");
      selected = false;
      pos = 0;
      xr = 0.15 + Math.random() * 0.7;
      place();
    }
    function drawProg() {
      prog.textContent = qi + "/" + queue.length;
      prog.setAttribute("aria-label", "Đã phân loại " + qi + " trên " + queue.length + " vật");
    }
    function newRound() {
      queue = shuffle(all);
      qi = 0;
      lives = maxLives;
      locked = false;
      drawHearts();
      drawProg();
      drawItem();
      emit("value", { v: 0, total: queue.length });
    }
    /* ---------- chuyển động ---------- */
    function place() {
      var W = stage.clientWidth,
        H = stage.clientHeight,
        iw = itemB.offsetWidth,
        ih = itemB.offsetHeight,
        x,
        y;
      if (!W) return;
      if (free || paused) {
        if (free && !paused) pos = mode === "rain" ? 0.45 : 0.5;
      }
      if (mode === "rain") {
        x = Math.max(0, (W - iw) * xr);
        y = (H - ih - 6) * pos;
      } else {
        x = (W - iw - (mode === "gate" ? 52 : 0)) * pos;
        y = mode === "belt" ? H - ih - 24 : (H - ih) / 2;
      }
      itemB.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
    }
    function tick(t) {
      raf = requestAnimationFrame(tick);
      var dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
      last = t;
      if (!stage.offsetParent) return;
      if (free || paused || locked || !queue[qi]) return place();
      var span = mode === "rain" ? stage.clientHeight - 40 : stage.clientWidth - 60;
      pos += (baseSpeed * dt) / Math.max(120, span);
      if (pos > 1) pos = 0;
      place();
    }
    function togglePause() {
      paused = !paused;
      drawCtl();
    }
    function toggleFree() {
      free = !free;
      if (!free && baseSpeed === 0) baseSpeed = 28;
      drawCtl();
    }
    /* ---------- luật chơi ---------- */
    function pickItem() {
      if (locked || !queue[qi]) return;
      selected = !selected;
      itemB.setAttribute("aria-checked", selected ? "true" : "false");
      say.textContent = selected ? "Giờ chạm hộp đúng nhé." : "";
    }
    function flash(el, cls) {
      el.classList.add(cls);
      later(function () {
        el.classList.remove(cls);
      }, 650);
    }
    function judge(ln, el) {
      var it = queue[qi];
      if (locked || !it) return;
      var ok = it.lane === ln.id;
      emit("catch", { item: it.id, lane: ln.id, ok: ok });
      if (ok) {
        locked = true;
        flash(el, "ok");
        itemB.classList.add("ct-in");
        say.textContent = "";
        say.append(h("b", { text: "Đúng! " }), h("span", {}, T.kw(it.why || "**" + it.label.replace(/\*\*/g, "") + "** thuộc " + ln.label + ".")));
        if (api.ok) api.ok();
        qi++;
        drawProg();
        emit("value", { v: qi, total: queue.length });
        later(function () {
          locked = false;
          if (qi >= queue.length) return finish();
          drawItem();
        }, 700);
      } else {
        mistakes++;
        lives--;
        flash(el, "bad");
        drawHearts(true);
        say.textContent = lives > 0 ? "Chưa đúng, thử hộp khác." : "Hết tim rồi, ta chạy lại vòng nhé.";
        if (api.no) api.no();
        if (lives <= 0) {
          locked = true;
          later(function () {
            rounds++;
            emit("reset", { n: rounds });
            say.textContent = "Vòng mới, em làm được!";
            newRound();
          }, 1100);
        }
      }
    }
    function finish() {
      itemB.hidden = true;
      say.textContent = "";
      say.append(h("b", { text: "Xong hết rồi! " }), mistakes ? "Sai " + mistakes + " lần, lần sau sẽ ít hơn." : "Không sai lần nào.");
      if (api.say) api.say("Em phân loại đúng hết rồi!");
      emit("done", { mistakes: mistakes });
    }
    drawCtl();
    newRound();
    raf = requestAnimationFrame(tick);
    return {
      destroy: function () {
        gone = true;
        cancelAnimationFrame(raf);
        timers.forEach(clearTimeout);
        timers = [];
        host.textContent = "";
      },
    };
  });
})();
