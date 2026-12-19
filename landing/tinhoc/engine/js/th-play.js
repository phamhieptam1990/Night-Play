/* Sân chơi của một bài: widget chính to, chạm được ngay. Thanh nhiệm vụ gọn trên đầu (hoàn thành tự sang nhiệm vụ kế), câu nói ngắn của Bit, thẻ kiến thức bật lên khi chạm đúng thứ,
   nút gợi ý. Widget phát sự kiện bằng ctx.emit(type, data); nhiệm vụ/thẻ khớp sự kiện qua `when`. TH.play.build(id, def, { onBack, onDone(stars) }) → { el, destroy }. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
  var T = window.TH,
    h = T.h;
  function match(w, e) {
    if (!w) return false;
    if (typeof w === "function") return !!w(e);
    for (var k in w) {
      var c = w[k],
        v = e[k];
      if (c && typeof c === "object") {
        if ((c.gte != null && !(v >= c.gte)) || (c.lte != null && !(v <= c.lte))) return false;
      } else if (v !== c) return false;
    }
    return true;
  }
  function build(id, def, o) {
    var tabs = def.tabs || [],
      M = def.missions || [],
      cur = 0,
      stars = 0,
      hinted = false,
      finished = false,
      shown = {},
      active = 0,
      gone = false,
      ready = false,
      cardT = 0,
      hostEls = [],
      live = [];
    var bar = h("div", { class: "th-mbar th-glass" }),
      pips = h("div", { class: "th-pips", "aria-hidden": "true" }),
      mtext = h("p", { class: "th-mtext", role: "status", "aria-live": "polite" });
    var back = h("button", { class: "th-back", type: "button", "aria-label": "Về bàn chủ đề", on: { click: o.onBack } }, T.icon("back", 22));
    var hintB = h("button", { class: "th-hintb", type: "button", "aria-label": "Gợi ý", on: { click: hint } }, T.icon("bulb", 24));
    var mb = h("div", { class: "th-mbody" }, mtext);
    bar.append(pips, mb);
    var hd = def.head || [def.title, ""],
      title = h("h2", { class: "th-t2" }, h("span", { text: hd[0] }), hd[1] ? h("em", { text: " " + hd[1] }) : null);
    var say = h("p", { class: "th-bubble", role: "status", "aria-live": "polite" }),
      foxRow = h("div", { class: "th-foxline" });
    var ask = h("div", { class: "th-ask", hidden: true }),
      card = h("div", { class: "th-kcard", hidden: true, role: "status", "aria-live": "polite" }),
      sbox = h("div", { class: "th-sbox" });
    var tabRow = tabs.length > 1 ? h("div", { class: "th-tabs thw-row", role: "tablist" }) : null;
    var win = h("div", { class: "th-win", hidden: true });
    /* hàng tab: nhãn nào phải ngắt dòng thì CHUYỂN thành 1 hàng cuộn ngang (không nén chữ, không chiếm thêm hàng) */
    function fitTabs() {
      if (!tabRow || !tabRow.isConnected) return;
      var fs4 = /^[34]$/.test(document.documentElement.getAttribute("data-ng-fs") || "");
      var allIc = tabs.every(function (t) {
        return t.icon;
      });
      function measure() {
        tabRow.classList.add("th-tabs-nw");
        var o = [].some.call(tabRow.children, function (b) {
          return b.scrollWidth > b.clientWidth + 1;
        });
        tabRow.classList.remove("th-tabs-nw");
        return o;
      }
      tabRow.classList.remove("th-tabs-scroll", "th-tabs-ic", "th-tabs-wrap");
      var over = fs4 && allIc ? false : measure();
      if ((over || fs4) && allIc) {
        tabRow.classList.add("th-tabs-ic"); /* hết chỗ / cỡ chữ lớn: chỉ icon (aria-label + title giữ nhãn) */
        over = measure();
      }
      var wrap = over && !allIc && fs4; /* cỡ chữ 3-4 + tab không có icon: xếp 2 cột, không cuộn ngang làm tab tràn khung */
      tabRow.classList.toggle("th-tabs-wrap", wrap);
      over = over && !wrap;
      tabRow.classList.toggle("th-tabs-scroll", over);
      var on = tabRow.querySelector('[aria-selected="true"]');
      if (over && on) tabRow.scrollLeft = Math.max(0, on.offsetLeft - (tabRow.clientWidth - on.offsetWidth) / 2);
    }
    if (tabRow) {
      window.addEventListener("resize", fitTabs);
      new MutationObserver(fitTabs).observe(document.documentElement, { attributes: true, attributeFilter: ["style", "data-ng-fs"] });
      if (window.ResizeObserver) {
        var lastW = -1;
        new ResizeObserver(function () {
          if (tabRow.clientWidth === lastW) return;
          lastW = tabRow.clientWidth;
          fitTabs();
        }).observe(tabRow); /* lúc Học đang mở hoặc font tải xong: chiều rộng đổi → đo lại */
      }
      setTimeout(fitTabs, 60);
      setTimeout(fitTabs, 600);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTabs);
    }
    var el = h("div", { class: "th-play" }, h("div", { class: "th-phead" }, back, title, hintB), bar, ask, tabRow, sbox, card, win);
    var infos = T.infos.make(def, hostEls, speak);
    el.append(infos.el);
    var lrn = T.learn && def.learn ? T.learn.make(id, def, { play: el }) : null;   /* bước Học (th-learn.js) */
    if (lrn) el.append(lrn.el);
    foxRow.append(say);
    mb.append(foxRow);
    if (T.makeMusic) foxRow.append(T.makeMusic()); /* nút loa trên thanh nhiệm vụ = nhạc tập trung (không đọc tiếng Việt) */
    if (lrn) foxRow.append(lrn.btn);   /* nút sách cạnh nút loa: mở lại bài học */
    if (T.stage) T.stage.attach(el, say, infos);   /* toàn màn hình trên phone (th-stage.js/css) */
    tabs.forEach(function (t, i) {
      var host = h("div", { class: "th-wbox", hidden: i !== 0 });
      hostEls.push(host);
      sbox.append(host);
      live[i] = T.widgets[t.name]
        ? T.mountWidget(t.name, host, t.params, {
            fx: T.fx,
            emit: function (type, d) {
              onEvent(Object.assign({ type: type, tab: i }, d || {}));
            },
            ok: function () {
              if (T.sfx) T.sfx("ok");
            },
            no: function () {
              if (T.sfx) T.sfx("no");
            },
            say: function (x) {
              speak(x);
            },
            sfx: function (k) {
              if (T.sfx) T.sfx(k);
            },
            profile: document.documentElement.getAttribute("data-th-profile") || "teen",
            fs: function () {
              return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ng-fs")) || 1;
            },
          })
        : (host.append(h("p", { class: "th-note", text: "Chưa có widget “" + t.name + "”." })), null);
      if (tabRow)
        tabRow.append(
          h(
            "button",
            {
              class: "thw-tab",
              type: "button",
              role: "tab",
              "aria-selected": String(i === 0),
              on: {
                click: function () {
                  setTab(i);
                },
              },
            },
            t.icon
              ? [T.icon(t.icon, 20), h("span", { class: "th-lbl", text: t.label || t.name })]
              : t.label || t.name,
          ),
        );
      if (tabRow && t.icon) {
        var tb = tabRow.lastChild;
        tb.classList.add("th-tab-ic");
        tb.setAttribute("aria-label", t.label || t.name);
        tb.title = t.label || t.name;
      }
    });
    /* >=700px: phóng widget tới 1.3 (CSS zoom) theo chỗ trống của khung; canvas / fs3-4 / không đủ chỗ thì giữ 1 */
    function fitWide() {
      var w = hostEls[active];
      if (!w || w.hidden || !w.isConnected) return;
      var wide = window.matchMedia("(min-width: 700px)").matches && !/^[34]$/.test(document.documentElement.getAttribute("data-ng-fs") || "");
      w.style.zoom = "1";
      var z = 1;
      if (wide && !w.querySelector("canvas")) {
        var cs = getComputedStyle(sbox);
        var room = sbox.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        z = Math.min(1.3, room / Math.max(1, w.scrollHeight));
        z = z < 1.06 ? 1 : Math.floor(z * 20) / 20;
      }
      w.style.zoom = z === 1 ? "" : String(z);
      w.style.maxWidth = z === 1 ? "" : Math.round(960 / z) + "px";
      w._nat = w.scrollHeight + "/" + sbox.clientHeight;
    }
    window.addEventListener("resize", fitWide);
    new MutationObserver(fitWide).observe(document.documentElement, { attributes: true, attributeFilter: ["data-ng-fs"] });
    setTimeout(fitWide, 120);
    setTimeout(fitWide, 700);
    if (window.ResizeObserver) {
      var wro = new ResizeObserver(function () {
        var w = hostEls[active];
        if (w && w._nat !== w.scrollHeight + "/" + sbox.clientHeight) fitWide();
      });
      hostEls.forEach(function (x) {
        wro.observe(x);
      });
      wro.observe(sbox);
    }
    function setTab(i) {
      active = i;
      setTimeout(fitWide, 0);
      infos.show(i);
      hostEls.forEach(function (x, k) {
        x.hidden = k !== i;
      });
      if (tabRow)
        [].forEach.call(tabRow.children, function (b, k) {
          b.setAttribute("aria-selected", String(k === i));
          if (k === i && tabRow.classList.contains("th-tabs-scroll")) tabRow.scrollLeft = Math.max(0, b.offsetLeft - (tabRow.clientWidth - b.offsetWidth) / 2);
          b.classList.toggle("on", k === i);
        });
    }
    function speak(t) {
      say.textContent = t;
    }
    function drawPips() {
      pips.textContent = "";
      M.forEach(function (m, i) {
        pips.append(h("i", { class: i < cur ? "p-done" : i === cur && !finished ? "p-cur" : "" }, i < cur ? "★" : i + 1));
      });
    }
    function showMission() {
      var m = M[cur];
      if (!m) return;
      hinted = false;
      drawPips();
      card.hidden = true;
      mtext.textContent = "";
      mtext.append.apply(mtext, ["Nhiệm vụ " + (cur + 1) + "/" + M.length + ": "].concat(T.rich ? T.rich(m.text) : [m.text]));   /* **từ khoá** nhấn */
      if (m.tab != null && m.tab !== active) setTab(m.tab);
      ask.hidden = !m.ask;
      ask.textContent = "";
      if (m.ask) buildAsk(m.ask);
    }
    function buildAsk(a) {
      function res(ok) {
        ok ? complete() : (speak("Chưa đúng, thử lại nhé."), T.fx.shake(ask), T.motion.react("bad"));
      }
      if (a.type === "num") {
        var inp = h("input", {
          class: "th-in",
          type: "text",
          inputmode: "text",
          autocomplete: "off",
          "aria-label": a.label || "Câu trả lời",
          placeholder: a.label || "Đáp án",
        });
        var go = h(
          "button",
          {
            class: "th-btn pri",
            type: "button",
            on: {
              click: function () {
                if (inp.value.trim()) res(String(inp.value).replace(/\s+/g, "").replace(",", ".") === String(a.answer).replace(",", "."));
              },
            },
          },
          "Kiểm tra",
        );
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter") go.click();
        });
        ask.append(inp, go);
      } else
        (a.type === "tf" ? ["Đúng", "Sai"] : a.options).forEach(function (t, k) {
          ask.append(
            h(
              "button",
              {
                class: "thw-tab",
                type: "button",
                on: {
                  click: function () {
                    res(a.type === "tf" ? (k === 0) === a.answer : k === a.answer);
                  },
                },
              },
              t,
            ),
          );
        });
    }
    function showCard(c) {
      card.textContent = "";
      card.append(
        h("span", { class: "th-rib", "aria-hidden": "true" }, T.icon("book", 20)),
        h("div", { class: "th-kt" }, h("b", {}, T.rich ? T.rich(c.title || "Kiến thức") : c.title), h("span", {}, T.rich ? T.rich(c.text) : c.text)),
        h(
          "button",
          {
            class: "th-kx",
            type: "button",
            "aria-label": "Đóng thẻ",
            on: {
              click: function () {
                card.hidden = true;
              },
            },
          },
          T.icon("cross", 16),
        ),
      );
      card.hidden = false;
      T.motion.react("card", card);
      clearTimeout(cardT);
      cardT = setTimeout(function () {
        card.hidden = true;
      }, 7000);
    }
    function onEvent(e) {
      if (finished || gone || !ready) return;
      (def.cards || []).forEach(function (c, i) {
        if (!shown[i] && match(c.when, e)) {
          shown[i] = 1;
          showCard(c);
        }
      });
      if (M[cur] && !M[cur].ask && (M[cur].tab == null || M[cur].tab === e.tab) && match(M[cur].when, e)) complete(); /* sự kiện từ tab khác không hoàn thành nhiệm vụ thuộc tab này */
    }
    async function complete() {
      var m = M[cur];
      if (!m || finished) return;
      if (!hinted) stars++;
      pips.children[cur] && ((pips.children[cur].className = "p-done"), (pips.children[cur].textContent = "★"), T.fx.pop(pips.children[cur]), T.motion.react("ok", pips.children[cur], el));
      speak(m.say || "Giỏi lắm!");
      if (m.card) showCard(m.card);
      ask.hidden = true;
      cur++;
      var my = cur;
      await T.fx.sleep(1400);
      if (gone || my !== cur) return;
      if (cur >= M.length) return win_();
      showMission();
      speak(M[cur].fox || "Nhiệm vụ mới nè!");
    }
    function win_() {
      finished = true;
      drawPips();
      T.progress.set(id, { done: 1, stars: Math.max(stars, T.progress.get(id).stars || 0), total: M.length });
      win.textContent = "";
      win.hidden = false;
      win.append(
        h(
          "div",
          { class: "th-wcard" },
          def.hero ? h("img", { class: "th-hero-img", src: def.hero, alt: "", width: 320, height: 180 }) : null,
          h(
            "div",
            { class: "th-wst", "aria-label": stars + " trên " + M.length + " sao" },
            M.map(function (_, i) {
              return h("span", { class: i < stars ? "on" : "", text: i < stars ? "★" : "☆" });
            }),
          ),
          h("b", { text: "Sân chơi đã mở!" }),
          h("span", { text: "Bộ phận của bài này trên vật thể đã sáng lên." }),
          h(
            "div",
            { class: "th-endact" },
            h(
              "button",
              {
                class: "th-btn sec",
                type: "button",
                on: {
                  click: function () {
                    win.hidden = true;
                    speak("Em cứ chơi tự do nhé!");
                  },
                },
              },
              "Chơi tự do",
            ),
            h(
              "button",
              {
                class: "th-btn pri",
                type: "button",
                on: {
                  click: function () {
                    o.onDone ? o.onDone() : o.onBack();
                  },
                },
              },
              "Về bàn chủ đề",
            ),
          ),
        ),
      );
      T.fx.pop(win.firstChild);
      T.motion.react("win", null, el);
      mtext.textContent = "Hoàn thành " + M.length + " nhiệm vụ!";
      if (o.onProgress) o.onProgress();
    }
    function hint() {
      var m = M[cur];
      hinted = true;
      speak(finished ? "Em đã hoàn thành rồi, cứ chơi thoải mái!" : (m && m.hint) || "Thử chạm vào widget xem sao nhé!");
      T.fx.pop(hintB);
    }
    infos.show(0);
    speak(def.fox || "Chào em! Chạm vào đây và làm theo nhiệm vụ nhé.");
    showMission();
    if (lrn) lrn.auto();
    ready = true;
    return {
      el: el,
      destroy: function () {
        gone = true;
        if (T.music) T.music.stop();
        live.forEach(function (l) {
          if (l && l.destroy)
            try {
              l.destroy();
            } catch (e) {}
        });
      },
    };
  }
  T.play = { build: build };
})();
