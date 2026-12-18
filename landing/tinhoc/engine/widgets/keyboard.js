/* Widget "keyboard": bàn phím ảo + bàn tay 10 ngón, tập gõ theo chuỗi mẫu. Gõ trên bàn phím thật hoặc chạm phím ảo.
   params: { lines:["asdf jkl;", ...], rows?:["qwertyuiop","asdfghjkl;","zxcvbnm,./"], hands:true, show:"home"|"all" }
   Phím tiếp theo sáng lên, tên ngón hiện bằng chữ (không chỉ màu). Sự kiện: key {ch, ok}, value {v: độ chính xác %}, done {acc, errors}. */
(function () {
  var T = window.TH,
    h = T.h;
  var FINGER = { 0: "Ngón út trái", 1: "Ngón áp út trái", 2: "Ngón giữa trái", 3: "Ngón trỏ trái", 4: "Ngón cái", 5: "Ngón cái", 6: "Ngón trỏ phải", 7: "Ngón giữa phải", 8: "Ngón áp út phải", 9: "Ngón út phải" };
  var MAP = { q: 0, a: 0, z: 0, w: 1, s: 1, x: 1, e: 2, d: 2, c: 2, r: 3, f: 3, v: 3, t: 3, g: 3, b: 3, y: 6, h: 6, n: 6, u: 6, j: 6, m: 6, i: 7, k: 7, ",": 7, o: 8, l: 8, ".": 8, p: 9, ";": 9, "/": 9, " ": 4 };
  T.widget("keyboard", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      rows = p.rows || ["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"],
      lines = p.lines && p.lines.length ? p.lines : ["asdf jkl;"],
      li = 0,
      pos = 0,
      errors = 0,
      typed = 0,
      keys = {},
      timers = [];
    var target = h("div", { class: "thw-box kb-target", role: "status", "aria-live": "off" }),
      finger = h("div", { class: "thw-read kb-fing", role: "status", "aria-live": "polite" }),
      stat = h("div", { class: "kb-stat thw-lab" }),
      kbd = h("div", { class: "kb-board", role: "group", "aria-label": "Bàn phím ảo" }),
      hands = p.hands === false ? null : handsSvg(),
      root = h("div", { class: "thw kb", tabindex: "0", "aria-label": "Khu tập gõ. Gõ ký tự đang sáng.", on: { keydown: onKey } }, target, finger, kbd, hands, stat);
    /* điện thoại: chỉ hiện các phím có trong bài để phím đủ to (>= 44px) */
    var small = window.matchMedia && matchMedia("(max-width: 600px), (pointer: coarse)").matches,
      used = lines.join("");
    if (small) {
      var one = h("div", { class: "kb-row" });
      rows.join("").split("").forEach(function (c) { if (used.indexOf(c) >= 0 && !keys[c]) one.append(key(c)); });
      if (used.indexOf(" ") >= 0) one.append(key(" "));
      kbd.append(one);
    } else {
      rows.forEach(function (r, ri) {
        var row = h("div", { class: "kb-row", "data-r": ri });
        r.split("").forEach(function (c) { row.append(key(c)); });
        kbd.append(row);
      });
      kbd.append(h("div", { class: "kb-row" }, key(" ")));
    }
    host.append(root);
    setLine();
    function key(c) {
      var f = MAP[c],
        lab = c === " " ? (small ? "␣" : "cách") : c.toUpperCase(),
        cls = "thw-key kb-key" + (c === " " ? " sp" : ""),
        go = function () { press(c); root.focus({ preventScroll: true }); },
        /* điện thoại: nút thật bấm được; máy tính: phím chỉ để nhìn (gõ bằng bàn phím thật), click chuột vẫn nhận */
        b = small
          ? h("button", { class: cls, type: "button", "data-f": f, "aria-label": c === " " ? "Phím cách" : "Phím " + c, on: { click: go } }, lab)
          : h("div", { class: cls, "aria-hidden": "true", "data-f": f, on: { click: go } }, lab);
      keys[c] = b;
      return b;
    }
    function handsSvg() {
      var s = T.svg("svg", { class: "kb-hands", viewBox: "0 0 200 70", role: "img", "aria-label": "Hai bàn tay, ngón cần dùng được tô sáng" }),
        xs = [14, 33, 52, 71, 88, 112, 129, 148, 167, 186],
        hs = [16, 24, 28, 24, 18, 18, 24, 28, 24, 16];
      xs.forEach(function (x, i) {
        var f = T.svg("rect", { class: "kb-fg", "data-f": i, x: x - 7, y: 56 - hs[i], width: 15, height: hs[i] + 6, rx: 7 });
        s.append(f);
      });
      s.append(T.svg("rect", { class: "kb-palm", x: 6, y: 54, width: 92, height: 14, rx: 7 }), T.svg("rect", { class: "kb-palm", x: 102, y: 54, width: 92, height: 14, rx: 7 }));
      return s;
    }
    function setLine() {
      pos = 0;
      render();
    }
    function render() {
      var ln = lines[li],
        c = ln[pos];
      target.textContent = "";
      target.setAttribute("aria-label", "Gõ: " + ln);
      ln.split("").forEach(function (ch, i) {
        target.append(h("span", { class: "kb-ch" + (i < pos ? " done" : i === pos ? " cur" : ""), text: ch === " " ? "␣" : ch }));
      });
      Object.keys(keys).forEach(function (k) { keys[k].classList.toggle("next", k === c); if (k === c) keys[k].setAttribute("aria-current", "true"); else keys[k].removeAttribute("aria-current");  });
      var f = c == null ? null : MAP[c];
      [].forEach.call(root.querySelectorAll(".kb-fg"), function (n) {
        var i = +n.getAttribute("data-f");
        n.classList.toggle("on", f != null && (i === f || (f === 4 && (i === 4 || i === 5))));
      });
      finger.textContent = c == null ? "" : "Gõ “" + (c === " " ? "phím cách" : c) + "” bằng " + (FINGER[f] || "ngón phù hợp").toLowerCase() + ".";
      var acc = typed ? Math.round(((typed - errors) / typed) * 100) : 100;
      stat.textContent = "Dòng " + (li + 1) + "/" + lines.length + " · Chính xác " + acc + "% · Lỗi " + errors;
      root.setAttribute("data-big", fs() >= 1.3 ? "1" : "0");
    }
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      e.preventDefault();
      press(e.key.toLowerCase());
    }
    function press(c) {
      var want = lines[li][pos];
      if (want == null) return;
      typed++;
      var ok = c === want;
      if (keys[c]) {
        keys[c].classList.add(ok ? "hit" : "miss");
        timers.push(setTimeout(function () { keys[c] && keys[c].classList.remove("hit", "miss"); }, 220));
      }
      emit("key", { ch: c, ok: ok });
      if (!ok) {
        errors++;
        if (api.no) api.no();
        render();
        return;
      }
      if (api.sfx) api.sfx("tick");
      pos++;
      if (pos >= lines[li].length) {
        li++;
        if (li >= lines.length) return finish();
        pos = 0;
      }
      render();
    }
    function finish() {
      var acc = typed ? Math.round(((typed - errors) / typed) * 100) : 100;
      target.textContent = "Hoàn thành!";
      finger.textContent = "Em gõ chính xác " + acc + "%.";
      stat.textContent = "Lỗi " + errors + " / " + typed + " phím";
      Object.keys(keys).forEach(function (k) { keys[k].classList.remove("next"); });
      [].forEach.call(root.querySelectorAll(".kb-fg.on"), function (n) { n.classList.remove("on"); });
      if (api.ok) api.ok();
      emit("value", { v: acc });
      emit("done", { acc: acc, errors: errors });
    }
    return {
      destroy: function () {
        timers.forEach(clearTimeout);
        host.textContent = "";
      },
    };
  });
})();
