/* Điều phối ba lớp trong một khung: Lab (trang chủ) → bàn chủ đề (#tN) → sân chơi (#bNN). Chuyển cảnh bằng zoom từ vật/bộ phận vừa chạm; nút ← và nút Back của trình duyệt đi ngược lại. */
(function () {
  var T = window.TH,
    h = T.h,
    host,
    layer = null,
    cur = { v: "lab" },
    from = null;
  var topicOf = function (n) {
    return T.TOPICS.filter(function (t) {
      return t.lessons.some(function (l) {
        return l.n === n;
      });
    })[0];
  };
  /* ← : có lịch sử trong app thì lùi; vào thẳng bằng link (#bNN) thì đi lên cấp cha, không văng ra trang chọn lớp */
  function up(target) {
    if (history.state && history.state.th) return history.back();
    history.replaceState(null, "", target || location.pathname + location.search);
    route();
  }
  function mount(el, src) {
    /* lớp cũ giữ lại tới khi zoom xong để còn lấy toạ độ vật vừa chạm */
    var old = layer;
    if (old && T.sfx) T.sfx("whoosh");
    layer = { el: el, destroy: null };
    host.append(el);
    var p = T.fx.zoomIn(el, src);
    if (old) {
      if (old.destroy) old.destroy();
      old.el.style.pointerEvents = "none";
      var rm = function () {
        old.el.remove();
      };
      p.then(rm);
      setTimeout(rm, 700);
    }
    return layer;
  }
  /* lớp chưa có chủ đề nào (config rỗng): thẻ "Sắp có" + đường về cổng chọn lớp */
  function soon() {
    cur = { v: "lab" };
    mount(
      h(
        "div",
        { class: "th-gate" },
        h("div", { class: "th-ghead" }, h("h2", { class: "th-t2" }, h("span", { text: T.cls.name + ":" }), h("em", { text: " sắp có" }))),
        h(
          "div",
          { class: "th-gsoon th-glass" },
          h("p", { class: "th-sub", text: "Bài học lớp này đang được chuẩn bị. Em quay lại sau nhé, hoặc xem các lớp khác." }),
          h("a", { class: "th-btn pri", href: "/tinhoc/" }, T.icon("back", 18), "Chọn lớp khác"),
        ),
      ),
      from,
    );
    from = null;
  }
  function lab() {
    if (!T.TOPICS.length) return soon();
    cur = { v: "lab" };
    mount(
      T.lab.buildLab({
        onTopic: function (n, b) {
          from = b;
          go("#t" + n);
        },
      }),
      from,
    );
    from = null;
  }
  function bench(n) {
    cur = { v: "bench", n: n };
    var tp = T.TOPICS[n - 1],
      key = "th-open-" + T.cls.id + "-" + n,
      seen = false;
    try {
      seen = !!(sessionStorage.getItem(key) || (T.cls.id === "lop-10" && sessionStorage.getItem("th10-open-" + n)));
    } catch (e) {}
    if (!seen && T.lab.buildOpen) {
      var o = T.lab.buildOpen(tp, {
        onStart: function () {
          try {
            sessionStorage.setItem(key, "1");
          } catch (e) {}
          cur = { v: "none" };
          route();
        },
        onBack: function () {
          up("");
        },
      });
      o.setAttribute("data-mascot", T.mascotOf(tp));
      mount(o, from);
      from = null;
      return;
    }
    var bn = T.lab.buildBench(tp, {
      onLesson: function (ln, b) {
        from = b;
        go("#" + T.lid(ln));
      },
      onBack: function () {
        up("");
      },
    });
    bn.setAttribute("data-mascot", T.mascotOf(tp));
    mount(bn, from);
    from = null;
  }
  function play(n) {
    var id = T.lid(n),
      tp0 = topicOf(n),
      parent = tp0 ? "#t" + (T.TOPICS.indexOf(tp0) + 1) : "";
    cur = { v: "play", n: n };
    T.progress.setLast(n);
    T.loadLesson(id).then(
      function (def) {
        var p = T.play.build(id, def, {
          onBack: function () {
            up(parent);
          },
          onDone: function () {
            up(parent);
          },
        });
        mount(p.el, from).destroy = p.destroy;
        from = null;
      },
      function () {
        host.textContent = "";
        host.append(h("p", { class: "th-note", text: "Không tải được bài học. Em kiểm tra mạng rồi thử lại." }));
      },
    );
  }
  /* lớp có trường luot (bài mới ở luot/bNN/): đường dẫn bài mới; "" nếu còn dùng bản cũ (?kieu=cu hoặc bài chưa sẵn sàng) */
  function luotUrl(n) {
    if (!T.cls || !T.cls.luot || /(^|[?&])kieu=cu(&|$)/.test(location.search) || T.READY.indexOf(n) < 0) return "";
    return T.cls.luot + "b" + (n < 10 ? "0" : "") + n + "/";
  }
  function go(hash) {
    var m = /^#b(\d\d)$/.exec(hash),
      u = m ? luotUrl(+m[1]) : "";
    if (u) return void (location.href = u); /* bấm từ danh sách: đi thẳng, Back quay lại đúng danh sách */
    history.pushState({ th: 1 }, "", hash);
    route();
  }
  function route() {
    var lb = /^#b(\d\d)$/.exec(location.hash),
      lu = lb ? luotUrl(+lb[1]) : "";
    if (lu) return void location.replace(lu); /* vào thẳng #bNN: thay thế mục lịch sử, Back không quay lại #bNN */
    var inPlay = /^#b\d\d$/.test(location.hash);
    document.documentElement.toggleAttribute("data-th-play", inPlay); /* CSS: trong bài học → khung full màn hình (web/iPad) */
    var m = /^#t(\d)$/.exec(location.hash),
      b = /^#b(\d\d)$/.exec(location.hash),
      tpm = b ? topicOf(+b[1]) : m && T.TOPICS[+m[1] - 1];
    if (T.music) T.music.scene(tpm ? T.TOPICS.indexOf(tpm) + 1 : "lab"); /* cảnh nhạc theo chủ đề */
    if (b && T.READY.indexOf(+b[1]) >= 0) {
      if (cur.v !== "play" || cur.n !== +b[1]) play(+b[1]);
    } else if (m && T.TOPICS[+m[1] - 1]) {
      if (cur.v !== "bench" || cur.n !== +m[1]) bench(+m[1]);
    } else if (cur.v !== "lab" || !layer) lab();
  }
  T.app = {
    start: function () {
      host = document.getElementById("thApp");
      host.textContent = "";
      window.addEventListener("popstate", route);
      window.addEventListener("hashchange", route);
      route();
    },
  };
})();
